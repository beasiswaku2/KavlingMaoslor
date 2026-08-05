import React, { useState } from 'react';
import { KavlingUnit } from '../types/kavling';
import { X, Download, MessageCircle, CreditCard, CheckCircle2, ShieldAlert, Sparkles, Calculator } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import confetti from 'canvas-confetti';

interface SimulasiModalProps {
  unit: KavlingUnit | null;
  onClose: () => void;
  onProceedToPayment: (unit: KavlingUnit, tenorMonths: 12 | 24 | 36) => void;
}

export const SimulasiModal: React.FC<SimulasiModalProps> = ({
  unit,
  onClose,
  onProceedToPayment
}) => {
  const [selectedTenor, setSelectedTenor] = useState<12 | 24 | 36>(36);

  if (!unit) return null;

  const price = unit.hargaNumber;
  const adminBookingFee = 1500000; // Biaya Administrasi & Booking Fee Rp 1.500.000 (diluar harga jual)
  const dpAmount = Math.round(price * 0.20); // DP 20% dari Harga Jual
  const totalInitialPayment = dpAmount + adminBookingFee; // Total Bayar Pertama
  const principal = price - dpAmount; // Sisa Pokok Angsuran (80% Harga Jual)

  // Calculation for 12, 24, 36 months with 12% flat annual interest rate
  const calcTenor = (months: number) => {
    const years = months / 12;
    const totalInterest = Math.round(principal * 0.12 * years);
    const totalLoan = principal + totalInterest;
    const monthly = Math.round(totalLoan / months);
    return { months, years, totalInterest, totalLoan, monthly };
  };

  const t12 = calcTenor(12);
  const t24 = calcTenor(24);
  const t36 = calcTenor(36);

  const activeCalc = selectedTenor === 12 ? t12 : selectedTenor === 24 ? t24 : t36;

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    doc.setFontSize(16);
    doc.setTextColor(16, 185, 129);
    doc.text("ESTIMASI SIMULASI CICILAN KAVLING KEBUN MAOSLOR", 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Detail Unit: UNIT ${unit.id} (${unit.luas} m²)`, 14, 28);
    doc.text(`Harga Jual: ${unit.harga}`, 14, 34);
    doc.text(`Tanggal Simulasi: ${dateStr}`, 14, 40);

    const tableData = [
      ["Harga Kavling", unit.harga, unit.harga, unit.harga],
      ["Biaya Admin / Booking (Diluar Harga)", "Rp 1.500.000", "Rp 1.500.000", "Rp 1.500.000"],
      ["DP 20% (Dari Harga Kavling)", `Rp ${dpAmount.toLocaleString('id-ID')}`, `Rp ${dpAmount.toLocaleString('id-ID')}`, `Rp ${dpAmount.toLocaleString('id-ID')}`],
      ["Total Pembayaran Awal (DP + Admin)", `Rp ${totalInitialPayment.toLocaleString('id-ID')}`, `Rp ${totalInitialPayment.toLocaleString('id-ID')}`, `Rp ${totalInitialPayment.toLocaleString('id-ID')}`],
      ["Sisa Pokok Angsuran", `Rp ${principal.toLocaleString('id-ID')}`, `Rp ${principal.toLocaleString('id-ID')}`, `Rp ${principal.toLocaleString('id-ID')}`],
      ["Tenor", "12 Bulan (1 Thn)", "24 Bulan (2 Thn)", "36 Bulan (3 Thn)"],
      ["Angsuran Bulanan (Flat 12%/Thn)", `Rp ${t12.monthly.toLocaleString('id-ID')}/bln`, `Rp ${t24.monthly.toLocaleString('id-ID')}/bln`, `Rp ${t36.monthly.toLocaleString('id-ID')}/bln`]
    ];

    autoTable(doc, {
      startY: 46,
      head: [["Komponen", "Tenor 1 Tahun", "Tenor 2 Tahun", "Tenor 3 Tahun"]],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [16, 185, 129], textColor: 255, fontStyle: 'bold' }
    });

    const finalY = (doc as any).lastAutoTable.finalY || 100;
    doc.setFontSize(9);
    doc.setTextColor(100);
    doc.text("* Catatan: Simulasi cicilan langsung ke developer. Sifatnya fleksibel dan tanpa BI Checking.", 14, finalY + 10);
    doc.text("Informasi Pemasaran WA: 0877-8852-6410 (Ribut Nurdiansyah)", 14, finalY + 16);

    doc.save(`Simulasi_Cicilan_Unit_${unit.id}_Maoslor.pdf`);
  };

  const handleBookingClick = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
    onProceedToPayment(unit, selectedTenor);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl my-auto rounded-2xl bg-[#0F172A] border border-slate-800 p-5 sm:p-7 text-slate-100 shadow-xl">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Simulasi Cicilan UNIT {unit.id}
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">
              Luas Tanah: <span className="text-emerald-400 font-semibold">{unit.luas} m²</span> • Harga Jual: <span className="text-emerald-400 font-semibold">{unit.harga}</span>
            </p>
          </div>
        </div>

        {/* Summary Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-0.5">Harga Kavling</span>
            <span className="text-sm sm:text-base font-extrabold text-white block">
              {unit.harga}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <span className="text-[10px] uppercase font-semibold text-amber-400 block mb-0.5">Biaya Admin/Booking</span>
            <span className="text-sm sm:text-base font-extrabold text-amber-400 block">
              Rp {adminBookingFee.toLocaleString('id-ID')}
            </span>
            <span className="text-[9px] text-amber-300/80 block mt-0.5">*Diluar harga jual</span>
          </div>

          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <span className="text-[10px] uppercase font-semibold text-emerald-400 block mb-0.5">DP 20% (Harga Jual)</span>
            <span className="text-sm sm:text-base font-extrabold text-emerald-400 block">
              Rp {dpAmount.toLocaleString('id-ID')}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
            <span className="text-[10px] uppercase font-semibold text-indigo-400 block mb-0.5">Sisa Pokok Angsuran</span>
            <span className="text-sm sm:text-base font-extrabold text-indigo-300 block">
              Rp {principal.toLocaleString('id-ID')}
            </span>
          </div>
        </div>

        {/* Total Initial Payment Banner */}
        <div className="p-3.5 rounded-xl bg-slate-900 border border-emerald-500/30 flex items-center justify-between mb-6">
          <div>
            <span className="text-xs font-semibold text-slate-200 block">Total Pembayaran Pertama (DP 20% + Admin)</span>
            <span className="text-[11px] text-slate-400">Rp {dpAmount.toLocaleString('id-ID')} + Rp {adminBookingFee.toLocaleString('id-ID')}</span>
          </div>
          <div className="text-right">
            <span className="text-lg sm:text-xl font-extrabold text-emerald-400">
              Rp {totalInitialPayment.toLocaleString('id-ID')}
            </span>
          </div>
        </div>

        {/* Tenor Selection Tabs */}
        <div className="mb-6">
          <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-2">
            Pilih Jangka Waktu Angsuran (Tenor):
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[12, 24, 36].map((m) => (
              <button
                key={m}
                onClick={() => setSelectedTenor(m as 12 | 24 | 36)}
                className={`py-2.5 px-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer border ${
                  selectedTenor === m
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {m / 12} Tahun ({m} Bln)
              </button>
            ))}
          </div>
        </div>

        {/* Selected Tenor Highlights Box */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
              Estimasi Angsuran Bulanan ({selectedTenor / 12} Tahun)
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20">
              Flat 12%/Tahun
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 mb-1">
            Rp {activeCalc.monthly.toLocaleString('id-ID')} <span className="text-xs text-slate-400 font-normal">/ bulan</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            * Angsuran dibayar tiap bulan ke rekening developer. Tanpa biaya admin tambahan. Dikelola langsung dengan WhatsApp status tracker.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={handleBookingClick}
            className="w-full sm:flex-1 py-3 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <CreditCard className="w-4 h-4" />
            <span>Lanjut Pembayaran Otomatis & Lock Unit</span>
          </button>

          <button
            onClick={handleDownloadPDF}
            className="w-full sm:w-auto py-3 px-5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs sm:text-sm border border-slate-700 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
};
