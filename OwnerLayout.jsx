import React, { useState } from 'react';
import { PageHeader, Card, Input, Badge } from '../../components/Shared.jsx';

export default function StockCheck() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);

  const runSearch = async (q) => {
    setQuery(q);
    if (q.trim().length < 1) { setResults(null); return; }
    setSearching(true);
    const r = await window.api.searchInventory(q.trim());
    setResults(r);
    setSearching(false);
  };

  const totalResults = results ? results.frames.length + results.lenses.length + results.contactLenses.length : 0;

  return (
    <div>
      <PageHeader title="Stock Check" subtitle="Search by barcode, brand, model, or prescription value — selling price and stock status only" />

      <Card style={{ marginBottom: 18, padding: 16 }}>
        <Input
          autoFocus
          placeholder="Scan barcode or type brand / model / SPH / power…"
          value={query}
          onChange={e => runSearch(e.target.value)}
          style={{ fontSize: 15, padding: '13px 16px' }}
        />
      </Card>

      {!results && <p style={{ color: 'var(--ink-faint)', fontSize: 13.5 }}>Start typing to search across frames, lenses, and contact lenses.</p>}

      {results && totalResults === 0 && !searching && (
        <p style={{ color: 'var(--ink-faint)', fontSize: 13.5 }}>No items matched "{query}".</p>
      )}

      {results && results.frames.length > 0 && (
        <Section title="Frames">
          {results.frames.map(f => (
            <ResultRow key={f.id}
              title={`${f.brand} ${f.model_number}`}
              subtitle={`${f.color || ''} ${f.size ? '· ' + f.size : ''}`.trim()}
              price={f.selling_price}
              status={f.stock_status}
            />
          ))}
        </Section>
      )}

      {results && results.lenses.length > 0 && (
        <Section title="Lenses">
          {results.lenses.map(l => (
            <ResultRow key={l.id}
              title={`${l.lens_type} · ${l.material}`}
              subtitle={`${l.brand ? l.brand + ' · ' : ''}SPH ${l.sph || '—'} / CYL ${l.cyl || '—'} / Axis ${l.axis || '—'}${l.coating ? ' · ' + l.coating : ''}`}
              price={l.selling_price}
              status={l.is_custom ? 'Custom Order' : l.stock_status}
            />
          ))}
        </Section>
      )}

      {results && results.contactLenses.length > 0 && (
        <Section title="Contact Lenses">
          {results.contactLenses.map(c => (
            <ResultRow key={c.id}
              title={`${c.brand} — ${c.type}`}
              subtitle={`Power ${c.power || '—'} · BC ${c.bc || '—'} · DIA ${c.dia || '—'}`}
              price={c.selling_price}
              status={c.stock_status}
            />
          ))}
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: 22 }}>
      <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink-faint)', letterSpacing: '0.06em', marginBottom: 10 }}>{title.toUpperCase()}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{children}</div>
    </div>
  );
}

function ResultRow({ title, subtitle, price, status }) {
  const tone = status === 'In Stock' ? 'good' : status === 'Custom Order' ? 'warn' : 'bad';
  return (
    <Card style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px' }}>
      <div>
        <div style={{ fontWeight: 700, fontSize: 14.5 }}>{title}</div>
        <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', marginTop: 2 }}>{subtitle}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div className="mono" style={{ fontSize: 16, fontWeight: 700 }}>Rs. {price?.toLocaleString()}</div>
        <Badge tone={tone}>{status}</Badge>
      </div>
    </Card>
  );
}
