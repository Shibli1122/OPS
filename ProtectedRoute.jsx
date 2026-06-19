import React, { useRef, useState } from 'react';
import Papa from 'papaparse';
import { Button } from './Shared.jsx';

export default function BulkUploadModal({ open, onClose, onUpload, templateColumns, exampleRow }) {
  const fileRef = useRef();
  const [rows, setRows] = useState([]);
  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => setRows(res.data)
    });
  };

  const handleUpload = async () => {
    setBusy(true);
    const res = await onUpload(rows);
    setResult(res);
    setBusy(false);
  };

  const downloadTemplate = () => {
    const csv = [templateColumns.join(','), exampleRow.join(',')].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'template.csv'; a.click();
  };

  return (
    <div style={overlay}>
      <div style={modal}>
        <h3 style={{ marginBottom: 4 }}>Bulk Upload via CSV</h3>
        <p style={{ fontSize: 13, color: 'var(--ink-soft)', marginBottom: 16 }}>
          Upload a CSV with columns: <span className="mono">{templateColumns.join(', ')}</span>
        </p>
        <Button variant="secondary" onClick={downloadTemplate} style={{ marginBottom: 16 }}>⬇ Download Template</Button>

        <input ref={fileRef} type="file" accept=".csv" onChange={handleFile} style={{ marginBottom: 14 }} />

        {rows.length > 0 && (
          <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginBottom: 14 }}>
            <strong>{fileName}</strong> — {rows.length} rows detected.
          </div>
        )}

        {result && (
          <div style={{
            background: result.errors.length ? 'var(--amber-warn-soft)' : 'var(--teal-soft)',
            color: result.errors.length ? 'var(--amber-warn)' : 'var(--teal)',
            padding: 10, borderRadius: 8, fontSize: 13, marginBottom: 14
          }}>
            Inserted {result.inserted} item(s).
            {result.errors.length > 0 && ` ${result.errors.length} row(s) had errors and were skipped.`}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={onClose}>Close</Button>
          <Button variant="primary" disabled={rows.length === 0 || busy} onClick={handleUpload}>
            {busy ? 'Uploading…' : `Upload ${rows.length} Items`}
          </Button>
        </div>
      </div>
    </div>
  );
}

const overlay = {
  position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex',
  alignItems: 'center', justifyContent: 'center', zIndex: 1000
};
const modal = {
  background: 'var(--bg-elevated)', borderRadius: 14, padding: 28, width: 520,
  border: '1px solid var(--border)', boxShadow: 'var(--shadow-pop)'
};
