// Storage abstraction: uses Electron IPC when available, localStorage in dev browser
const hasApi = typeof window !== 'undefined' && window.api;
const LS_KEY = 'exportdocs_store_v1';

const defaults = {
  history: [],
  counter: { invoice: 1000, packing: 1000, vgm: 1000, nxl: 1000, receipt: 1000 },
  settings: {
    companyName: 'Your Company Pvt. Ltd.',
    address: '123 Export Street, Mumbai, Maharashtra 400001, India',
    phone: '+91 98765 43210',
    email: 'exports@yourcompany.com',
    gstin: '27ABCDE1234F1Z5',
    iec: 'AAAAA1234A',
    pan: 'ABCDE1234F',
    bankName: 'State Bank of India',
    bankAccount: '1234567890',
    bankIFSC: 'SBIN0001234',
    swiftCode: 'SBININBB',
    logoDataUrl: '',
    exportFolder: '',
    currency: 'INR',
    invoicePrefix: 'INV',
    packingPrefix: 'PL',
    vgmPrefix: 'VGM',
    nxlPrefix: 'NXL',
    receiptPrefix: 'RCT',
  },
};

export async function loadStore() {
  if (hasApi) {
    const s = await window.api.storeGet();
    return { ...defaults, ...s, settings: { ...defaults.settings, ...(s?.settings || {}) }, counter: { ...defaults.counter, ...(s?.counter || {}) } };
  }
  try { const raw = localStorage.getItem(LS_KEY); if (raw) {
    const s = JSON.parse(raw);
    return { ...defaults, ...s, settings: { ...defaults.settings, ...(s?.settings || {}) }, counter: { ...defaults.counter, ...(s?.counter || {}) } };
  } } catch {}
  return defaults;
}
export async function saveStore(data) {
  if (hasApi) return window.api.storeSet(data);
  localStorage.setItem(LS_KEY, JSON.stringify(data));
}

export function nextDocNumber(store, type) {
  const prefMap = { invoice: 'invoicePrefix', packing: 'packingPrefix', vgm: 'vgmPrefix', nxl: 'nxlPrefix', receipt: 'receiptPrefix' };
  const prefix = store.settings[prefMap[type]] || type.toUpperCase();
  const n = (store.counter?.[type] || 1000) + 1;
  const year = new Date().getFullYear();
  return { number: `${prefix}-${year}-${String(n).padStart(5, '0')}`, raw: n };
}

export async function downloadBinary(name, base64, filters) {
  if (hasApi) {
    return window.api.saveBinary({ defaultName: name, data: base64, filters });
  }
  // browser fallback
  const a = document.createElement('a');
  a.href = `data:application/octet-stream;base64,${base64}`;
  a.download = name;
  a.click();
  return name;
}
