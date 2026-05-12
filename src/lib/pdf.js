import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const KIND_LABEL = {
  invoice: 'COMMERCIAL INVOICE',
  packing: 'PACKING LIST',
  vgm: 'VGM (VERIFIED GROSS MASS) DECLARATION',
  nxl: 'NXL (NON-DG / NON-HAZARDOUS) DECLARATION',
  receipt: 'RECEIPT / VOUCHER',
};

export async function generatePDF(doc, settings) {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = pdf.internal.pageSize.getWidth();
  const H = pdf.internal.pageSize.getHeight();
  let y = 12;

  // Header band
  pdf.setFillColor(99, 102, 241);
  pdf.rect(0, 0, W, 4, 'F');

  // Logo
  if (settings.logoDataUrl) {
    try { pdf.addImage(settings.logoDataUrl, 'PNG', 12, 10, 26, 26); } catch {}
  } else {
    pdf.setDrawColor(200); pdf.roundedRect(12, 10, 26, 26, 2, 2);
    pdf.setFontSize(8); pdf.setTextColor(150); pdf.text('LOGO', 22, 24);
  }

  // Company block
  pdf.setTextColor(20, 25, 50);
  pdf.setFont('helvetica', 'bold'); pdf.setFontSize(15);
  pdf.text(settings.companyName || 'Company', 42, 16);
  pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9); pdf.setTextColor(80);
  pdf.text(splitText(pdf, settings.address || '', 110), 42, 21);
  pdf.text(`Phone: ${settings.phone || '-'}  |  Email: ${settings.email || '-'}`, 42, 30);
  pdf.text(`GSTIN: ${settings.gstin || '-'}   IEC: ${settings.iec || '-'}   PAN: ${settings.pan || '-'}`, 42, 34);

  // Title
  y = 44;
  pdf.setFillColor(241, 245, 255);
  pdf.rect(10, y, W - 20, 9, 'F');
  pdf.setFont('helvetica', 'bold'); pdf.setFontSize(12); pdf.setTextColor(60, 70, 130);
  pdf.text(KIND_LABEL[doc.kind] || doc.kind.toUpperCase(), W / 2, y + 6, { align: 'center' });
  y += 14;

  // Doc meta box
  pdf.setDrawColor(220);
  pdf.setLineWidth(0.2);
  pdf.rect(10, y, W - 20, 22);
  pdf.setFontSize(9); pdf.setTextColor(60);
  const left = [
    [`${labelOf(doc.kind)} No`, doc.number],
    ['Date', String(doc.header['Date'] || '')],
    ['PO Number', String(doc.header['PO Number'] || '-')],
    ['Currency', String(doc.header['Currency'] || settings.currency || 'INR')],
  ];
  const right = [
    ['Vessel/Flight', String(doc.header['Vessel/Flight'] || '-')],
    ['Container No', String(doc.header['Container No'] || '-')],
    ['Seal No', String(doc.header['Seal No'] || '-')],
    ['Country of Origin', String(doc.header['Country of Origin'] || '-')],
  ];
  drawKVCols(pdf, left, 12, y + 4);
  drawKVCols(pdf, right, W / 2 + 4, y + 4);
  y += 26;

  // Buyer / Consignee
  const colW = (W - 24) / 2;
  pdf.setFillColor(248, 250, 255);
  pdf.rect(10, y, colW, 28, 'F');
  pdf.rect(14 + colW, y, colW, 28, 'F');
  pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.setTextColor(70, 80, 140);
  pdf.text('BUYER', 13, y + 5);
  pdf.text('CONSIGNEE', 17 + colW, y + 5);
  pdf.setFont('helvetica', 'normal'); pdf.setTextColor(40);
  pdf.text(splitText(pdf, [doc.header['Buyer Name'], doc.header['Buyer Address'], doc.header['Buyer Country'], doc.header['Buyer GSTIN'] && `GSTIN: ${doc.header['Buyer GSTIN']}`].filter(Boolean).join('\n'), colW - 6), 13, y + 10);
  pdf.text(splitText(pdf, [doc.header['Consignee Name'], doc.header['Consignee Address']].filter(Boolean).join('\n'), colW - 6), 17 + colW, y + 10);
  y += 32;

  // Shipping band
  pdf.setFontSize(8); pdf.setTextColor(80);
  pdf.text(`POL: ${doc.header['Port of Loading'] || '-'}    POD: ${doc.header['Port of Discharge'] || '-'}    Final Destination: ${doc.header['Final Destination'] || '-'}`, 12, y);
  y += 4;
  pdf.text(`Terms: ${doc.header['Terms of Delivery'] || '-'}    Payment: ${doc.header['Payment Terms'] || '-'}`, 12, y);
  y += 4;

  // Items table - choose columns by kind
  const cur = doc.header['Currency'] || settings.currency || 'INR';
  let head, body;
  if (doc.kind === 'packing' || doc.kind === 'vgm' || doc.kind === 'nxl') {
    head = [['#', 'Description', 'HSN', 'Qty', 'Unit', 'Net Wt (kg)', 'Gross Wt (kg)']];
    body = doc.items.map((it, i) => [i + 1, it['Description'], it['HSN Code'], it['Quantity'], it['Unit'], it['Net Weight (kg)'], it['Gross Weight (kg)']]);
  } else {
    head = [['#', 'Description', 'HSN', 'Qty', 'Unit', `Rate (${cur})`, `Amount (${cur})`]];
    body = doc.items.map((it, i) => [i + 1, it['Description'], it['HSN Code'], it['Quantity'], it['Unit'], fmt(it['Rate']), fmt(it['Amount'])]);
  }

  autoTable(pdf, {
    startY: y + 2,
    head, body,
    styles: { fontSize: 8.5, cellPadding: 2 },
    headStyles: { fillColor: [99, 102, 241], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 255] },
    margin: { left: 10, right: 10 },
    didDrawPage: (data) => { y = data.cursor.y; },
  });
  y = pdf.lastAutoTable.finalY + 4;

  // Totals
  const t = doc.totals;
  pdf.setDrawColor(99, 102, 241);
  pdf.setFillColor(241, 245, 255);
  pdf.rect(W - 90, y, 80, 22, 'FD');
  pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9); pdf.setTextColor(60);
  pdf.text(`Total Qty:`, W - 86, y + 6); pdf.text(String(t.qty), W - 14, y + 6, { align: 'right' });
  pdf.text(`Net Weight:`, W - 86, y + 11); pdf.text(`${fmt(t.netWeight)} kg`, W - 14, y + 11, { align: 'right' });
  pdf.text(`Gross Weight:`, W - 86, y + 16); pdf.text(`${fmt(t.grossWeight)} kg`, W - 14, y + 16, { align: 'right' });
  if (doc.kind === 'invoice' || doc.kind === 'receipt') {
    pdf.setFont('helvetica', 'bold');
    pdf.text(`Total Amount:`, W - 86, y + 21); pdf.text(`${cur} ${fmt(t.amount)}`, W - 14, y + 21, { align: 'right' });
  }
  y += 28;

  // Specific declarations
  if (doc.kind === 'vgm') {
    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10);
    pdf.text('VGM Declaration', 12, y); y += 5;
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9);
    pdf.text(splitText(pdf, `I/We hereby declare that the Verified Gross Mass (VGM) of the container ${doc.header['Container No'] || '-'} sealed with seal no ${doc.header['Seal No'] || '-'} is ${fmt(t.grossWeight)} kg, determined by Method 1 (weighing the packed container). This declaration complies with SOLAS Chapter VI Regulation 2.`, W - 24), 12, y);
    y += 18;
  }
  if (doc.kind === 'nxl') {
    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10);
    pdf.text('Non-Hazardous (NXL) Declaration', 12, y); y += 5;
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9);
    pdf.text(splitText(pdf, `I/We hereby declare that the cargo described in this document is non-dangerous, non-hazardous and does not contain any IMDG / IATA restricted material as per applicable international regulations.`, W - 24), 12, y);
    y += 14;
  }

  // Bank for invoice
  if (doc.kind === 'invoice' && y < H - 50) {
    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.setTextColor(60, 70, 130);
    pdf.text('BANK DETAILS', 12, y); y += 4;
    pdf.setFont('helvetica', 'normal'); pdf.setTextColor(60); pdf.setFontSize(9);
    pdf.text(`Bank: ${settings.bankName || '-'}    A/C: ${settings.bankAccount || '-'}    IFSC: ${settings.bankIFSC || '-'}    SWIFT: ${settings.swiftCode || '-'}`, 12, y);
    y += 8;
  }

  // Signature
  const sigY = H - 30;
  pdf.setDrawColor(180);
  pdf.line(W - 70, sigY, W - 12, sigY);
  pdf.setFontSize(9); pdf.setTextColor(80);
  pdf.text(`For ${settings.companyName || 'Company'}`, W - 41, sigY + 5, { align: 'center' });
  pdf.text('Authorized Signatory', W - 41, sigY + 10, { align: 'center' });

  // Footer
  pdf.setFillColor(99, 102, 241);
  pdf.rect(0, H - 4, W, 4, 'F');
  pdf.setTextColor(120); pdf.setFontSize(7);
  pdf.text(`Generated by ExportDocs Pro  •  ${new Date().toLocaleString()}`, 12, H - 8);

  const blob = pdf.output('arraybuffer');
  return arrayBufferToBase64(blob);
}

function labelOf(kind) {
  return ({ invoice: 'Invoice', packing: 'Packing List', vgm: 'VGM', nxl: 'NXL', receipt: 'Receipt' })[kind] || 'Document';
}
function fmt(n) { const x = Number(n) || 0; return x.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function splitText(pdf, text, maxW) { return pdf.splitTextToSize(String(text || ''), maxW); }
function drawKVCols(pdf, rows, x, y) {
  pdf.setFontSize(8); pdf.setTextColor(120);
  rows.forEach((r, i) => {
    pdf.setFont('helvetica', 'normal'); pdf.setTextColor(120);
    pdf.text(r[0] + ':', x, y + i * 4.5);
    pdf.setFont('helvetica', 'bold'); pdf.setTextColor(40);
    pdf.text(String(r[1] || '-'), x + 32, y + i * 4.5);
  });
}
function arrayBufferToBase64(buf) {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.byteLength; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}
