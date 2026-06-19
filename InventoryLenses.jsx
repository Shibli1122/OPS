import React, { useEffect, useState } from 'react';
import { PageHeader, Card, Button, Input, Badge } from '../../components/Shared.jsx';
import SaleReceipt from '../../components/SaleReceipt.jsx';

export default function SaleHistory() {
  const [sales, setSales] = useState([]);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [selected, setSelected] = useState(null);
  const [shopSettings, setShopSettings] = useState(null);

  const load = () => window.api.listSales({ from: from || undefined, to: to || undefined, limit: 100 }).then(setSales);
  useEffect(() => { load(); window.api.getShopSettings().then(setShopSettings); }, []);

  const view = async (id) => setSelected(await window.api.getSale(id));

  return (
    <div>
      <PageHeader title="Sale History" subtitle="Look up past orders and reprint sale slips" />

      <Card style={{ marginBottom: 18, padding: 14, display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div>
          <label style={{ fontSize: 11.5, color: 'var(--ink-soft)', display: 'block', marginBottom: 4 }}>From</label>
          <Input type="date" value={from} onChange={e => setFrom(e.target.value)} />
        </div>
        <div>
          <label style={{ fontSize: 11.5, color: 'var(--ink-soft)', display: 'block', marginBottom: 4 }}>To</label>
          <Input type="date" value={to} onChange={e => setTo(e.target.value)} />
        </div>
        <Button variant="primary" onClick={load}>Filter</Button>
      </Card>

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead><tr><th>Order #</th><th>Date</th><th>Customer</th><th>Total</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {sales.map(s => (
              <tr key={s.id}>
                <td className="mono" style={{ fontWeight: 600 }}>{s.order_number}</td>
                <td>{new Date(s.created_at).toLocaleString()}</td>
                <td>{s.customer_name || '—'}</td>
                <td className="mono">{s.total_amount.toLocaleString()}</td>
                <td><Badge tone={s.status === 'Completed' ? 'good' : s.status === 'Custom Order to Lab' ? 'warn' : 'bad'}>{s.status}</Badge></td>
                <td><Button variant="ghost" onClick={() => view(s.id)}>View / Reprint</Button></td>
              </tr>
            ))}
            {sales.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--ink-faint)', padding: 30 }}>No sales found for this range.</td></tr>}
          </tbody>
        </table>
      </Card>

      {selected && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--bg-elevated)', borderRadius: 14, padding: 24, border: '1px solid var(--border)', boxShadow: 'var(--shadow-pop)', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden', marginBottom: 16 }}>
              <SaleReceipt
                sale={{ orderNumber: selected.order_number, total: selected.total_amount, discount: selected.discount, amountPaid: selected.amount_paid, balanceDue: selected.balance_due }}
                shopSettings={shopSettings}
                cart={selected.items.map(i => ({ label: i.item_label, quantity: i.quantity, unit_price: i.unit_price, is_custom_order: i.is_custom_order }))}
                prescription={selected.prescription || {}}
                customer={{ name: selected.customer_name, phone: selected.customer_phone }}
              />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={() => setSelected(null)}>Close</Button>
              <Button variant="primary" onClick={() => window.print()}>🖨 Print</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
