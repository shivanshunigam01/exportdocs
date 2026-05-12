import React, { useRef, useState } from 'react';
import { Save, Upload, FolderOpen, CheckCircle2, Image as ImageIcon } from 'lucide-react';
import { useStore } from '../lib/context.js';

export default function SettingsPage() {
  const { store, update } = useStore();
  const [s, setS] = useState(store.settings);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef(null);

  function set(k, v) { setS(prev => ({ ...prev, [k]: v })); }

  async function pickLogo(e) {
    const file = e.target.files?.[0]; if (!file) return;
    const r = new FileReader();
    r.onload = () => set('logoDataUrl', r.result);
    r.readAsDataURL(file);
  }

  async function pickFolder() {
    if (!window.api) return alert('Folder picker available only in desktop app');
    const p = await window.api.openFolder();
    if (p) set('exportFolder', p);
  }

  async function save() {
    await update(prev => ({ ...prev, settings: s }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const sections = [
    { title: 'Company Identity', fields: [
      ['companyName', 'Company Name'], ['address', 'Address', true],
      ['phone', 'Phone'], ['email', 'Email'],
    ]},
    { title: 'Tax & Statutory', fields: [
      ['gstin', 'GSTIN'], ['iec', 'IEC Code'], ['pan', 'PAN'], ['currency', 'Default Currency (e.g. INR, USD)'],
    ]},
    { title: 'Banking (for Invoices)', fields: [
      ['bankName', 'Bank Name'], ['bankAccount', 'Account Number'],
      ['bankIFSC', 'IFSC Code'], ['swiftCode', 'SWIFT Code'],
    ]},
    { title: 'Document Number Prefixes', fields: [
      ['invoicePrefix', 'Invoice Prefix'], ['packingPrefix', 'Packing List Prefix'],
      ['vgmPrefix', 'VGM Prefix'], ['nxlPrefix', 'NXL Prefix'], ['receiptPrefix', 'Receipt Prefix'],
    ]},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Settings</h1>
          <p className="text-slate-400 mt-1">Company info appears on every generated document.</p>
        </div>
        <button onClick={save} className="btn-primary">
          {saved ? <><CheckCircle2 className="w-4 h-4" /> Saved</> : <><Save className="w-4 h-4" /> Save Settings</>}
        </button>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-2 mb-4 text-white"><ImageIcon className="w-5 h-5 text-accent" /><h2 className="font-semibold">Company Logo</h2></div>
        <div className="flex items-center gap-5">
          <div className="w-28 h-28 rounded-2xl border-2 border-dashed border-border flex items-center justify-center bg-surface2 overflow-hidden">
            {s.logoDataUrl ? <img src={s.logoDataUrl} className="w-full h-full object-contain" /> : <span className="text-xs text-muted">No logo</span>}
          </div>
          <div className="space-y-2">
            <input ref={fileRef} type="file" accept="image/png,image/jpeg" onChange={pickLogo} className="hidden" />
            <button onClick={() => fileRef.current.click()} className="btn-secondary"><Upload className="w-4 h-4" /> Upload logo</button>
            {s.logoDataUrl && <button onClick={() => set('logoDataUrl', '')} className="btn-ghost text-sm">Remove</button>}
            <p className="text-xs text-muted">PNG or JPG, square works best. Stored locally.</p>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-2 mb-4 text-white"><FolderOpen className="w-5 h-5 text-accent" /><h2 className="font-semibold">Export Folder</h2></div>
        <p className="text-sm text-slate-400 mb-3">If set, exported PDFs and Excel files are saved here automatically without prompting.</p>
        <div className="flex gap-2">
          <input className="input" value={s.exportFolder || ''} placeholder="Choose a folder…" onChange={e => set('exportFolder', e.target.value)} />
          <button onClick={pickFolder} className="btn-secondary"><FolderOpen className="w-4 h-4" /> Browse</button>
          {s.exportFolder && <button onClick={() => set('exportFolder', '')} className="btn-ghost">Clear</button>}
        </div>
      </div>

      {sections.map(sec => (
        <div key={sec.title} className="card p-6">
          <h2 className="font-semibold text-white mb-4">{sec.title}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sec.fields.map(([key, label, multiline]) => (
              <div key={key} className={multiline ? 'md:col-span-2' : ''}>
                <label className="label">{label}</label>
                {multiline
                  ? <textarea className="input" rows={2} value={s[key] || ''} onChange={e => set(key, e.target.value)} />
                  : <input className="input" value={s[key] || ''} onChange={e => set(key, e.target.value)} />}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
