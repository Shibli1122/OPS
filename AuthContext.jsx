import React, { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';

export default function SaleReceipt({ sale, shopSettings, cart, prescription, customer }) {
  const barcodeRef = useRef(null);

  useEffect(() => {
    if (barcodeRef.current && sale?.orderNumber) {
      JsBarcode(barcodeRef.current, sale.orderNumber, {
        format: 'CODE128', width: 1.6, height: 38, displayValue: false, margin: 0
      });
    }
  }, [sale]);

  if (!sale) return null;
  const currency = shopSettings?.currency_symbol || 'Rs.';
  const subtotal = cart.reduce((a, i) => a + i.unit_price * i.quantity, 0);

  return (
    <div id="print-area" style={styles.slip}>
      <div style={styles.center}>
        <h2 style={styles.shopName}>{shopSettings?.shop_name || 'Al Farooq Optics'}</h2>
        {shopSettings?.address && <div style={styles.small}>{shopSettings.address}</div>}
        {shopSettings?.phone && <div style={styles.small}>Tel: {shopSettings.phone}</div>}
      </div>

      <div style={styles.divider} />

      <div style={styles.rowBetween}>
        <span><strong>Order #:</strong> {sale.orderNumber}</span>
        <span>{new Date().toLocaleString()}</span>
      </div>
      {customer && (customer.name || customer.phone) && (
        <div style={styles.row}>
          <strong>Customer:</strong> {customer.name || '—'} {customer.phone ? `· ${customer.phone}` : ''}
        </div>
      )}

      <div style={styles.divider} />

      <table style={styles.table}>
        <thead>
          <tr><th style={styles.th}>Item</th><th style={styles.thR}>Qty</th><th style={styles.thR}>Price</th><th style={styles.thR}>Total</th></tr>
        </thead>
        <tbody>
          {cart.map((item, idx) => (
            <tr key={idx}>
              <td style={styles.td}>{item.label}{item.is_custom_order ? ' (Custom Order to Lab)' : ''}</td>
              <td style={styles.tdR}>{item.quantity}</td>
              <td style={styles.tdR}>{item.unit_price.toLocaleString()}</td>
              <td style={styles.tdR}>{(item.unit_price * item.quantity).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={styles.divider} />

      <div style={styles.rowBetween}><span>Subtotal</span><span>{currency} {subtotal.toLocaleString()}</span></div>
      <div style={styles.rowBetween}><span>Discount</span><span>- {currency} {(sale.discount || 0).toLocaleString()}</span></div>
      <div style={{ ...styles.rowBetween, fontWeight: 700, fontSize: 14 }}><span>TOTAL</span><span>{currency} {sale.total.toLocaleString()}</span></div>
      <div style={styles.rowBetween}><span>Paid</span><span>{currency} {(sale.amountPaid ?? sale.total).toLocaleString()}</span></div>
      {sale.balanceDue > 0 && <div style={{ ...styles.rowBetween, color: '#B3402F' }}><span>Balance Due</span><span>{currency} {sale.balanceDue.toLocaleString()}</span></div>}

      {prescription && hasRx(prescription) && (
        <>
          <div style={styles.divider} />
          <div style={{ fontWeight: 700, marginBottom: 4 }}>Prescription</div>
          <table style={styles.table}>
            <thead><tr><th style={styles.th}>Eye</th><th style={styles.thR}>SPH</th><th style={styles.thR}>CYL</th><th style={styles.thR}>Axis</th><th style={styles.thR}>ADD</th></tr></thead>
            <tbody>
              <tr><td style={styles.td}>Right (RE)</td><td style={styles.tdR}>{prescription.re_sph || '—'}</td><td style={styles.tdR}>{prescription.re_cyl || '—'}</td><td style={styles.tdR}>{prescription.re_axis || '—'}</td><td style={styles.tdR}>{prescription.re_add || '—'}</td></tr>
              <tr><td style={styles.td}>Left (LE)</td><td style={styles.tdR}>{prescription.le_sph || '—'}</td><td style={styles.tdR}>{prescription.le_cyl || '—'}</td><td style={styles.tdR}>{prescription.le_axis || '—'}</td><td style={styles.tdR}>{prescription.le_add || '—'}</td></tr>
            </tbody>
          </table>
          {prescription.pd && <div style={styles.small}>PD: {prescription.pd}</div>}
        </>
      )}

      <div style={styles.divider} />
      <div style={styles.center}>
        <svg ref={barcodeRef} />
        <div style={styles.small}>{shopSettings?.receipt_footer || 'Thank you for shopping with us!'}</div>
      </div>
    </div>
  );
}

function hasRx(p) {
  return ['re_sph','re_cyl','re_axis','re_add','le_sph','le_cyl','le_axis','le_add'].some(k => p[k]);
}

const styles = {
  slip: { width: 320, background: '#fff', color: '#111', padding: 18, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5 },
  shopName: { fontFamily: "'Fraunces', Georgia, serif", fontSize: 17, margin: 0 },
  small: { fontSize: 10.5, color: '#555' },
  center: { textAlign: 'center' },
  divider: { borderTop: '1px dashed #999', margin: '8px 0' },
  row: { padding: '2px 0' },
  rowBetween: { display: 'flex', justifyContent: 'space-between', padding: '2px 0' },
  table: { width: '100%', borderCollapse: 'collapse', marginTop: 4 },
  th: { textAlign: 'left', borderBottom: '1px solid #999', padding: '3px 2px', fontSize: 10.5 },
  thR: { textAlign: 'right', borderBottom: '1px solid #999', padding: '3px 2px', fontSize: 10.5 },
  td: { padding: '3px 2px', verticalAlign: 'top' },
  tdR: { padding: '3px 2px', textAlign: 'right', verticalAlign: 'top' }
};
