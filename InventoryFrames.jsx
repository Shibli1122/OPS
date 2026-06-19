import React, { useState, useRef } from 'react';
import { PageHeader, Card, Button, Input, Badge } from '../../components/Shared.jsx';
import SaleReceipt from '../../components/SaleReceipt.jsx';
import { useAuth } from '../../auth/AuthContext.jsx';

const emptyPrescription = { re_sph: '', re_cyl: '', re_axis: '', re_add: '', le_sph: '', le_cyl: '', le_axis: '', le_add: '', pd: '', doctor_name: '', notes: '' };

export default function POS() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [cart, setCart] = useState([]);
  const [prescription, setPrescription] = useState(emptyPrescription);
  const [showRx, setShowRx] = useState(false);
  const [customer, setCustomer] = useState({ name: '', phone: '' });
  const [discount, setDiscount] = useState(0);
  const [amountPaid, setAmountPaid] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [error, setError] = useState('');
  const [completedSale, setCompletedSale] = useState(null);
  const [shopSettings, setShopSettings] = useState(null);
  const [busy, setBusy] = useState(false);
  const printRef = useRef(null);

  React.useEffect(() => { window.api.getShopSettings().then(setShopSettings); }, []);

  const runSearch = async (q) => {
    setQuery(q);
    setError('');
    if (q.trim().length < 1) { setResults(null); return; }
    const r = await window.api.searchInventory(q.trim());
    setResults(r);
  };

  const addToCart = (item, itemType, forceCustom = false) => {
    const outOfStock = item.stock_status === 'Out of Stock' && itemType !== 'lens_custom';
    if (outOfStock && !forceCustom) {
      // offer flag-as-custom-order instead of blocking entirely
      const confirmCustom = confirm(`"${itemLabelFor(item, itemType)}" is Out of Stock.\n\nAdd as a "Custom Order to Lab" instead? (Bypasses stock deduction.)`);
      if (!confirmCustom) return;
      forceCustom = true;
    }
    const cartLine = {
      item_id: item.id,
      item_type: itemType === 'lens_custom' ? 'lens' : itemType,
      label: itemLabelFor(item, itemType),
      quantity: 1,
      unit_price: item.selling_price,
      is_custom_order: forceCustom || item.is_custom === 1 || item.is_custom === true,
      stock_quantity: item.stock_quantity
    };
    setCart(prev => {
      const existingIdx = prev.findIndex(c => c.item_id === cartLine.item_id && !c.is_custom_order === !cartLine.is_custom_order);
      if (existingIdx >= 0 && !cartLine.is_custom_order) {
        const copy = [...prev];
        copy[existingIdx] = { ...copy[existingIdx], quantity: copy[existingIdx].quantity + 1 };
        return copy;
      }
      return [...prev, cartLine];
    });
  };

  const updateQty = (idx, qty) => {
    setCart(prev => prev.map((c, i) => i === idx ? { ...c, quantity: Math.max(1, qty) } : c));
  };

  const removeFromCart = (idx) => setCart(prev => prev.filter((_, i) => i !== idx));

  const subtotal = cart.reduce((a, i) => a + i.unit_price * i.quantity, 0);
  const total = Math.max(0, subtotal - (parseFloat(discount) || 0));
  const paid = amountPaid === '' ? total : parseFloat(amountPaid) || 0;
  const balanceDue = total - paid;

  const finalizeSale = async () => {
    setError('');
    if (cart.length === 0) { setError('Cart is empty. Add at least one item.'); return; }
    setBusy(true);
    const payload = {
      items: cart.map(c => ({
        item_type: c.item_type, item_id: c.item_id, quantity: c.quantity,
        unit_price: c.unit_price, is_custom_order: c.is_custom_order
      })),
      cashier_id: user.id,
      discount: parseFloat(discount) || 0,
      amount_paid: paid,
      payment_method: paymentMethod,
      customer,
      prescription
    };
    const result = await window.api.createSale(payload);
    setBusy(false);
    if (!result.success) {
      setError(result.outOfStock ? 'One or more items just went out of stock. Please refresh and check availability.' : (result.message || 'Could not complete sale.'));
      return;
    }
    setCompletedSale({ orderNumber: result.orderNumber, total: result.total, discount: parseFloat(discount) || 0, amountPaid: paid, balanceDue });
  };

  const startNewSale = () => {
    setCart([]); setPrescription(emptyPrescription); setCustomer({ name: '', phone: '' });
    setDiscount(0); setAmountPaid(''); setCompletedSale(null); setShowRx(false); setQuery(''); setResults(null);
  };

  const handlePrint = () => window.print();

  if (completedSale) {
    return (
      <div>
        <PageHeader title="Sale Completed" subtitle={`Order ${completedSale.orderNumber} has been recorded and stock updated.`} />
        <div style={{ display: 'flex', gap: 28, alignItems: 'flex-start' }}>
          <div style={{ border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
            <SaleReceipt sale={completedSale} shopSettings={shopSettings} cart={cart} prescription={prescription} customer={customer} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Button variant="primary" onClick={handlePrint}>🖨 Print Sale Slip</Button>
            <Button variant="secondary" onClick={startNewSale}>+ Start New Sale</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="New Sale" subtitle="Search items, build the cart, capture prescription, and check out" />

      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 24 }}>
        {/* LEFT: search + results */}
        <div>
          <Card style={{ marginBottom: 16, padding: 14 }}>
            <Input autoFocus placeholder="Scan barcode or search brand / model / power…" value={query} onChange={e => runSearch(e.target.value)} style={{ fontSize: 14.5, padding: '11px 14px' }} />
          </Card>

          {results && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxHeight: 480, overflowY: 'auto', paddingRight: 4 }}>
              {results.frames.map(f => (
                <SearchResultCard key={f.id} title={`${f.brand} ${f.model_number}`} subtitle={`${f.color || ''} ${f.size || ''}`}
                  price={f.selling_price} status={f.stock_status} onAdd={() => addToCart(f, 'frame')} />
              ))}
              {results.lenses.map(l => (
                <SearchResultCard key={l.id} title={`${l.lens_type} · ${l.material}`}
                  subtitle={`${l.brand ? l.brand + ' · ' : ''}SPH ${l.sph || '—'} / CYL ${l.cyl || '—'} / Axis ${l.axis || '—'}`}
                  price={l.selling_price} status={l.is_custom ? 'Custom Order' : l.stock_status}
                  onAdd={() => addToCart(l, l.is_custom ? 'lens_custom' : 'lens')} />
              ))}
              {results.contactLenses.map(c => (
                <SearchResultCard key={c.id} title={`${c.brand} — ${c.type}`} subtitle={`Power ${c.power || '—'} · BC ${c.bc || '—'} · DIA ${c.dia || '—'}`}
                  price={c.selling_price} status={c.stock_status} onAdd={() => addToCart(c, 'contact_lens')} />
              ))}
              {(results.frames.length + results.lenses.length + results.contactLenses.length) === 0 && (
                <p style={{ color: 'var(--ink-faint)', fontSize: 13 }}>No matching items.</p>
              )}
            </div>
          )}
        </div>

        {/* RIGHT: cart + checkout */}
        <div>
          <Card style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, marginBottom: 12 }}>Cart ({cart.length})</h3>
            {cart.length === 0 && <p style={{ color: 'var(--ink-faint)', fontSize: 13 }}>No items added yet.</p>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {cart.map((c, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', background: 'var(--bg-sunken)', borderRadius: 8 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.label}</div>
                    {c.is_custom_order && <Badge tone="warn">Custom Order to Lab</Badge>}
                  </div>
                  <input type="number" min="1" value={c.quantity} onChange={e => updateQty(idx, parseInt(e.target.value) || 1)}
                    style={{ width: 44, textAlign: 'center', marginRight: 8, border: '1px solid var(--border-strong)', borderRadius: 6, background: 'var(--bg-elevated)', color: 'var(--ink)' }} />
                  <div className="mono" style={{ width: 70, textAlign: 'right', fontWeight: 700, fontSize: 13 }}>{(c.unit_price * c.quantity).toLocaleString()}</div>
                  <button onClick={() => removeFromCart(idx)} style={{ background: 'none', border: 'none', color: 'var(--danger)', marginLeft: 8, fontSize: 14 }}>✕</button>
                </div>
              ))}
            </div>
          </Card>

          <Card style={{ marginBottom: 16 }}>
            <button onClick={() => setShowRx(!showRx)} style={{ background: 'none', border: 'none', color: 'var(--brass)', fontWeight: 700, fontSize: 13.5, padding: 0 }}>
              {showRx ? '▾' : '▸'} Prescription Details {showRx ? '' : '(optional — click to add)'}
            </button>
            {showRx && <PrescriptionForm value={prescription} onChange={setPrescription} />}
          </Card>

          <Card>
            <h3 style={{ fontSize: 15, marginBottom: 12 }}>Customer & Payment</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
              <Input placeholder="Customer name (optional)" value={customer.name} onChange={e => setCustomer({ ...customer, name: e.target.value })} />
              <Input placeholder="Phone (optional)" value={customer.phone} onChange={e => setCustomer({ ...customer, phone: e.target.value })} />
            </div>

            <Row label="Subtotal" value={subtotal} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0' }}>
              <span style={{ color: 'var(--ink-soft)', fontSize: 13 }}>Discount</span>
              <input type="number" value={discount} onChange={e => setDiscount(e.target.value)}
                style={{ width: 100, textAlign: 'right', border: '1px solid var(--border-strong)', borderRadius: 6, background: 'var(--bg-elevated)', color: 'var(--ink)', padding: '4px 8px' }} />
            </div>
            <Row label="Total" value={total} bold />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0' }}>
              <span style={{ color: 'var(--ink-soft)', fontSize: 13 }}>Amount Paid</span>
              <input type="number" placeholder={total.toString()} value={amountPaid} onChange={e => setAmountPaid(e.target.value)}
                style={{ width: 100, textAlign: 'right', border: '1px solid var(--border-strong)', borderRadius: 6, background: 'var(--bg-elevated)', color: 'var(--ink)', padding: '4px 8px' }} />
            </div>
            {balanceDue !== 0 && <Row label="Balance Due" value={balanceDue} color={balanceDue > 0 ? 'var(--danger)' : 'var(--teal)'} />}

            <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}
              style={{ width: '100%', marginTop: 12, padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border-strong)', background: 'var(--bg-elevated)', color: 'var(--ink)' }}>
              <option>Cash</option><option>Card</option><option>Bank Transfer</option><option>Mixed</option>
            </select>

            {error && <div style={{ marginTop: 12, background: 'var(--danger-soft)', color: 'var(--danger)', padding: '9px 12px', borderRadius: 8, fontSize: 13 }}>{error}</div>}

            <Button variant="primary" onClick={finalizeSale} disabled={busy || cart.length === 0} style={{ width: '100%', justifyContent: 'center', marginTop: 16, padding: '12px 16px', fontSize: 14.5 }}>
              {busy ? 'Processing…' : `Complete Sale — ${shopSettings?.currency_symbol || 'Rs.'} ${total.toLocaleString()}`}
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}

function itemLabelFor(item, itemType) {
  if (itemType === 'frame') return `${item.brand} ${item.model_number}`;
  if (itemType === 'lens' || itemType === 'lens_custom') return `${item.lens_type} · ${item.material}${item.coating ? ' + ' + item.coating : ''}`;
  if (itemType === 'contact_lens') return `${item.brand} ${item.type}`;
  return 'Item';
}

function SearchResultCard({ title, subtitle, price, status, onAdd }) {
  const tone = status === 'In Stock' ? 'good' : status === 'Custom Order' ? 'warn' : 'bad';
  return (
    <Card style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px' }}>
      <div>
        <div style={{ fontWeight: 700, fontSize: 13.5 }}>{title}</div>
        <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 2 }}>{subtitle}</div>
        <Badge tone={tone}>{status}</Badge>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div className="mono" style={{ fontWeight: 700, marginBottom: 6 }}>Rs. {price?.toLocaleString()}</div>
        <Button variant="secondary" onClick={onAdd}>+ Add</Button>
      </div>
    </Card>
  );
}

function PrescriptionForm({ value, onChange }) {
  const set = (k, v) => onChange({ ...value, [k]: v });
  const cell = { padding: '6px 8px', border: '1px solid var(--border-strong)', borderRadius: 6, background: 'var(--bg-elevated)', color: 'var(--ink)', width: '100%', fontSize: 12.5 };
  return (
    <div style={{ marginTop: 14 }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', padding: '4px 6px', color: 'var(--ink-faint)' }}>Eye</th>
            <th style={{ padding: '4px 6px', color: 'var(--ink-faint)' }}>SPH</th>
            <th style={{ padding: '4px 6px', color: 'var(--ink-faint)' }}>CYL</th>
            <th style={{ padding: '4px 6px', color: 'var(--ink-faint)' }}>Axis</th>
            <th style={{ padding: '4px 6px', color: 'var(--ink-faint)' }}>ADD</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ padding: '4px 6px', fontWeight: 600 }}>Right (RE)</td>
            <td style={{ padding: '4px 4px' }}><input style={cell} value={value.re_sph} onChange={e => set('re_sph', e.target.value)} /></td>
            <td style={{ padding: '4px 4px' }}><input style={cell} value={value.re_cyl} onChange={e => set('re_cyl', e.target.value)} /></td>
            <td style={{ padding: '4px 4px' }}><input style={cell} value={value.re_axis} onChange={e => set('re_axis', e.target.value)} /></td>
            <td style={{ padding: '4px 4px' }}><input style={cell} value={value.re_add} onChange={e => set('re_add', e.target.value)} /></td>
          </tr>
          <tr>
            <td style={{ padding: '4px 6px', fontWeight: 600 }}>Left (LE)</td>
            <td style={{ padding: '4px 4px' }}><input style={cell} value={value.le_sph} onChange={e => set('le_sph', e.target.value)} /></td>
            <td style={{ padding: '4px 4px' }}><input style={cell} value={value.le_cyl} onChange={e => set('le_cyl', e.target.value)} /></td>
            <td style={{ padding: '4px 4px' }}><input style={cell} value={value.le_axis} onChange={e => set('le_axis', e.target.value)} /></td>
            <td style={{ padding: '4px 4px' }}><input style={cell} value={value.le_add} onChange={e => set('le_add', e.target.value)} /></td>
          </tr>
        </tbody>
      </table>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
        <input style={cell} placeholder="PD (pupillary distance)" value={value.pd} onChange={e => set('pd', e.target.value)} />
        <input style={cell} placeholder="Doctor name" value={value.doctor_name} onChange={e => set('doctor_name', e.target.value)} />
      </div>
      <input style={{ ...cell, marginTop: 10 }} placeholder="Notes" value={value.notes} onChange={e => set('notes', e.target.value)} />
    </div>
  );
}

function Row({ label, value, bold, color }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontWeight: bold ? 700 : 500, fontSize: bold ? 14.5 : 13 }}>
      <span style={{ color: color || 'var(--ink-soft)' }}>{label}</span>
      <span className="mono" style={{ color: color || 'var(--ink)' }}>{value.toLocaleString()}</span>
    </div>
  );
}
