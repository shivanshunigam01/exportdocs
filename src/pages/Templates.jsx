import React, { useState } from 'react';
import { Download, FileSpreadsheet, FileText, Truck, ShieldCheck, Receipt, Eye } from 'lucide-react';
import { buildSampleTemplate, REQUIRED_COLUMNS, HEADER_COLUMNS, calcTotals } from '../lib/excel.js';
import { downloadBinary } from '../lib/store.js';
import { useStore } from '../lib/context.js';
import DocPreview from '../components/DocPreview.jsx';

const SAMPLE_HEADER = {
  'Invoice No': 'INV-2025-00001', 'Date': new Date().toISOString().slice(0, 10),
  'Buyer Name': 'ABC Imports LLC', 'Buyer Address': '500 Market St, New York, NY 10001',
  'Buyer Country': 'USA', 'Buyer GSTIN': '',
  'Consignee Name': 'ABC Imports LLC', 'Consignee Address': '500 Market St, New York, NY 10001',
  'PO Number': 'PO-2025-0042',
  'Port of Loading': 'Nhava Sheva, India', 'Port of Discharge': 'New York, USA',
  'Final Destination': 'New York, USA', 'Vessel/Flight': 'MSC ARIES V.123',
  'Container No': 'MSCU1234567', 'Seal No': 'SL998877',
  'Country of Origin': 'India', 'Country of Final Destination': 'USA',
  'Terms of Delivery': 'FOB Nhava Sheva', 'Payment Terms': '100% T/T in advance',
  'Currency': 'USD',
};
const SAMPLE_ITEMS = [
  { 'Description': 'Cotton T-Shirts (M)', 'HSN Code': '610910', 'Quantity': 500, 'Unit': 'PCS', 'Net Weight (kg)': 75, 'Gross Weight (kg)': 82, 'Rate': 4.5, 'Amount': 2250 },
  { 'Description': 'Cotton T-Shirts (L)', 'HSN Code': '610910', 'Quantity': 300, 'Unit': 'PCS', 'Net Weight (kg)': 50, 'Gross Weight (kg)': 55, 'Rate': 4.8, 'Amount': 1440 },
  { 'Description': 'Denim Jeans', 'HSN Code': '620342', 'Quantity': 200, 'Unit': 'PCS', 'Net Weight (kg)': 110, 'Gross Weight (kg)': 120, 'Rate': 12, 'Amount': 2400 },
];
const TYPES = [
  { id: 'invoice', label: 'Commercial Invoice', icon: FileText },
  { id: 'packing', label: 'Packing List', icon: FileSpreadsheet },
  { id: 'vgm', label: 'VGM', icon: Truck },
  { id: 'nxl', label: 'NXL', icon: ShieldCheck },
  { id: 'receipt', label: 'Receipt', icon: Receipt },
];

export default function Templates() {
  const { store } = useStore();
  const [kind, setKind] = useState('invoice');
  const totals = calcTotals(SAMPLE_ITEMS);

  async function downloadSample() {
    const b64 = await buildSampleTemplate();
    await downloadBinary('ExportDocs-Sample-Template.xlsx', b64, [{ name: 'Excel', extensions: ['xlsx'] }]);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Templates</h1>
          <p className="text-slate-400 mt-1">Download the sample Excel and preview all document layouts.</p>
        </div>
        <button onClick={downloadSample} className="btn-primary"><Download className="w-4 h-4" /> Download Sample Excel</button>
      </div>

      <div className="card p-5">
        <h3 className="font-semibold text-white mb-3">Excel Format</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <div className="label">Sheet 1: Header (Field, Value)</div>
            <div className="bg-surface2 rounded-xl p-3 text-xs text-slate-300 font-mono max-h-60 overflow-auto scrollbar">
              {HEADER_COLUMNS.map(c => <div key={c}>{c}</div>)}
            </div>
          </div>
          <div>
            <div className="label">Sheet 2: Items (header row, then rows)</div>
            <div className="bg-surface2 rounded-xl p-3 text-xs text-slate-300 font-mono max-h-60 overflow-auto scrollbar">
              {REQUIRED_COLUMNS.map(c => <div key={c}>{c}</div>)}
            </div>
          </div>
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-white flex items-center gap-2"><Eye className="w-5 h-5 text-accent" /> Template Preview</h3>
          <div className="flex flex-wrap gap-2">
            {TYPES.map(t => (
              <button key={t.id} onClick={() => setKind(t.id)} className={`px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 ${kind === t.id ? 'bg-grad-primary text-white' : 'bg-surface2 text-slate-300 border border-border'}`}>
                <t.icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            ))}
          </div>
        </div>
        <DocPreview kind={kind} kindLabel={TYPES.find(t => t.id === kind).label}
          header={SAMPLE_HEADER} items={SAMPLE_ITEMS} totals={totals} settings={store.settings}
          previewNumber={`${(store.settings[`${kind}Prefix`] || kind.toUpperCase())}-SAMPLE`} />
      </div>
    </div>
  );
}
