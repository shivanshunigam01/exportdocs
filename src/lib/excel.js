import ExcelJS from 'exceljs';

export const REQUIRED_COLUMNS = [
  'Description', 'HSN Code', 'Quantity', 'Unit', 'Net Weight (kg)', 'Gross Weight (kg)', 'Rate', 'Amount'
];

export const HEADER_COLUMNS = [
  'Invoice No', 'Date', 'Buyer Name', 'Buyer Address', 'Buyer Country', 'Buyer GSTIN',
  'Consignee Name', 'Consignee Address',
  'PO Number', 'Port of Loading', 'Port of Discharge', 'Final Destination',
  'Vessel/Flight', 'Container No', 'Seal No', 'Country of Origin', 'Country of Final Destination',
  'Terms of Delivery', 'Payment Terms', 'Currency'
];

export async function readExcelFile(arrayBuffer) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(arrayBuffer);
  const headerSheet = wb.getWorksheet('Header') || wb.worksheets[0];
  const itemsSheet = wb.getWorksheet('Items') || wb.worksheets[1] || wb.worksheets[0];

  // Header: read 2 columns "Field, Value"
  const header = {};
  headerSheet.eachRow((row) => {
    const k = row.getCell(1).value;
    const v = row.getCell(2).value;
    if (k && typeof k === 'string') header[k.trim()] = v == null ? '' : (typeof v === 'object' && v.text ? v.text : v);
  });

  // Items: first row = headers
  const items = [];
  let headers = [];
  itemsSheet.eachRow((row, idx) => {
    if (idx === 1) {
      row.eachCell((cell) => headers.push(String(cell.value || '').trim()));
    } else {
      const obj = {};
      headers.forEach((h, i) => { const c = row.getCell(i + 1).value; obj[h] = c && typeof c === 'object' && c.text ? c.text : c; });
      if (Object.values(obj).some(v => v !== null && v !== undefined && v !== '')) items.push(obj);
    }
  });

  // Validate
  const missing = REQUIRED_COLUMNS.filter(c => !headers.includes(c));
  return { header, items, headers, missing };
}

export async function buildSampleTemplate() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'ExportDocs Pro';
  const h = wb.addWorksheet('Header');
  h.columns = [{ header: 'Field', key: 'k', width: 30 }, { header: 'Value', key: 'v', width: 50 }];
  HEADER_COLUMNS.forEach(c => h.addRow({ k: c, v: '' }));
  // sample values
  const sample = {
    'Invoice No': '', 'Date': new Date().toISOString().slice(0, 10),
    'Buyer Name': 'ABC Imports LLC', 'Buyer Address': '500 Market St, New York, NY 10001',
    'Buyer Country': 'USA', 'Buyer GSTIN': '', 'Consignee Name': 'ABC Imports LLC',
    'Consignee Address': 'Same as Buyer', 'PO Number': 'PO-2025-0042',
    'Port of Loading': 'Nhava Sheva, India', 'Port of Discharge': 'New York, USA',
    'Final Destination': 'New York, USA', 'Vessel/Flight': 'MSC ARIES V.123',
    'Container No': 'MSCU1234567', 'Seal No': 'SL998877',
    'Country of Origin': 'India', 'Country of Final Destination': 'USA',
    'Terms of Delivery': 'FOB Nhava Sheva', 'Payment Terms': '100% T/T in advance',
    'Currency': 'USD',
  };
  h.eachRow((row, idx) => {
    if (idx === 1) return;
    const k = row.getCell(1).value;
    if (sample[k] !== undefined) row.getCell(2).value = sample[k];
  });
  h.getRow(1).font = { bold: true };

  const it = wb.addWorksheet('Items');
  it.columns = REQUIRED_COLUMNS.map(c => ({ header: c, key: c, width: 22 }));
  it.addRow({ 'Description': 'Cotton T-Shirts (Men, M)', 'HSN Code': '610910', 'Quantity': 500, 'Unit': 'PCS', 'Net Weight (kg)': 75, 'Gross Weight (kg)': 82, 'Rate': 4.5, 'Amount': 2250 });
  it.addRow({ 'Description': 'Cotton T-Shirts (Men, L)', 'HSN Code': '610910', 'Quantity': 300, 'Unit': 'PCS', 'Net Weight (kg)': 50, 'Gross Weight (kg)': 55, 'Rate': 4.8, 'Amount': 1440 });
  it.addRow({ 'Description': 'Denim Jeans (Mixed sizes)', 'HSN Code': '620342', 'Quantity': 200, 'Unit': 'PCS', 'Net Weight (kg)': 110, 'Gross Weight (kg)': 120, 'Rate': 12.0, 'Amount': 2400 });
  it.getRow(1).font = { bold: true };

  const buf = await wb.xlsx.writeBuffer();
  return arrayBufferToBase64(buf);
}

export async function buildExcelExport(doc) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(doc.kind);
  ws.mergeCells('A1:H1');
  ws.getCell('A1').value = `${doc.kindLabel} - ${doc.number}`;
  ws.getCell('A1').font = { size: 16, bold: true };
  ws.getCell('A1').alignment = { horizontal: 'center' };

  ws.addRow([]);
  ws.addRow(['Date', doc.header.Date, '', '', 'Buyer', doc.header['Buyer Name']]);
  ws.addRow(['PO No', doc.header['PO Number'], '', '', 'Country', doc.header['Buyer Country']]);
  ws.addRow(['POL', doc.header['Port of Loading'], '', '', 'POD', doc.header['Port of Discharge']]);
  ws.addRow([]);
  const headerRow = ws.addRow(REQUIRED_COLUMNS);
  headerRow.font = { bold: true };
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0E7FF' } };
  doc.items.forEach(it => ws.addRow(REQUIRED_COLUMNS.map(c => it[c])));

  const totals = doc.totals;
  ws.addRow([]);
  ws.addRow(['', '', 'Totals:', totals.qty, totals.netWeight, totals.grossWeight, '', totals.amount]).font = { bold: true };
  ws.columns.forEach(c => { c.width = 18; });
  const buf = await wb.xlsx.writeBuffer();
  return arrayBufferToBase64(buf);
}

export function calcTotals(items) {
  const num = (v) => Number(v) || 0;
  return items.reduce((acc, it) => {
    acc.qty += num(it['Quantity']);
    acc.netWeight += num(it['Net Weight (kg)']);
    acc.grossWeight += num(it['Gross Weight (kg)']);
    acc.amount += num(it['Amount']);
    return acc;
  }, { qty: 0, netWeight: 0, grossWeight: 0, amount: 0 });
}

function arrayBufferToBase64(buf) {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.byteLength; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}
