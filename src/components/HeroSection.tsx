import React from 'react';
import { TrendingUp, ShieldCheck, Calculator, PhoneCall, Sparkles, CheckCircle2, ArrowRight, Play, MessageSquareText } from 'lucide-react';
import { MARKETING_INFO } from '../data/initialKavlingData';

interface HeroSectionProps {
  stats: {
    total: number;
    tersedia: number;
    booking: number;
    terjual: number;
  };
  onOpenSimulasi: () => void;
  onOpenWABot: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  stats,
  onOpenSimulasi,
  onOpenWABot
}) => {
  return (
    <section id="home" className="pt-28 md:pt-36 pb-16 md:pb-24 relative overflow-hidden bg-gradient-to-b from-[#0B0F19] via-[#0F172A] to-[#0B0F19] text-slate-100">
      {/* Background Accent Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[300px] h-[300px] bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          {/* Promo Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-6 shadow-sm">
            <TrendingUp className="w-4 h-4" />
            <span>Investasi Properti Kebun Hidroponik Cilacap 2026</span>
          </div>

          {/* Headline */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight tracking-tight mb-6">
            Miliki Kavling Kebun Impian <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-300">
              Dengan Cicilan Ringan 1 - 3 Tahun
            </span>
          </h1>

          {/* Description */}
          <p className="text-slate-300 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed mb-8">
            Solusi memiliki aset tanah produktif tanpa beban. Cukup <strong className="text-emerald-400 font-semibold">DP 20%</strong>, cicilan langsung ke developer tanpa BI Checking, lengkap dengan <strong className="text-emerald-400 font-semibold">Sistem Notifikasi WhatsApp Otomatis</strong> untuk memantau status pembayaran & kavling Anda secara real-time.
          </p>

          {/* CTA Button Group */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-12">
            <a
              href="#denah"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all duration-200 shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Lihat Denah 3D Interaktif</span>
            </a>

            <button
              onClick={onOpenSimulasi}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <Calculator className="w-4 h-4 text-emerald-400" />
              <span>Simulasi Cicilan (DP 20%)</span>
            </button>

            <button
              onClick={onOpenWABot}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageSquareText className="w-4 h-4" />
              <span>Tanya WABot Sari</span>
            </button>
          </div>

          {/* Real-time Stock Metrics Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 max-w-4xl mx-auto p-4 md:p-5 rounded-2xl bg-[#0F172A] border border-slate-800 shadow-sm mb-12">
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800/80">
              <span className="text-[11px] uppercase font-semibold text-slate-400 block mb-1">Total Kavling</span>
              <span className="text-2xl md:text-3xl font-extrabold text-white">{stats.total} Unit</span>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <span className="text-[11px] uppercase font-semibold text-emerald-400 block mb-1">Tersedia</span>
              <span className="text-2xl md:text-3xl font-extrabold text-emerald-400">{stats.tersedia} Unit</span>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <span className="text-[11px] uppercase font-semibold text-amber-400 block mb-1">Booking</span>
              <span className="text-2xl md:text-3xl font-extrabold text-amber-400">{stats.booking} Unit</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
              <span className="text-[11px] uppercase font-semibold text-slate-400 block mb-1">Terjual</span>
              <span className="text-2xl md:text-3xl font-extrabold text-slate-300">{stats.terjual} Unit</span>
            </div>
          </div>

          {/* Key Value Proposition Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 text-left">
            <div className="p-6 rounded-xl bg-[#0F172A] border border-slate-800 hover:border-slate-700 transition-all shadow-sm">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-400 font-bold flex items-center justify-center mb-3.5 border border-emerald-500/20">
                1
              </div>
              <h3 className="text-white font-bold text-base mb-2">Cicilan Fleksibel 1-3 Tahun</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Skema tenor 12, 24, hingga 36 bulan dengan angsuran ringan langsung ke developer tanpa melalui prosedur bank yang berbelit.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-[#0F172A] border border-slate-800 hover:border-slate-700 transition-all shadow-sm">
              <div className="w-9 h-9 rounded-lg bg-indigo-500/10 text-indigo-400 font-bold flex items-center justify-center mb-3.5 border border-indigo-500/20">
                2
              </div>
              <h3 className="text-white font-bold text-base mb-2">Notifikasi WA & Webhook</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Setiap pembayaran DP, booking fee, atau perubahan status transaksi pelanggan langsung dikirimi tanda bukti & notifikasi WhatsApp otomatis.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-[#0F172A] border border-slate-800 hover:border-slate-700 transition-all shadow-sm">
              <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-400 font-bold flex items-center justify-center mb-3.5 border border-amber-500/20">
                3
              </div>
              <h3 className="text-white font-bold text-base mb-2">Integrasi Google Sheets</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Manajemen data unit kavling dan laporan penjualan terhubung secara otomatis dengan Spreadsheet untuk efisiensi admin.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
