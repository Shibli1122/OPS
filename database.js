import React, { useEffect, useState } from 'react';
import { PageHeader, Card, Button, Input, Badge } from '../../components/Shared.jsx';
import BulkUploadModal from '../../components/BulkUploadModal.jsx';
import { useAuth } from '../../auth/AuthContext.jsx';

const emptyFrame = { id: null, barcode: '', brand: '', model_number: '', color: '', size: '', cost_price: '', selling_price: '', stock_quantity: '', low_stock_threshold: 3 };

export default function InventoryFrames() {
  const { user } = useAuth();
  const [frames, setFrames] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(null);
  const [showBulk, setShowBulk] = useState(false);

  const load = () => window.api.listFrames({ search }).then(setFrames);
  useEffect(() => { load(); }, [search]);

  const save = async () => {
    await window.api.upsertFrame({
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
    if (!confirm('Delete this frame from inventory?')) return;
    await window.api.deleteFrame(id, user);
    load();
  };

  return (
    <div>
      <PageHeader
        title="Frames Inventory"
        subtitle={`${frames.length} active frame style(s)`}
        actions={<>
          <Button variant="secondary" onClick={() => setShowBulk(true)}>⬆ Bulk Upload CSV</Button>
          <Button variant="primary" onClick={() => setForm(emptyFrame)}>+ Add Frame</Button>
        </>}
      />

      <Card style={{ marginBottom: 18, padding: 14 }}>
        <Input placeholder="Search by brand, model, color, or barcode…" value={search} onChange={e => setSearch(e.target.value)} />
      </Card>

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th>Brand</th><th>Model</th><th>Color</th><th>Size</th>
              <th>Cost</th><th>Selling</th><th>Stock</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {frames.map(f => (
              <tr key={f.id}>
                <td style={{ fontWeight: 600 }}>{f.brand}</td>
                <td>{f.model_number}</td>
                <td>{f.color}</td>
                <td>{f.size}</td>
                <td className="mono">{f.cost_price.toFixed(2)}</td>
                <td className="mono">{f.selling_price.toFixed(2)}</td>
                <td className="mono">{f.stock_quantity}</td>
                <td>
                  {f.stock_quantity === 0
                    ? <Badge tone="bad">Out of Stock</Badge>
                    : f.stock_quantity <= f.low_stock_threshold
                    ? <Badge tone="warn">Low Stock</Badge>
                    : <Badge tone="good">In Stock</Badge>}
                </td>
                <td>
                  <Button variant="ghost" onClick={() => setForm({ ...f })}>Edit</Button>
                  <Button variant="ghost" onClick={() => remove(f.id)} style={{ color: 'var(--danger)' }}>Delete</Button>
                </td>
              </tr>
            ))}
            {frames.length === 0 && <tr><td colSpan={9} style={{ textAlign: 'center', color: 'var(--ink-faint)', padding: 30 }}>No frames found.</td></tr>}
          </tbody>
        </table>
      </Card>

      {form && (
        <FrameFormModal form={form} setForm={setForm} onSave={save} onClose={() => setForm(null)} />
      )}

      <BulkUploadModal
        open={showBulk}
        onClose={() => setShowBulk(false)}
        onUpload={async (rows) => { const r = await window.api.bulkUploadFrames(rows, user); load(); return r; }}
        templateColumns={['barcode','brand','model_number','color','size','cost_price','selling_price','stock_quantity','low_stock_threshold']}
        exampleRow={['FR1001','RayBan','RB2140','Black','52mm','3500','7000','10','3']}
      />
    </div>
  );
}

function FrameFormModal({ form, setForm, onSave, onClose }) {
  const set = (k, v) => setForm({ ...form, [k]: v });
  return (
    <div style={overlay}>
      <div style={modal}>
        <h3 style={{ marginBottom: 18 }}>{form.id ? 'Edit Frame' : 'Add Frame'}</h3>
        <div style={grid2}>
          <Field label="Barcode (optional)"><Input value={form.barcode || ''} onChange={e => set('barcode', e.target.value)} /></Field>
          <Field label="Brand *"><Input value={form.brand} onChange={e => set('brand', e.target.value)} /></Field>
          <Field label="Model Number *"><Input value={form.model_number} onChange={e => set('model_number', e.target.value)} /></Field>
          <Field label="Color"><Input value={form.color} onChange={e => set('color', e.target.value)} /></Field>
          <Field label="Size"><Input value={form.size} onChange={e => set('size', e.target.value)} placeholder="e.g. 52mm" /></Field>
          <Field label="Stock Quantity"><Input type="number" value={form.stock_quantity} onChange={e => set('stock_quantity', e.target.value)} /></Field>
          <Field label="Cost Price"><Input type="number" value={form.cost_price} onChange={e => set('cost_price', e.target.value)} /></Field>
          <Field label="Selling Price"><Input type="number" value={form.selling_price} onChange={e => set('selling_price', e.target.value)} /></Field>
          <Field label="Low Stock Threshold"><Input type="number" value={form.low_stock_threshold} onChange={e => set('low_stock_threshold', e.target.value)} /></Field>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={onSave} disabled={!form.brand || !form.model_number}>Save Frame</Button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return <div><label style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-soft)', display: 'block', marginBottom: 5 }}>{label}</label>{children}</div>;
}

const tableStyle = { width: '100%', borderCollapse: 'collapse', fontSize: 13 };
const overlay = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 };
const modal = { background: 'var(--bg-elevated)', borderRadius: 14, padding: 28, width: 560, border: '1px solid var(--border)', boxShadow: 'var(--shadow-pop)', maxHeight: '90vh', overflowY: 'auto' };
const grid2 = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 };
