import React, { useEffect, useState } from 'react';
import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, Upload, History, Settings as SettingsIcon, FileText, Package } from 'lucide-react';
import Dashboard from './pages/Dashboard.jsx';
import Generator from './pages/Generator.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import Templates from './pages/Templates.jsx';
import { loadStore } from './lib/store.js';
import { StoreContext } from './lib/context.js';

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/generate', icon: Upload, label: 'Generate' },
  { to: '/templates', icon: FileText, label: 'Templates' },
  { to: '/history', icon: History, label: 'History' },
  { to: '/settings', icon: SettingsIcon, label: 'Settings' },
];

export default function App() {
  const [store, setStore] = useState(null);
  const loc = useLocation();
  useEffect(() => { loadStore().then(setStore); }, []);
  if (!store) return <div className="h-screen flex items-center justify-center text-slate-300">Loading…</div>;

  return (
    <StoreContext.Provider value={{ store, setStore }}>
      <div className="h-screen flex bg-grad-dark">
        <aside className="w-60 shrink-0 bg-surface/60 glass border-r border-border flex flex-col">
          <div className="p-5 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-grad-primary flex items-center justify-center shadow-glow">
              <Package className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-white leading-tight">ExportDocs</div>
              <div className="text-[10px] text-muted uppercase tracking-widest">Pro · Offline</div>
            </div>
          </div>
          <nav className="flex-1 px-3 space-y-1">
            {NAV.map(n => (
              <NavLink key={n.to} to={n.to} end={n.end}
                className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${isActive ? 'bg-grad-primary text-white shadow-glow' : 'text-slate-400 hover:text-white hover:bg-surface2'}`}>
                <n.icon className="w-4 h-4" />{n.label}
              </NavLink>
            ))}
          </nav>
          <div className="p-4 text-[10px] text-muted">v1.0.0 • {store.history.length} docs</div>
        </aside>
        <main className="flex-1 overflow-y-auto scrollbar">
          <AnimatePresence mode="wait">
            <motion.div key={loc.pathname}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="p-8 max-w-[1400px] mx-auto">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/generate" element={<Generator />} />
                <Route path="/templates" element={<Templates />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </StoreContext.Provider>
  );
}
