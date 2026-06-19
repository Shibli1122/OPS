import React, { useEffect, useState } from 'react';
import { PageHeader, Card, Button, Input, Select, Badge } from '../../components/Shared.jsx';
import BulkUploadModal from '../../components/BulkUploadModal.jsx';
import { useAuth } from '../../auth/AuthContext.jsx';

const emptyLens = {
  id: null, barcode: '', lens_type: 'Single Vision', material: 'Plastic', coating: '', brand: '',
  sph: '', cyl: '', axis: '', is_custom: false, cost_price: '', selling_price: '', stock_quantity: '', low_stock_threshold: 3
};

export default function InventoryLenses() {
  const { user } = useAuth();
  const [lenses, setLenses] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(null);
  const [showBulk, setShowBulk] = useState(false);

  const load = () => window.api.listLenses({ search }).then(setLenses);
  useEffect(() => { load(); }, [search]);

  const save = async () => {
    await window.api.upsertLens({
      ...form,
      cost_price: parseFloat(form.cost_price) || 0,
      selling_price: parseFloat(form.selling_price) || 0,
      stock_quantity: parseInt(form.stock_quantity) || 0,
      low_stock_threshold: parseInt(form.low_stock_threshold) || 3
    }, user);
    setForm(null);
    load();
  };

  const remove = async (id) => {
    if (!confirm('Delete this lens entry?')) return;
    await window.api.deleteLens(id, user);
    load();
  };

  return (
    <div>
      <PageHeader
        title="Lenses Inventory"
        subtitle={`${lenses.length} lens entries — stock & custom`}
        actions={<>
          <Button variant="secondary" onClick={() => setShowBulk(true)}>⬆ Bulk Upload CSV</Button>
          <Button variant="primary" onClick={() => setForm(emptyLens)}>+ Add Lens</Button>
        </>}
      />

      <Card style={{ marginBottom: 18, padding: 14 }}>
        <Input placeholder="Search by type, material, brand, or barcode…" value={search} onChange={e => setSearch(e.target.value)} />
      </Card>

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr>
              <th>Type</th><th>Material</th><th>Coating</th><th>SPH / CYL / Axis</th>
              <th>Cost</th><th>Selling</th><th>Stock</th><th>Kind</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {lenses.map(l => (
              <tr key={l.id}>
                <td style={{ fontWeight: 600 }}>{l.lens_type}</td>
                <td>{l.material}</td>
                <td>{l.coating || '—'}</td>
                <td className="mono" style={{ fontSize: 12 }}>{l.sph || '—'} / {l.cyl || '—'} / {l.axis || '—'}</td>
                <td className="mono">{l.cost_price.toFixed(2)}</td>
                <td className="mono">{l.selling_price.toFixed(2)}</td>
                <td className="mono">{l.is_custom ? '—' : l.stock_quantity}</td>
                <td><Badge tone={l.is_custom ? 'warn' : 'neutral'}>{l.is_custom ? 'Custom' : 'Stock'}</Badge></td>
                <td>
                  {l.is_custom ? <Badge tone="neutral">Made to order</Badge>
                    : l.stock_quantity === 0 ? <Badge tone="bad">Out of Stock</Badge>
                    : l.stock_quantity <= l.low_stock_threshold ? <Badge tone="warn">Low Stock</Badge>
                    : <Badge tone="good">In Stock</Badge>}
                </td>
                <td>
                  <Button variant="ghost" onClick={() => setForm({ ...l, is_custom: !!l.is_custom })}>Edit</Button>
                  <Button variant="ghost" onClick={() => remove(l.id)} style={{ color: 'var(--danger)' }}>Delete</Button>
                </td>
              </tr>
            ))}
            {lenses.length === 0 && <tr><td colSpan={10} style={{ textAlign: 'center', color: 'var(--ink-faint)', padding: 30 }}>No lenses found.</td></tr>}
          </tbody>
        </table>
      </Card>

      {form && <LensFormModal form={form} setForm={setForm} onSave={save} onClose={() => setForm(null)} />}

      <BulkUploadModal
        open={showBulk}
        onClose={() => setShowBulk(false)}
        onUpload={async (rows) => { const r = await window.api.bulkUploadLenses(rows, user); load(); return r; }}
        templateColumns={['barcode','lens_type','material','coating','brand','sph','cyl','axis','is_custom','cost_price','selling_price','stock_quantity','low_stock_threshold']}
        exampleRow={['LN2001','Single Vision','Plastic','Anti-glare','Essilor','-2.00','-0.50','90','0','1200','2500','20','5']}
      />
    </div>
  );
}

function LensFormModal({ form, setForm, onSave, onClose }) {
  const set = (k, v) => setForm({ ...form, [k]: v });
  return (
    <div style={overlay}>
      <div style={modal}>
        <h3 style={{ marginBottom: 18 }}>{form.id ? 'Edit Lens' : 'Add Lens'}</h3>
        <div style={grid2}>
          <Field label="Barcode (optional)"><Input value={form.barcode || ''} onChange={e => set('barcode', e.target.value)} /></Field>
          <Field label="Brand"><Input value={form.brand || ''} onChange={e => set('brand', e.target.value)} /></Field>

          <Field label="Lens Type *">
            <Select value={form.lens_type} onChange={e => set('lens_type', e.target.value)}>
              <option>Single Vision</option><option>Bifocal</option><option>Progressive</option>
            </Select>
          </Field>
          <Field label="Material *">
            <Select value={form.material} onChange={e => set('material', e.target.value)}>
              <option>Plastic</option><option>Glass</option><option>Hi-Index</option><option>Polycarbonate</option>
            </Select>
          </Field>

          <Field label="Coating">
            <Select value={form.coating || ''} onChange={e => set('coating', e.target.value)}>
              <option value="">None</option>
              <option>Anti-glare</option><option>Blue-cut</option><option>Anti-glare + Blue-cut</option><option>Photochromic</option>
            </Select>
          </Field>
          <Field label="Stock Type">
            <Select value={form.is_custom ? 'custom' : 'stock'} onChange={e => set('is_custom', e.target.value === 'custom')}>
              <option value="stock">Stock Lens (tracked quantity)</option>
              <option value="custom">Custom / Made-to-order (no stock tracking)</option>
            </Select>
          </Field>

          <Field label="SPH"><Input value={form.sph || ''} onChange={e => set('sph', e.target.value)} placeholder="e.g. -2.00" /></Field>
          <Field label="CYL"><Input value={form.cyl || ''} onChange={e => set('cyl', e.target.value)} placeholder="e.g. -0.50" /></Field>
          <Field label="Axis"><Input value={form.axis || ''} onChange={e => set('axis', e.target.value)} placeholder="e.g. 90" /></Field>

          {!form.is_custom && <Field label="Stock Quantity"><Input type="number" value={form.stock_quantity} onChange={e => set('stock_quantity', e.target.value)} /></Field>}
          <Field label="Cost Price"><Input type="number" value={form.cost_price} onChange={e => set('cost_price', e.target.value)} /></Field>
          <Field label="Selling Price"><Input type="number" value={form.selling_price} onChange={e => set('selling_price', e.target.value)} /></Field>
          {!form.is_custom && <Field label="Low Stock Threshold"><Input type="number" value={form.low_stock_threshold} onChange={e => set('low_stock_threshold', e.target.value)} /></Field>}
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={onSave}>Save Lens</Button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return <div><label style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-soft)', display: 'block', marginBottom: 5 }}>{label}</label>{children}</div>;
}

const overlay = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 };
const modal = { background: 'var(--bg-elevated)', borderRadius: 14, padding: 28, width: 600, border: '1px solid var(--border)', boxShadow: 'var(--shadow-pop)', maxHeight: '90vh', overflowY: 'auto' };
const grid2 = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 };
