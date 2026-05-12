import React, { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, FileDown, FileSpreadsheet, FolderOpen, Trash2, Filter } from 'lucide-react';
import { useStore } from '../lib/context.js';
import { downloadBinary } from '../lib/store.js';
import { generatePDF } from '../lib/pdf.js';
import { buildExcelExport } from '../lib/excel.js';

const KINDS = ['all', 'invoice', 'packing', 'vgm', 'nxl', 'receipt'];

export default function HistoryPage() {
  const { store, update } = useStore();
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('all');
  const loc = useLocation();
  const focus = new URLSearchParams(loc.search).get('focus');

  const items = useMemo(() => {
    return [...store.history].reverse().filter(d => {
      if (kind !== 'all' && d.kind !== kind) return false;
      if (!q) return true;
      const hay = `${d.number} ${d.kindLabel} ${d.header['Buyer Name'] || ''} ${d.header['PO Number'] || ''} ${d.sourceFile || ''}`.toLowerCase();
      return hay.includes(q.toLowerCase());
    });
  }, [store.history, q, kind]);

  async function dl(d, type) {
    const b64 = type === 'pdf' ? await generatePDF(d, store.settings) : await buildExcelExport(d);
    await downloadBinary(`${d.number}.${type}`, b64, [{ name: type.toUpperCase(), extensions: [type] }]);
  }
  async function openSavedFolder(d) {
    const p = d.pdfPath || d.xlsxPath; if (p && window.api) window.api.showInFolder(p);
  }
  async function remove(d) {
    if (!confirm(`Delete ${d.number}?`)) return;
    await update(s => ({ ...s, history: s.history.filter(x => x.id !== d.id) }));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">History</h1>
          <p className="text-slate-400 mt-1">All locally-generated documents.</p>
        </div>
      </div>

      <div className="card p-4 flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input pl-9" placeholder="Search by number, buyer, PO, file…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {KINDS.map(k => (
            <button key={k} onClick={() => setKind(k)}
              className={`px-3 py-2 rounded-xl text-xs uppercase tracking-wider font-medium transition ${kind === k ? 'bg-grad-primary text-white' : 'bg-surface2 text-slate-300 border border-border'}`}>{k}</button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        {items.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-sm">No documents match your filters.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-surface2 text-slate-300">
              <tr>
                <th className="text-left p-3">Number</th>
                <th className="text-left p-3">Type</th>
                <th className="text-left p-3">Buyer</th>
                <th className="text-left p-3">Date</th>
                <th className="text-right p-3">Items</th>
                <th className="text-right p-3 pr-6">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(d => (
                <tr key={d.id} className={`border-t border-border hover:bg-surface2/40 ${focus === d.id ? 'bg-primary/10' : ''}`}>
                  <td className="p-3 font-medium text-white">{d.number}</td>
                  <td className="p-3 text-slate-300">{d.kindLabel}</td>
                  <td className="p-3 text-slate-300">{d.header['Buyer Name'] || '-'}</td>
                  <td className="p-3 text-slate-400">{new Date(d.createdAt).toLocaleString()}</td>
                  <td className="p-3 text-right text-slate-300">{d.items.length}</td>
                  <td className="p-3 pr-6">
                    <div className="flex justify-end gap-1.5">
                      <button onClick={() => dl(d, 'pdf')} className="btn-ghost px-2 py-1.5" title="Download PDF"><FileDown className="w-4 h-4" /></button>
                      <button onClick={() => dl(d, 'xlsx')} className="btn-ghost px-2 py-1.5" title="Download Excel"><FileSpreadsheet className="w-4 h-4" /></button>
                      {(d.pdfPath || d.xlsxPath) && window.api && <button onClick={() => openSavedFolder(d)} className="btn-ghost px-2 py-1.5" title="Show in folder"><FolderOpen className="w-4 h-4" /></button>}
                      <button onClick={() => remove(d)} className="btn-ghost px-2 py-1.5 text-danger" title="Delete"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
