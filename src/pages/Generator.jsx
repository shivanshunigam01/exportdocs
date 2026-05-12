import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Upload, FileSpreadsheet, AlertTriangle, CheckCircle2, FileDown, FileSpreadsheet as XlsIcon, Eye, Trash2, Loader2 } from 'lucide-react';
import { useStore } from '../lib/context.js';
import { readExcelFile, calcTotals, buildExcelExport, REQUIRED_COLUMNS } from '../lib/excel.js';
import { generatePDF } from '../lib/pdf.js';
import { nextDocNumber, downloadBinary } from '../lib/store.js';
import DocPreview from '../components/DocPreview.jsx';

const KIND_OPTIONS = [
  { id: 'invoice', label: 'Commercial Invoice' },
  { id: 'packing', label: 'Packing List' },
  { id: 'vgm', label: 'VGM Declaration' },
  { id: 'nxl', label: 'NXL Declaration' },
  { id: 'receipt', label: 'Receipt / Voucher' },
];

export default function Generator() {
  const { store, update } = useStore();
  const loc = useLocation();
  const nav = useNavigate();
  const initial = new URLSearchParams(loc.search).get('kind') || 'invoice';
  const [kind, setKind] = useState(initial);
  const [parsed, setParsed] = useState(null); // {header, items, headers, missing}
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const totals = useMemo(() => parsed ? calcTotals(parsed.items) : null, [parsed]);

  async function handleFile(file) {
    setError('');
    try {
      const buf = await file.arrayBuffer();
      const result = await readExcelFile(buf);
      setParsed(result);
      setFileName(file.name);
      if (result.missing.length) setError(`Missing required columns in Items sheet: ${result.missing.join(', ')}`);
    } catch (e) {
      setError(`Could not read file: ${e.message}`);
    }
  }

  async function pickFile() {
    if (window.api) {
      const f = await window.api.openFile([{ name: 'Excel', extensions: ['xlsx'] }]);
      if (!f) return;
      const bin = atob(f.data);
      const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      const file = new File([arr], f.name);
      handleFile(file);
    } else {
      const input = document.createElement('input');
      input.type = 'file'; input.accept = '.xlsx';
      input.onchange = e => e.target.files[0] && handleFile(e.target.files[0]);
      input.click();
    }
  }

  function onDrop(e) {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }

  async function buildDoc() {
    const { number, raw } = nextDocNumber(store, kind);
    const doc = {
      id: crypto.randomUUID(),
      kind,
      kindLabel: KIND_OPTIONS.find(k => k.id === kind).label,
      number,
      header: { ...parsed.header, 'Invoice No': parsed.header['Invoice No'] || number },
      items: parsed.items,
      totals,
      createdAt: new Date().toISOString(),
      sourceFile: fileName,
    };
    return { doc, raw };
  }

  async function exportPDF() {
    if (!parsed || parsed.missing.length) return;
    setBusy(true);
    try {
      const { doc, raw } = await buildDoc();
      const b64 = await generatePDF(doc, store.settings);
      const name = `${doc.number}.pdf`;
      const savedAt = await downloadBinary(name, b64, [{ name: 'PDF', extensions: ['pdf'] }]);
      let pdfPath = null;
      if (window.api) pdfPath = await window.api.saveDocument({ docId: doc.id, kind: 'document', ext: 'pdf', data: b64 });
      await update(s => ({
        ...s,
        counter: { ...s.counter, [kind]: raw },
        history: [...s.history, { ...doc, pdfPath, savedAt }],
      }));
      nav(`/history?focus=${doc.id}`);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function exportXLSX() {
    if (!parsed || parsed.missing.length) return;
    setBusy(true);
    try {
      const { doc, raw } = await buildDoc();
      const b64 = await buildExcelExport(doc);
      const name = `${doc.number}.xlsx`;
      const savedAt = await downloadBinary(name, b64, [{ name: 'Excel', extensions: ['xlsx'] }]);
      let xlsxPath = null;
      if (window.api) xlsxPath = await window.api.saveDocument({ docId: doc.id, kind: 'document', ext: 'xlsx', data: b64 });
      await update(s => ({
        ...s,
        counter: { ...s.counter, [kind]: raw },
        history: [...s.history, { ...doc, xlsxPath, savedAt }],
      }));
      nav(`/history?focus=${doc.id}`);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Generate Document</h1>
        <p className="text-slate-400 mt-1">Upload your Excel file, preview, and export.</p>
      </div>

      <div className="card p-5">
        <label className="label">Document Type</label>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          {KIND_OPTIONS.map(o => (
            <button key={o.id} onClick={() => setKind(o.id)}
              className={`px-3 py-2.5 rounded-xl text-sm border transition-all ${kind === o.id ? 'bg-grad-primary text-white border-transparent shadow-glow' : 'bg-surface2 text-slate-300 border-border hover:border-primary/50'}`}>
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        onDrop={onDrop} onDragOver={e => e.preventDefault()}
        className="card p-8 border-dashed border-2 border-border hover:border-primary/60 transition cursor-pointer text-center"
        onClick={pickFile}>
        <div className="w-14 h-14 mx-auto rounded-2xl bg-grad-primary flex items-center justify-center shadow-glow mb-3">
          <Upload className="w-6 h-6 text-white" />
        </div>
        <div className="text-white font-semibold">{parsed ? fileName : 'Drop your Excel (.xlsx) file here'}</div>
        <div className="text-sm text-slate-400 mt-1">or click to browse — required columns: {REQUIRED_COLUMNS.join(', ')}</div>
        {parsed && (
          <div className="mt-4 inline-flex items-center gap-2 text-xs">
            <span className="chip bg-success/15 text-success"><CheckCircle2 className="w-3.5 h-3.5" /> {parsed.items.length} rows parsed</span>
            <button onClick={(e) => { e.stopPropagation(); setParsed(null); setFileName(''); setError(''); }}
              className="chip bg-danger/15 text-danger hover:bg-danger/25"><Trash2 className="w-3.5 h-3.5" /> Clear</button>
          </div>
        )}
      </motion.div>

      {error && (
        <div className="card p-4 border-danger/40 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
          <div className="text-sm text-slate-200">{error}</div>
        </div>
      )}

      {parsed && parsed.missing.length === 0 && (
        <>
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2"><FileSpreadsheet className="w-5 h-5 text-accent" /> Data Preview</h3>
              <div className="text-xs text-muted">{parsed.items.length} item rows</div>
            </div>
            <div className="overflow-auto scrollbar max-h-72 rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="bg-surface2 sticky top-0">
                  <tr>{parsed.headers.map(h => <th key={h} className="text-left px-3 py-2 text-slate-300 font-medium whitespace-nowrap">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {parsed.items.map((it, i) => (
                    <tr key={i} className="border-t border-border hover:bg-surface2/40">
                      {parsed.headers.map(h => <td key={h} className="px-3 py-2 text-slate-200 whitespace-nowrap">{String(it[h] ?? '')}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <DocPreview kind={kind} kindLabel={KIND_OPTIONS.find(k => k.id === kind).label}
            header={parsed.header} items={parsed.items} totals={totals} settings={store.settings}
            previewNumber={`${(store.settings[`${kind}Prefix`] || kind.toUpperCase())}-${new Date().getFullYear()}-${String((store.counter[kind] || 1000) + 1).padStart(5, '0')}`} />

          <div className="flex flex-wrap gap-3 justify-end">
            <button onClick={exportXLSX} disabled={busy} className="btn-secondary"><XlsIcon className="w-4 h-4" /> Download Excel</button>
            <button onClick={exportPDF} disabled={busy} className="btn-primary">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />} Download PDF
            </button>
          </div>
        </>
      )}
    </div>
  );
}
