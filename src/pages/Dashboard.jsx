import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, FilePlus2, Truck, ShieldCheck, Receipt, ArrowRight, Download } from 'lucide-react';
import { useStore } from '../lib/context.js';

const KINDS = [
  { id: 'invoice', label: 'Commercial Invoice', icon: FileText, desc: 'Buyer, items, totals & bank.' },
  { id: 'packing', label: 'Packing List', icon: FilePlus2, desc: 'Quantities & weight breakdown.' },
  { id: 'vgm', label: 'VGM Declaration', icon: Truck, desc: 'Verified Gross Mass per SOLAS.' },
  { id: 'nxl', label: 'NXL Declaration', icon: ShieldCheck, desc: 'Non-DG / non-hazardous statement.' },
  { id: 'receipt', label: 'Receipt / Voucher', icon: Receipt, desc: 'Payment / acknowledgement receipt.' },
];

export default function Dashboard() {
  const { store } = useStore();
  const recent = store.history.slice(-5).reverse();
  const stats = [
    { label: 'Total Documents', value: store.history.length },
    { label: 'Invoices', value: store.history.filter(d => d.kind === 'invoice').length },
    { label: 'Packing Lists', value: store.history.filter(d => d.kind === 'packing').length },
    { label: 'This Month', value: store.history.filter(d => new Date(d.createdAt).getMonth() === new Date().getMonth()).length },
  ];

  return (
    <div className="space-y-8">
      <div>
        <motion.h1 initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold text-white">Welcome back 👋</motion.h1>
        <p className="text-slate-400 mt-1">Generate professional export documentation in seconds — fully offline.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="card p-5">
            <div className="text-xs uppercase tracking-wider text-muted">{s.label}</div>
            <div className="text-3xl font-bold text-white mt-1.5">{s.value}</div>
          </motion.div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">Quick Generate</h2>
          <Link to="/templates" className="btn-ghost text-sm"><Download className="w-4 h-4" /> Sample template</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {KINDS.map((k, i) => (
            <motion.div key={k.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link to={`/generate?kind=${k.id}`}
                className="card p-5 block hover:border-primary/60 hover:shadow-glow transition-all group">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-grad-primary flex items-center justify-center shadow-glow">
                    <k.icon className="w-5 h-5 text-white" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted group-hover:text-primary group-hover:translate-x-1 transition" />
                </div>
                <div className="mt-4 font-semibold text-white">{k.label}</div>
                <div className="text-sm text-slate-400 mt-1">{k.desc}</div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">Recent Documents</h2>
          <Link to="/history" className="btn-ghost text-sm">View all <ArrowRight className="w-4 h-4" /></Link>
        </div>
        {recent.length === 0 ? (
          <div className="text-slate-400 text-sm text-center py-8">No documents yet. Click <b className="text-white">Quick Generate</b> to create your first one.</div>
        ) : (
          <ul className="divide-y divide-border">
            {recent.map(d => (
              <li key={d.id} className="py-3 flex items-center gap-4">
                <div className="w-9 h-9 rounded-lg bg-surface2 flex items-center justify-center text-primary font-bold text-xs uppercase">{d.kind.slice(0, 3)}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-white truncate">{d.number}</div>
                  <div className="text-xs text-muted">{d.kindLabel} · {new Date(d.createdAt).toLocaleString()}</div>
                </div>
                <div className="text-sm text-slate-400 truncate max-w-[200px]">{d.header['Buyer Name'] || '-'}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
