import React, { useState } from 'react';
import { KavlingUnit } from '../types/kavling';
import { Search, Download, Calculator, Clock, CheckCircle2, XCircle, ArrowUpDown } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface TableKavlingProps {
  units: KavlingUnit[];
  onOpenSimulasi: (unit: KavlingUnit) => void;
  onOpenWaitingList: (unit: KavlingUnit) => void;
}

export const TableKavling: React.FC<TableKavlingProps> = ({
  units,
  onOpenSimulasi,
  onOpenWaitingList
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Tersedia' | 'Booking' | 'Terjual'>('ALL');

  const filteredUnits = units.filter(unit => {
    const matchesSearch = unit.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      unit.harga.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || unit.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    doc.setFontSize(16);
    doc.setTextColor(30, 41, 59);
    doc.text("DAFTAR HARGA & STOK REAL-TIME KAVLING KEBUN MAOSLOR", 14, 18);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Tanggal Cetak: ${dateStr} | Lokasi: Maoslor, Maos, Cilacap`, 14, 25);
    doc.text(`Kontak Marketing Resmi: 0877-8852-6410 (Ribut Nurdiansyah)`, 14, 30);

    const tableData = filteredUnits.map(u => [
      `UNIT ${u.id}`,
      `${u.luas} m²`,
      u.panjang !== "Khusus" ? `${u.lebar}m x ${u.panjang}m` : "Sesuai Siteplan",
      u.harga,
      u.status
    ]);

    autoTable(doc, {
      startY: 36,
      head: [['ID Unit', 'Luas Tanah', 'Dimensi', 'Harga Jual', 'Status']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [16, 185, 129], textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 9, cellPadding: 2.5 }
    });

    const finalY = (doc as any).lastAutoTable.finalY || 100;
    doc.setFontSize(8);
    doc.text("* Catatan: Harga sudah termasuk biaya pemecahan & sertifikat. DP 20%, angsuran 1-3 tahun.", 14, finalY + 10);

    doc.save(`Brosur_Daftar_Harga_Kavling_Maoslor_${now.toISOString().slice(0,10)}.pdf`);
  };

  return (
    <section id="harga" className="py-12 md:py-20 bg-[#0B0F19] text-slate-100">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white mb-2 tracking-tight">
            Daftar Harga & Stok Real-Time
          </h2>
          <p className="text-slate-400 text-sm md:text-base max-w-2xl mx-auto">
            Semua data unit terhubung secara real-time. Pilih unit impian Anda untuk melihat simulasi cicilan atau mendaftar ke waiting list.
          </p>
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 p-4 rounded-xl bg-[#0F172A] border border-slate-800 shadow-sm">
          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari ID unit (misal: G1, A1)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* Status Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {(['ALL', 'Tersedia', 'Booking', 'Terjual'] as const).map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  statusFilter === status
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
                }`}
              >
                {status === 'ALL' ? 'Semua Status' : status}
              </button>
            ))}
          </div>

          {/* Download PDF Brochure Button */}
          <button
            onClick={handleDownloadPDF}
            className="w-full sm:w-auto px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Download Brosur PDF</span>
          </button>
        </div>

        {/* Data Table Container */}
        <div className="rounded-xl border border-slate-800 overflow-hidden bg-[#0F172A] shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm text-slate-300">
              <thead className="bg-slate-900/80 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="p-4">Unit</th>
                  <th className="p-4">Luas (m²)</th>
                  <th className="p-4">Dimensi (m)</th>
                  <th className="p-4">Harga Jual</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center">Aksi Simulasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredUnits.length > 0 ? (
                  filteredUnits.map((unit) => (
                    <tr key={unit.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-4 font-bold text-white text-sm">UNIT {unit.id}</td>
                      <td className="p-4 text-slate-300">{unit.luas} m²</td>
                      <td className="p-4 text-slate-400">
                        {unit.panjang !== "Khusus" ? `${unit.lebar}m x ${unit.panjang}m` : 'Khusus'}
                      </td>
                      <td className="p-4 font-extrabold text-emerald-400">{unit.harga}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                          unit.status === 'Tersedia' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          unit.status === 'Booking' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                          'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            unit.status === 'Tersedia' ? 'bg-emerald-400 animate-pulse' :
                            unit.status === 'Booking' ? 'bg-amber-400' : 'bg-slate-500'
                          }`} />
                          {unit.status}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        {unit.status === 'Tersedia' ? (
                          <button
                            onClick={() => onOpenSimulasi(unit)}
                            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors shadow-sm flex items-center gap-1.5 mx-auto cursor-pointer"
                          >
                            <Calculator className="w-3.5 h-3.5" />
                            <span>Simulasi DP</span>
                          </button>
                        ) : unit.status === 'Booking' ? (
                          <button
                            onClick={() => onOpenWaitingList(unit)}
                            className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 font-semibold text-xs transition-colors flex items-center gap-1.5 mx-auto cursor-pointer"
                          >
                            <Clock className="w-3.5 h-3.5" />
                            <span>Waiting List</span>
                          </button>
                        ) : (
                          <span className="text-slate-500 font-semibold italic text-xs">
                            Terjual
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">
                      Tidak ada unit kavling yang sesuai pencarian "{searchTerm}".
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
