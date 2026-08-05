import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ShieldCheck } from 'lucide-react';

const FAQS = [
  {
    q: "Bagaimana sistem cicilan langsung ke developer di Kavling Maoslor?",
    a: "Sistem cicilan kami dikelola secara internal tanpa melalui bank (bebas riba & tanpa BI Checking). Anda cukup membayar DP 20% dari harga jual + Biaya Administrasi/Booking Rp 1.500.000 (diluar harga jual), dan sisa pokok 80% diangsur selama 12, 24, atau 36 bulan dengan angsuran bulanan yang flat."
  },
  {
    q: "Apakah setiap transaksi mendapatkan notifikasi WhatsApp otomatis?",
    a: "Ya! Sistem kami dilengkapi WABot & webhook otomatis. Setiap kali Anda melakukan pembayaran DP atau ada perubahan status legalitas, sistem secara berkala akan mengirimkan pesan konfirmasi WhatsApp ke nomor handphone Anda."
  },
  {
    q: "Berapa lama proses serah terima dan pemecahan sertifikat?",
    a: "Sertifikat tanah hasil pemecahan siap diserahterimakan setelah seluruh kewajiban angsuran dilunasi. Proses pengurusan di BPN didampingi penuh oleh tim legalitas kami."
  },
  {
    q: "Apakah data ketersediaan unit kavling selalu terhubung secara real-time?",
    a: "Ya, database stok kavling terhubung secara real-time melalui sistem Express API dan Google Spreadsheet. Saat unit di-booking/dibayar, statusnya langsung berganti dari 'Tersedia' menjadi 'Booking' secara instan."
  },
  {
    q: "Apakah lokasi bisa di-survey secara gratis?",
    a: "Tentu saja! Survey lokasi gratis tanpa dipungut biaya. Silakan hubungi Marketing Resmi kami via WhatsApp (0877-8852-6410 - Ribut Nurdiansyah) untuk menjadwalkan kunjungan lokasi."
  }
];

export const FAQSection: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="py-12 md:py-20 bg-[#0B0F19] border-t border-slate-800 text-slate-100">
      <div className="max-w-4xl mx-auto px-4 md:px-6">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-3 border border-emerald-500/20 shadow-sm">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>FAQ & Informasi Lengkap</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white mb-2 tracking-tight">
            Pertanyaan Yang Sering Diajukan
          </h2>
          <p className="text-slate-400 text-sm md:text-base">
            Informasi mengenai sistem pembayaran, notifikasi WhatsApp, dan legalitas kavling.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-xl bg-[#0F172A] border border-slate-800 overflow-hidden transition-all shadow-sm"
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full p-4 sm:p-5 text-left font-bold text-sm sm:text-base text-white flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-800/50 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-emerald-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>

                {isOpen && (
                  <div className="px-4 pb-5 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800 bg-slate-900/40">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
