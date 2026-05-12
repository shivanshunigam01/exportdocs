import React from 'react';
import { Eye } from 'lucide-react';

const fmt = (n) => (Number(n) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function DocPreview({ kind, kindLabel, header, items, totals, settings, previewNumber }) {
  const cur = header['Currency'] || settings.currency || 'INR';
  const isGoodsCols = kind === 'packing' || kind === 'vgm' || kind === 'nxl';

  return (
    <div className="card p-6">
      <div className="flex items-center gap-2 mb-4 text-white"><Eye className="w-5 h-5 text-accent" /><h3 className="font-semibold">Live Preview</h3></div>
      <div className="bg-white text-slate-900 rounded-2xl p-8 shadow-xl mx-auto" style={{ maxWidth: 820 }}>
        <div className="h-1.5 bg-gradient-to-r from-indigo-500 to-cyan-500 -mx-8 -mt-8 mb-5 rounded-t-2xl" />
        <div className="flex items-start gap-4">
          <div className="w-20 h-20 border rounded-lg flex items-center justify-center overflow-hidden bg-slate-50">
            {settings.logoDataUrl ? <img src={settings.logoDataUrl} className="w-full h-full object-contain" /> : <span className="text-xs text-slate-400">LOGO</span>}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold">{settings.companyName}</h2>
            <p className="text-xs text-slate-600 leading-relaxed mt-0.5">{settings.address}</p>
            <p className="text-xs text-slate-600">Phone: {settings.phone} · Email: {settings.email}</p>
            <p className="text-xs text-slate-600">GSTIN: {settings.gstin} · IEC: {settings.iec} · PAN: {settings.pan}</p>
          </div>
        </div>
        <div className="bg-indigo-50 text-indigo-700 text-center py-2 mt-4 font-semibold rounded">{kindLabel.toUpperCase()}</div>

        <div className="grid grid-cols-2 gap-4 mt-4 text-xs">
          <div className="border rounded p-3">
            <Kv k="Doc No" v={previewNumber} />
            <Kv k="Date" v={String(header['Date'] || '')} />
            <Kv k="PO Number" v={header['PO Number']} />
            <Kv k="Currency" v={cur} />
          </div>
          <div className="border rounded p-3">
            <Kv k="Vessel" v={header['Vessel/Flight']} />
            <Kv k="Container" v={header['Container No']} />
            <Kv k="Seal" v={header['Seal No']} />
            <Kv k="Country of Origin" v={header['Country of Origin']} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-3">
          <div className="bg-slate-50 rounded p-3">
            <div className="text-[10px] uppercase font-bold text-indigo-700 tracking-wider mb-1">Buyer</div>
            <div className="text-sm font-semibold">{header['Buyer Name']}</div>
            <div className="text-xs text-slate-600 whitespace-pre-line">{[header['Buyer Address'], header['Buyer Country']].filter(Boolean).join('\n')}</div>
          </div>
          <div className="bg-slate-50 rounded p-3">
            <div className="text-[10px] uppercase font-bold text-indigo-700 tracking-wider mb-1">Consignee</div>
            <div className="text-sm font-semibold">{header['Consignee Name']}</div>
            <div className="text-xs text-slate-600 whitespace-pre-line">{header['Consignee Address']}</div>
          </div>
        </div>

        <div className="text-[11px] text-slate-600 mt-3">
          POL: <b>{header['Port of Loading']}</b> · POD: <b>{header['Port of Discharge']}</b> · Final: <b>{header['Final Destination']}</b><br />
          Terms: {header['Terms of Delivery']} · Payment: {header['Payment Terms']}
        </div>

        <table className="w-full mt-4 text-xs border-collapse">
          <thead>
            <tr className="bg-indigo-500 text-white">
              <th className="p-2 text-left">#</th>
              <th className="p-2 text-left">Description</th>
              <th className="p-2 text-left">HSN</th>
              <th className="p-2 text-right">Qty</th>
              <th className="p-2 text-left">Unit</th>
              {isGoodsCols ? <>
                <th className="p-2 text-right">Net Wt (kg)</th>
                <th className="p-2 text-right">Gross Wt (kg)</th>
              </> : <>
                <th className="p-2 text-right">Rate ({cur})</th>
                <th className="p-2 text-right">Amount ({cur})</th>
              </>}
            </tr>
          </thead>
          <tbody>
            {items.map((it, i) => (
              <tr key={i} className={i % 2 ? 'bg-slate-50' : ''}>
                <td className="p-2">{i + 1}</td>
                <td className="p-2">{it['Description']}</td>
                <td className="p-2">{it['HSN Code']}</td>
                <td className="p-2 text-right">{it['Quantity']}</td>
                <td className="p-2">{it['Unit']}</td>
                {isGoodsCols ? <>
                  <td className="p-2 text-right">{fmt(it['Net Weight (kg)'])}</td>
                  <td className="p-2 text-right">{fmt(it['Gross Weight (kg)'])}</td>
                </> : <>
                  <td className="p-2 text-right">{fmt(it['Rate'])}</td>
                  <td className="p-2 text-right">{fmt(it['Amount'])}</td>
                </>}
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end mt-3">
          <div className="bg-indigo-50 border border-indigo-200 rounded p-3 text-xs w-72">
            <Kv k="Total Qty" v={totals.qty} />
            <Kv k="Net Weight" v={`${fmt(totals.netWeight)} kg`} />
            <Kv k="Gross Weight" v={`${fmt(totals.grossWeight)} kg`} />
            {(kind === 'invoice' || kind === 'receipt') && <Kv k="Total Amount" v={`${cur} ${fmt(totals.amount)}`} bold />}
          </div>
        </div>

        {kind === 'vgm' && <p className="text-[11px] text-slate-700 mt-4">I/We hereby declare that the Verified Gross Mass (VGM) of container <b>{header['Container No'] || '-'}</b> is <b>{fmt(totals.grossWeight)} kg</b> per SOLAS Ch. VI Reg. 2 (Method 1).</p>}
        {kind === 'nxl' && <p className="text-[11px] text-slate-700 mt-4">I/We hereby declare that the cargo is non-dangerous and non-hazardous as per IMDG / IATA regulations.</p>}
        {kind === 'invoice' && (
          <div className="mt-4 text-[11px] text-slate-700 border-t pt-2">
            <b className="text-indigo-700">BANK:</b> {settings.bankName} · A/C {settings.bankAccount} · IFSC {settings.bankIFSC} · SWIFT {settings.swiftCode}
          </div>
        )}

        <div className="flex justify-end mt-8">
          <div className="text-center text-xs text-slate-600">
            <div className="border-t border-slate-400 w-48 pt-1">For {settings.companyName}</div>
            <div>Authorized Signatory</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Kv({ k, v, bold }) {
  return (
    <div className="flex justify-between py-0.5">
      <span className="text-slate-500">{k}</span>
      <span className={bold ? 'font-bold text-indigo-700' : 'font-medium'}>{String(v ?? '-')}</span>
    </div>
  );
}
