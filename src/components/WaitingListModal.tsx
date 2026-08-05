import React, { useState } from 'react';
import { KavlingUnit } from '../types/kavling';
import { X, Send, Clock, CheckCircle2, ShieldCheck, User, Mail, Phone } from 'lucide-react';
import confetti from 'canvas-confetti';

interface WaitingListModalProps {
  unit: KavlingUnit | null;
  onClose: () => void;
  onSubmitWaitingList: (unitId: string, nama: string, email: string, whatsapp: string) => Promise<void>;
}

export const WaitingListModal: React.FC<WaitingListModalProps> = ({
  unit,
  onClose,
  onSubmitWaitingList
}) => {
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!unit) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama || !email || !whatsapp) return;

    setIsSubmitting(true);
    try {
      await onSubmitWaitingList(unit.id, nama, email, whatsapp);
      setIsSuccess(true);
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-lg my-auto rounded-2xl bg-[#0F172A] border border-slate-800 p-5 sm:p-7 text-slate-100 shadow-xl">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-white tracking-tight">
              Daftar Tunggu Prioritas (Waiting List)
            </h3>
            <p className="text-xs text-amber-400 font-semibold">
              UNIT {unit.id} • Status: Booking ({unit.harga})
            </p>
          </div>
        </div>

        {isSuccess ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-xl font-bold text-white">Pendaftaran Berhasil!</h4>
            <p className="text-xs text-slate-300 leading-relaxed max-w-sm mx-auto">
              Terima kasih <strong className="text-emerald-400">{nama}</strong>. Data Anda telah tercatat. Kami telah mengirimkan pesan WhatsApp konfirmasi dan akan segera mengabari jika Unit {unit.id} tersedia kembali.
            </p>
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-lg bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-500 transition-colors cursor-pointer"
            >
              Tutup Modal
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200/90 leading-relaxed">
              Unit {unit.id} saat ini sedang di-booking oleh calon pembeli lain. Jika proses pembatalan/revisi terjadi, pendaftar Waiting List Prioritas akan dihubungi urut nomor antrean.
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1">
                Nama Lengkap
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="Nama sesuai KTP..."
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs sm:text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1">
                Email Aktif
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="email@example.com..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs sm:text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1">
                Nomor WhatsApp Aktif
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  required
                  placeholder="081234567890..."
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs sm:text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs sm:text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'Mengirim Data...' : 'Daftar Waiting List Sekarang'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
