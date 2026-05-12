# ExportDocs Pro

Offline Windows desktop app for export documentation (Invoice, Packing List, VGM, NXL, Receipt). Built with **Electron + React + Vite + Tailwind**, with **ExcelJS** for Excel I/O and **jsPDF** for PDF generation. Fully offline — no internet, accounts, or APIs required after install.

## Features

- 📥 Upload Excel (.xlsx) → auto-validate columns → live preview
- 🧾 Five document types: **Invoice, Packing List, VGM, NXL, Receipt**
- 🖼 Custom company logo, address, GSTIN, IEC, PAN, bank details
- 🔢 Auto-incrementing document numbers per type with custom prefixes
- 📄 One-click **PDF** and **Excel** export
- 🗂 Local document **history** with search & filter
- 📁 Optional **export folder** — files saved automatically without prompting
- 📑 Sample Excel template download
- 👀 Live template preview for each document type
- ✨ Polished dark UI with Framer Motion animations
- 💾 100% local storage in your Windows user data folder

## Installation (Windows)

### Prerequisites
- Node.js 18+ (https://nodejs.org)

### 1. Install dependencies
```bash
npm install
```

### 2. Run in development
```bash
npm run dev
```
This starts Vite + Electron together. Hot reload is enabled.

### 3. Build the Windows installer (.exe)
```bash
npm run dist
```
Output: `release/ExportDocs Pro Setup <version>.exe` (NSIS installer with Start Menu + Desktop shortcuts).

For a portable single-file build:
```bash
npm run dist:portable
```

The installer:
- Creates a Start Menu and Desktop shortcut
- Lets the user choose the install directory
- Works on Windows 10 and 11 (x64)

## Usage

1. Launch **ExportDocs Pro**.
2. Open **Settings** → fill in your company info, upload your logo, set the export folder.
3. Open **Templates** → click **Download Sample Excel**. Fill it with your shipment data.
4. Open **Generate** → pick a document type (Invoice / Packing List / VGM / NXL / Receipt) → drop the Excel file.
5. Review the live preview → click **Download PDF** or **Download Excel**.
6. Find all past documents under **History** with search & filter.

## Excel format

The sample template has **two sheets**:

**Sheet `Header`** — two columns: `Field`, `Value`. Recognized fields:
```
Invoice No, Date, Buyer Name, Buyer Address, Buyer Country, Buyer GSTIN,
Consignee Name, Consignee Address, PO Number, Port of Loading,
Port of Discharge, Final Destination, Vessel/Flight, Container No,
Seal No, Country of Origin, Country of Final Destination,
Terms of Delivery, Payment Terms, Currency
```

**Sheet `Items`** — first row is the header, required columns:
```
Description | HSN Code | Quantity | Unit | Net Weight (kg) | Gross Weight (kg) | Rate | Amount
```

If any required column is missing, a friendly error is shown before generation.

## Where is my data stored?

All settings and history are stored locally in:
```
%APPDATA%\ExportDocs Pro\data\
  ├─ store.json          (settings + history index)
  └─ documents\<id>\     (saved PDF/XLSX copies)
```
Nothing leaves your machine.

## Testing checklist (for client UAT)

- [ ] Open the app — Dashboard loads with empty stats
- [ ] Settings → fill company info, upload logo, click **Save Settings**
- [ ] Templates → **Download Sample Excel** → open in Excel, verify two sheets
- [ ] Generate → pick **Commercial Invoice** → drop the sample → preview shows logo + data
- [ ] Click **Download PDF** → file appears in chosen export folder
- [ ] Click **Download Excel** → file appears in chosen export folder
- [ ] History → new entry visible → search/filter works → delete works
- [ ] Generate → upload an Excel missing a required column → friendly error shown
- [ ] Generate each of the other 4 types → confirm specific layout (VGM/NXL declaration text, Packing List uses weights, etc.)
- [ ] Resize the window down to ~1100×700 → layout stays usable

## Tech stack

- Electron 33 (Chromium + Node)
- React 18 + Vite 5
- Tailwind CSS 3
- Framer Motion (animations)
- ExcelJS (.xlsx read/write)
- jsPDF + jspdf-autotable (PDF generation)
- Lucide icons
- electron-builder (Windows NSIS installer)

## License

MIT — use freely for client work.
