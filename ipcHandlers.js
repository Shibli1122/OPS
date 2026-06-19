import React, { useEffect, useState } from 'react';
import { PageHeader, Card, Button, Badge } from '../../components/Shared.jsx';

export default function Reports() {
  const [range, setRange] = useState('daily');
  const [rows, setRows] = useState([]);
  const [currency, setCurrency] = useState('Rs.');
  const [recentSales, setRecentSales] = useState([]);
  const [selectedSale, setSelectedSale] = useState(null);

  useEffect(() => {
    window.api.getSalesReport(range).then(setRows);
    window.api.getShopSettings().then(s => setCurrency(s.currency_symbol));
  }, [range]);

  useEffect(() => {
    window.api.listSales({ limit: 25 }).then(setRecentSales);
  }, []);

  const openSale = async (id) => {
    const sale = await window.api.getSale(id);
    setSelectedSale(sale);
  };

  const totalRevenue = rows.reduce((a, r) => a + r.revenue, 0);
  const totalProfit = rows.reduce((a, r) => a + r.profit, 0);
  const totalOrders = rows.reduce((a, r) => a + r.orders, 0);

  return (
    <div>
      <PageHeader
        title="Reports"
        subtitle="Sales, revenue, and profit broken down by period"
        actions={
          <div style={{ display: 'flex', gap: 8, background: 'var(--bg-sunken)', borderRadius: 10, padding: 4 }}>
            {['daily', 'weekly', 'monthly'].map(r => (
              <button
                key={r}
                onClick={() => setRange(r)}
                style={{
                  border: 'none', background: range === r ? 'var(--brass)' : 'transparent',
                  color: range === r ? '#11151A' : 'var(--ink-soft)', fontWeight: 600,
                  fontSize: 12.5, padding: '7px 14px', borderRadius: 8, textTransform: 'capitalize'
                }}
              >{r}</button>
            ))}
          </div>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        <SummaryCard label="Total Revenue" value={`${currency} ${totalRevenue.toLocaleString()}`} accent="brass" />
        <SummaryCard label="Total Profit" value={`${currency} ${totalProfit.toLocaleString()}`} accent="teal" />
        <SummaryCard label="Total Orders" value={totalOrders} accent="ink" />
      </div>

      <Card style={{ padding: 0, overflow: 'hidden', marginBottom: 24 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead><tr><th>Period</th><th>Orders</th><th>Revenue</th><th>Profit</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td style={{ fontWeight: 600 }}>{r.period}</td>
                <td className="mono">{r.orders}</td>
                <td className="mono">{currency} {r.revenue.toLocaleString()}</td>
                <td className="mono" style={{ color: 'var(--teal)' }}>{currency} {r.profit.toLocaleString()}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--ink-faint)', padding: 30 }}>No sales recorded yet.</td></tr>}
          </tbody>
        </table>
      </Card>

      <h3 style={{ fontSize: 16, marginBottom: 14 }}>Recent Sales</h3>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead><tr><th>Order #</th><th>Date</th><th>Cashier</th><th>Customer</th><th>Total</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {recentSales.map(s => (
              <tr key={s.id}>
                <td className="mono" style={{ fontWeight: 600 }}>{s.order_number}</td>
                <td>{new Date(s.created_at).toLocaleString()}</td>
                <td>{s.cashier_name}</td>
                <td>{s.customer_name || '—'}</td>
                <td className="mono">{currency} {s.total_amount.toLocaleString()}</td>
                <td>
                  <Badge tone={s.status === 'Completed' ? 'good' : s.status === 'Custom Order to Lab' ? 'warn' : 'bad'}>{s.status}</Badge>
                </td>
                <td><Button variant="ghost" onClick={() => openSale(s.id)}>View</Button></td>
              </tr>
            ))}
            {recentSales.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--ink-faint)', padding: 30 }}>No sales yet.</td></tr>}
          </tbody>
        </table>
      </Card>

      {selectedSale && <SaleDetailModal sale={selectedSale} currency={currency} onClose={() => setSelectedSale(null)} />}
    </div>
  );
}

function SummaryCard({ label, value, accent }) {
  const colors = { brass: 'var(--brass)', teal: 'var(--teal)', ink: 'var(--ink)' };
  return (
    <Card>
      <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginBottom: 8, fontWeight: 600 }}>{label}</div>
      <div className="mono" style={{ fontSize: 24, fontWeight: 700, color: colors[accent] }}>{value}</div>
    </Card>
  );
}

function SaleDetailModal({ sale, currency, onClose }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: 'var(--bg-elevated)', borderRadius: 14, padding: 28, width: 520, border: '1px solid var(--border)', boxShadow: 'var(--shadow-pop)', maxHeight: '85vh', overflowY: 'auto' }}>
        <h3 style={{ marginBottom: 4 }}>Order {sale.order_number}</h3>
        <p style={{ fontSize: 12.5, color: 'var(--ink-faint)', marginBottom: 18 }}>{new Date(sale.created_at).toLocaleString()} · Cashier: {sale.cashier_name}</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
          {sale.items.map(i => (
            <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', background: 'var(--bg-sunken)', borderRadius: 8, fontSize: 13 }}>
              <span>{i.item_label} {i.is_custom_order ? '(Custom Order)' : ''} × {i.quantity}</span>
              <span className="mono">{currency} {i.line_total.toLocaleString()}</span>
            </div>
          ))}
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, fontSize: 13.5 }}>
          <Row label="Subtotal" value={`${currency} ${sale.subtotal.toLocaleString()}`} />
          <Row label="Discount" value={`- ${currency} ${sale.discount.toLocaleString()}`} />
          <Row label="Total" value={`${currency} ${sale.total_amount.toLocaleString()}`} bold />
          <Row label="Paid" value={`${currency} ${sale.amount_paid.toLocaleString()}`} />
          <Row label="Balance Due" value={`${currency} ${sale.balance_due.toLocaleString()}`} />
        </div>

        {sale.prescription && (
          <div style={{ marginTop: 16, fontSize: 12.5 }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Prescription</div>
            <div className="mono" style={{ color: 'var(--ink-soft)' }}>
              RE: SPH {sale.prescription.re_sph || '—'} CYL {sale.prescription.re_cyl || '—'} AXIS {sale.prescription.re_axis || '—'} ADD {sale.prescription.re_add || '—'}<br/>
              LE: SPH {sale.prescription.le_sph || '—'} CYL {sale.prescription.le_cyl || '—'} AXIS {sale.prescription.le_axis || '—'} ADD {sale.prescription.le_add || '—'}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 22 }}>
          <Button variant="secondary" onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, bold }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', fontWeight: bold ? 700 : 400 }}>
      <span style={{ color: 'var(--ink-soft)' }}>{label}</span>
      <span className="mono">{value}</span>
    </div>
  );
}
