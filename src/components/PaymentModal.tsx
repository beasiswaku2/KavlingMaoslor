import React, { useState } from 'react';
import { KavlingUnit } from '../types/kavling';
import { X, QrCode, Building2, CheckCircle2, ShieldCheck, Copy, Upload, ArrowRight, Smartphone, Sparkles, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface PaymentModalProps {
  unit: KavlingUnit | null;
  tenorMonths: 12 | 24 | 36;
  onClose: () => void;
  onPaymentSuccess: (paymentData: any) => Promise<void>;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  unit,
  tenorMonths,
  onClose,
  onPaymentSuccess
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'QRIS' | 'BCA_VA' | 'MANDIRI_VA' | 'BANK_TRANSFER'>('QRIS');
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!unit) return null;

  const price = unit.hargaNumber;
  const adminBookingFee = 1500000; // Biaya Administrasi / Booking Fee Rp 1.500.000
  const dpAmount = Math.round(price * 0.20);
  const totalPayment = dpAmount + adminBookingFee;

  const vaNumber = paymentMethod === 'BCA_VA' ? '82049182371920' : '88019283719283';

  const handleCopyVA = () => {
    navigator.clipboard.writeText(vaNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName || !buyerPhone || !buyerEmail) return;

    setIsProcessing(true);

    try {
      await onPaymentSuccess({
        unitId: unit.id,
        buyerName,
        buyerPhone,
        buyerEmail,
        tenorMonths,
        paymentMethod,
        dpAmount
      });

      setIsSuccess(true);
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } });
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-xl my-auto rounded-2xl bg-[#0F172A] border border-slate-800 p-5 sm:p-7 text-slate-100 shadow-xl">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {isSuccess ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-extrabold text-white tracking-tight">Pembayaran Berhasil & Terverifikasi!</h3>
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-200 text-left space-y-1.5">
              <p>✔ <strong>Status Unit {unit.id}:</strong> Resmi BERUBAH MENJADI <strong className="text-emerald-400">BOOKING</strong> atas nama Anda.</p>
              <p>✔ <strong>Tanda Bukti WhatsApp:</strong> Notifikasi konfirmasi pembayaran otomatis telah dikirimkan ke <strong className="text-emerald-400">{buyerPhone}</strong>.</p>
              <p>✔ <strong>Jadwal Legalitas:</strong> Tim pemasaran akan menghubungi Anda dalam waktu 1x24 jam untuk tanda tangan berkas.</p>
            </div>
            <button
              onClick={onClose}
              className="w-full py-3 px-6 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm transition-all shadow-sm cursor-pointer"
            >
              Kembali ke Halaman Utama
            </button>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-white tracking-tight">
                  Pembayaran DP Otomatis & Lock Unit {unit.id}
                </h3>
                <p className="text-xs text-slate-400">
                  Harga Unit: {unit.harga} • Tenor: {tenorMonths / 12} Tahun
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitPayment} className="space-y-4">
              {/* Customer Form Data */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider block mb-1">
                    Nama Pemesan (KTP)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Budi Santoso..."
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider block mb-1">
                    Nomor WhatsApp (Tujuan Notifikasi)
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="081234567890..."
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider block mb-1">
                    Email Aktif
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="budi@example.com..."
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider block mb-2">
                  Pilih Metode Pembayaran:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'QRIS', label: 'QRIS Instan', icon: QrCode },
                    { id: 'BCA_VA', label: 'BCA VA', icon: Building2 },
                    { id: 'MANDIRI_VA', label: 'Mandiri VA', icon: Building2 },
                    { id: 'BANK_TRANSFER', label: 'Transfer Bank', icon: Building2 },
                  ].map((m) => {
                    const IconComp = m.icon;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id as any)}
                        className={`p-2.5 rounded-lg text-xs font-semibold transition-all border flex flex-col items-center gap-1.5 cursor-pointer ${
                          paymentMethod === m.id
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/40 shadow-sm'
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800'
                        }`}
                      >
                        <IconComp className="w-4 h-4" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Payment Detail Display */}
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-center">
                <div className="flex items-center justify-center gap-3 text-xs text-slate-400 mb-1.5 font-medium">
                  <span>DP 20%: Rp {dpAmount.toLocaleString('id-ID')}</span>
                  <span>+</span>
                  <span className="text-amber-400">Admin: Rp 1.500.000</span>
                </div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block mb-1">
                  Total Tagihan Pembayaran Awal (DP 20% + Admin/Booking)
                </span>
                <span className="text-2xl font-extrabold text-emerald-400 block mb-3">
                  Rp {totalPayment.toLocaleString('id-ID')}
                </span>

                {paymentMethod === 'QRIS' ? (
                  <div className="flex flex-col items-center">
                    <div className="p-3 bg-white rounded-xl inline-block mb-2 shadow-sm">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=00020101021226670016COM.GO-JEK.WWW011893600914000000000002152004081000000053033605802ID5919KAVLING_MAOSLOR6007CILACAP61055327262070703A016304C2E9`}
                        alt="QRIS Payment Code"
                        className="w-36 h-36 object-contain"
                      />
                    </div>
                    <span className="text-[11px] text-slate-400">Scan QRIS menggunakan GoPay, OVO, Dana, ShopeePay, atau Mobile Banking.</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <span className="text-xs text-slate-400 block">Nomor Virtual Account:</span>
                    <div className="flex items-center justify-center gap-2 p-2.5 rounded-lg bg-slate-800 border border-slate-700">
                      <span className="font-mono text-lg font-bold text-emerald-400">{vaNumber}</span>
                      <button
                        type="button"
                        onClick={handleCopyVA}
                        className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 text-xs font-semibold cursor-pointer"
                      >
                        {copied ? 'Tercopy!' : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm & Process Button */}
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full py-3 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isProcessing ? 'Verifikasi Pembayaran & Mengirim WA...' : 'Simulasi Bayar Sekarang & Kunci Kavling'}</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
