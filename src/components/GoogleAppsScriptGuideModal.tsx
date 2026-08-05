import React, { useState } from 'react';
import { X, FileSpreadsheet, Copy, CheckCircle2, Code2, ExternalLink, RefreshCw } from 'lucide-react';

interface GoogleAppsScriptGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  sheetsUrl: string;
}

export const GoogleAppsScriptGuideModal: React.FC<GoogleAppsScriptGuideModalProps> = ({
  isOpen,
  onClose,
  sheetsUrl
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const gasCode = `/**
 * Google Apps Script (GAS) WebApp - Kavling Kebun Maoslor
 * Menghubungkan Google Spreadsheet dengan Website & WABot Real-Time
 */

function doGet(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("DataTanah");
  if (!sheet) {
    sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  }
  
  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  var result = [];
  
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var item = {};
    for (var j = 0; j < headers.length; j++) {
      item[headers[j]] = row[j];
    }
    result.push(item);
  }
  
  return ContentService.createTextOutput(JSON.stringify({
    status: "success",
    data: result,
    timestamp: new Date().toISOString()
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var contents = JSON.parse(e.postData.contents);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("DataTanah");
    
    if (contents.action === "updateStatus") {
      var data = sheet.getDataRange().getValues();
      for (var i = 1; i < data.length; i++) {
        if (data[i][0] === contents.unitId) {
          sheet.getRange(i + 1, 6).setValue(contents.status); // Column F: Status
          break;
        }
      }
    }
    
    return ContentService.createTextOutput(JSON.stringify({ status: "success" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(gasCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl my-auto rounded-2xl bg-[#0F172A] border border-slate-800 p-5 sm:p-7 text-slate-100 shadow-xl">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-white tracking-tight">
              Integrasi Google Spreadsheet & Google Apps Script
            </h3>
            <p className="text-xs text-slate-400">
              Panduan Menghubungkan Database Stok Tanah & Spreadsheet Real-Time
            </p>
          </div>
        </div>

        {/* Step Guide */}
        <div className="space-y-4 mb-6 text-xs text-slate-300">
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <h4 className="font-bold text-emerald-400 text-sm flex items-center gap-2">
              <span>Langkah 1: Buat Google Sheet</span>
            </h4>
            <p>
              1. Buat Spreadsheet baru di Google Drive.<br />
              2. Ubah nama sheet menjadi <strong className="text-white">DataTanah</strong>.<br />
              3. Buat header pada baris pertama: <code className="bg-slate-950 border border-slate-800 px-2 py-0.5 rounded text-emerald-300 font-mono">ID | Luas | Panjang | Lebar | Harga | Status | Marketing | NomorWA</code>.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-emerald-400 text-sm flex items-center gap-2">
                <span>Langkah 2: Copy Kode Apps Script</span>
              </h4>
              <button
                onClick={handleCopyCode}
                className="px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 font-semibold hover:bg-emerald-500/20 flex items-center gap-1.5 cursor-pointer text-[11px] border border-emerald-500/20"
              >
                {copied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Tercopy!' : 'Copy Script'}</span>
              </button>
            </div>

            <pre className="p-3 rounded-lg bg-slate-950 font-mono text-[10px] text-emerald-300 overflow-x-auto max-h-48 border border-slate-800">
              {gasCode}
            </pre>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <h4 className="font-bold text-emerald-400 text-sm">
              Langkah 3: Deploy sebagai Web App
            </h4>
            <p>
              1. Di Google Sheet, klik <strong className="text-white">Extensions → Apps Script</strong>.<br />
              2. Paste kode di atas, lalu klik <strong className="text-white">Deploy → New Deployment</strong>.<br />
              3. Pilih Type: <strong className="text-white">Web App</strong>, Who has access: <strong className="text-white">Anyone</strong>.<br />
              4. Copy Web App URL dan tempelkan di Admin Control Panel website ini!
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
