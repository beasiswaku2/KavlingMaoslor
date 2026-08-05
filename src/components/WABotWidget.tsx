import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  X, 
  Send, 
  Bot, 
  Sparkles, 
  Phone, 
  ExternalLink, 
  Calculator, 
  Compass, 
  ArrowLeft,
  CheckCircle2,
  Zap,
  RotateCcw,
  FileText,
  ShieldCheck,
  Share2,
  Info
} from 'lucide-react';
import { KavlingUnit } from '../types/kavling';
import { MARKETING_INFO } from '../data/initialKavlingData';

interface WABotWidgetProps {
  units: KavlingUnit[];
  isOpen: boolean;
  onClose: () => void;
  onSelectUnitSimulasi: (unit: KavlingUnit) => void;
}

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  time: string;
  unitCard?: KavlingUnit;
  options?: { label: string; action: () => void; isPrimary?: boolean; icon?: any }[];
}

export const WABotWidget: React.FC<WABotWidgetProps> = ({
  units,
  isOpen,
  onClose,
  onSelectUnitSimulasi
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'bot',
      text: `Halo! 👋 Saya *Sari, Agent Properti Resmi Kavling Kebun Maoslor*.\n\nSaya menggunakan AI Auto-Responder WhatsApp Bot 24/7. Ada yang bisa saya bantu hari ini?\n\n*Command Cepat & Pilihan Menu:*`,
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      options: [
        { label: '📋 Cek Stok & Unit Tersedia', action: () => handleCommand('!cekkavling') },
        { label: '💰 Simulasi Cicilan DP 20%', action: () => handleCommand('!simulasi') },
        { label: '📍 Alamat & Akses Lokasi', action: () => handleCommand('!lokasi') },
        { label: '📜 Legalitas, SHM & SPPT Maoslor', action: () => handleCommand('!legalitas') },
        { label: '📞 Chat Direct WA Marketing', action: () => handleCommand('!kontak'), isPrimary: true }
      ]
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const addBotReply = (
    text: string, 
    unitCard?: KavlingUnit, 
    options?: { label: string; action: () => void; isPrimary?: boolean }[]
  ) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: 'bot',
          text,
          time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
          unitCard,
          options
        }
      ]);
    }, 500);
  };

  const logWAMessageToBackend = async (userText: string, botResponseText: string) => {
    try {
      await fetch('/api/wabot/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientPhone: '087788526410',
          recipientName: 'Pengunjung Web (Bot Chat)',
          message: `[USER]: ${userText}\n[BOT]: ${botResponseText}`
        })
      });
    } catch (e) {
      // ignore
    }
  };

  const handleCommand = (cmd: string) => {
    handleSendMessage(cmd);
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: Date.now().toString(),
        sender: 'bot',
        text: `Chat direset. 👋 Saya *Sari WABot Properti*. Silakan ketik pertanyaan atau pilih menu di bawah ini:`,
        time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        options: [
          { label: '📋 Cek Stok & Unit Tersedia', action: () => handleCommand('!cekkavling') },
          { label: '💰 Simulasi Cicilan DP 20%', action: () => handleCommand('!simulasi') },
          { label: '📍 Alamat & Akses Lokasi', action: () => handleCommand('!lokasi') },
          { label: '📞 Chat Direct WA Marketing', action: () => handleCommand('!kontak'), isPrimary: true }
        ]
      }
    ]);
  };

  const openExternalWhatsApp = (prefilledMsg?: string) => {
    const text = encodeURIComponent(prefilledMsg || `Halo mba ${MARKETING_INFO.nama}, saya mau tanya info Kavling Kebun Maoslor.`);
    window.open(`https://wa.me/${MARKETING_INFO.nomorWA}?text=${text}`, '_blank');
  };

  const handleSendMessage = (userMsgText?: string) => {
    const query = userMsgText || inputText;
    if (!query.trim()) return;

    // Add User Message
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!userMsgText) setInputText('');

    // Process Bot Logic & Commands
    const q = query.toLowerCase().trim();

    if (q === '1' || q === '!cekkavling' || q.includes('tersedia') || q.includes('stok') || q.includes('unit')) {
      const avail = units.filter(u => u.status === 'Tersedia');
      const text = `📋 *DAFTAR STOK KAVLING TERSEDIA (${avail.length} UNIT)*\n\n` +
        avail.slice(0, 8).map(u => `• *UNIT ${u.id}*: ${u.harga} (${u.luas} m² - ${u.lebar}x${u.panjang}m)`).join('\n') +
        `\n\n💡 Ketik kode unit (misal: *G1*, *A1*, *K2*) untuk detail spesifikasi & simulasi!`;
      
      const botResponse = text;
      addBotReply(botResponse, undefined, [
        { label: '💳 Simulasi Cicilan Unit G1', action: () => handleCommand('G1') },
        { label: '📱 Lanjutkan Chat WA dengan Agent', action: () => openExternalWhatsApp('Halo Sari, saya ingin menanyakan stok kavling yang tersedia.'), isPrimary: true }
      ]);
      logWAMessageToBackend(query, text);

    } else if (q === '2' || q === '!simulasi' || q.includes('simulasi') || q.includes('cicilan') || q.includes('kredit')) {
      const text = `💰 *SIMULASI ANGSURAN KAVLING (DP 20%)*\n\n` +
        `• *Tenor 12 Bulan*: Bunga 0% - Cicilan mulai ~Rp 2,8 Jt/bln\n` +
        `• *Tenor 24 Bulan*: Cicilan terjangkau mulai ~Rp 1,6 Jt/bln\n` +
        `• *Tenor 36 Bulan*: Cicilan terringan mulai ~Rp 1,2 Jt/bln\n\n` +
        `Ketik kode unit (misal: *E3*, *G1*, *A2*) untuk langsung membuka Kalkulator Simulasi Presisi!`;

      addBotReply(text, undefined, [
        { label: '🧮 Buka Simulasi Unit Terpopuler (G1)', action: () => handleCommand('G1') },
        { label: '💬 Tanya Skema Custom di WhatsApp', action: () => openExternalWhatsApp('Halo mba Sari, saya ingin simulasi khusus cicilan kavling.'), isPrimary: true }
      ]);
      logWAMessageToBackend(query, text);

    } else if (q === '3' || q === '!lokasi' || q.includes('lokasi') || q.includes('alamat') || q.includes('peta')) {
      const text = `📍 *LOKASI & STRATEGIS KAVLING KEBUN MAOSLOR*\n\n` +
        `• *Alamat*: Desa Maoslor, Kec. Maos, Kab. Cilacap, Jawa Tengah.\n` +
        `• *Akses*: Jalan Desa Lebar 5 Meter (Bisa masuk 2 mobil).\n` +
        `• *Fasilitas Dekat*: 3 Mnt dari Stasiun Maos, 5 Mnt dari Pasar Maos & RS, 15 Mnt ke Kota Cilacap.\n` +
        `• *Bonus*: Tanah siap tanam durian/albizia/buah & siap bangun villa/rumah kebun.`;

      addBotReply(text, undefined, [
        { label: '🗺️ Buka Google Maps Lokasi', action: () => window.open('https://maps.google.com/?q=Maoslor+Cilacap', '_blank') },
        { label: '📲 Minta Share Location via WhatsApp', action: () => openExternalWhatsApp('Halo Sari, bisakah kirim Share Location Google Maps Kavling Kebun Maoslor?'), isPrimary: true }
      ]);
      logWAMessageToBackend(query, text);

    } else if (q === '!legalitas' || q.includes('sertifikat') || q.includes('shm') || q.includes('legal') || q.includes('sppt') || q.includes('notaris') || q.includes('ppat')) {
      const text = `📜 *LEGALITAS & JAMINAN KEAMANAN TRANSAKSI KAVLING MAOSLOR*\n\n` +
        `• *Sertifikat Hak Milik (SHM)*: Legalitas tanah pekarangan/kebun terjamin 100% aman, bebas sengketa, & siap dipecah balik nama langsung atas nama pembeli.\n\n` +
        `• *Jaminan SPPT PBB Kelurahan/Desa Maoslor*: Pajak Bumi dan Bangunan (SPPT PBB) sudah resmi terdaftar di Kelurahan/Desa Maoslor, Kec. Maos, Kab. Cilacap, bebas dari segala tunggakan pajak tanah, serta menjamin riwayat asal-usul tanah terverifikasi resmi oleh perangkat desa.\n\n` +
        `• *Proses Resmi Notaris & PPAT*: Seluruh transaksi penandatanganan Perjanjian Pengikatan Jual Beli (PPJB) & Akta Jual Beli (AJB) dilaksanakan secara sah di hadapan Notaris / PPAT resmi terdaftar di Kabupaten Cilacap.\n\n` +
        `• *Garansi Fisik Lahan*: Patok batas tanah presisi BPN, lokasi bebas banjir, & lebar jalan utama kavling 5 meter sah secara hukum.`;

      addBotReply(text, undefined, [
        { label: '📄 konsultasi Berkas SHM & SPPT di WA', action: () => openExternalWhatsApp('Halo Sari, saya ingin konsultasi mengenai legalitas SHM & berkas SPPT Kelurahan Maoslor.'), isPrimary: true }
      ]);
      logWAMessageToBackend(query, text);

    } else if (q === '4' || q === '!kontak' || q.includes('marketing') || q.includes('kontak') || q.includes('wa') || q.includes('sari')) {
      const text = `📞 *KONTAK MARKETING RESMI KAVLING MAOSLOR*\n\n` +
        `• *Agent*: ${MARKETING_INFO.nama}\n` +
        `• *WhatsApp*: ${MARKETING_INFO.formattedPhone}\n` +
        `• *Kantor Pemasaran*: Jl. Raya Maoslor No. 88, Cilacap, Jateng\n` +
        `• *Jam Operasional*: 08.00 - 20.00 WIB setiap hari.`;

      addBotReply(text, undefined, [
        { label: '📱 Chat WhatsApp Langsung (Fast Response)', action: () => openExternalWhatsApp(), isPrimary: true }
      ]);
      logWAMessageToBackend(query, text);

    } else {
      // Check if user typed a specific unit ID like "G1", "A3", "unit G1", "P"
      const cleanCode = q.replace('unit', '').replace('blok', '').trim().toUpperCase();
      const matchedUnit = units.find(u => u.id.toUpperCase() === cleanCode);

      if (matchedUnit) {
        const text = `📦 *DETAIL KAVLING UNIT ${matchedUnit.id}*\n\n` +
          `• *Harga Lahan*: ${matchedUnit.harga}\n` +
          `• *Luas Total*: ${matchedUnit.luas} m² (${matchedUnit.lebar}m x ${matchedUnit.panjang}m)\n` +
          `• *Status Saat Ini*: *${matchedUnit.status.toUpperCase()}*\n` +
          `• *Estimasi DP (20%)*: Rp ${(matchedUnit.hargaNumber * 0.2).toLocaleString('id-ID')}\n` +
          `• *Angsuran (36 Bln)*: ~Rp ${Math.round((matchedUnit.hargaNumber * 0.8) / 36).toLocaleString('id-ID')}/bln`;

        addBotReply(text, matchedUnit, [
          {
            label: `🧮 Buka Simulasi Lengkap UNIT ${matchedUnit.id}`,
            action: () => onSelectUnitSimulasi(matchedUnit)
          },
          {
            label: `💬 Booking Unit ${matchedUnit.id} via WA`,
            action: () => openExternalWhatsApp(`Halo Sari, saya mau booking/survey lokasi untuk Kavling Unit ${matchedUnit.id} harga ${matchedUnit.harga}.`),
            isPrimary: true
          }
        ]);
        logWAMessageToBackend(query, text);
      } else {
        const text = `Maaf, saya belum memahami pertanyaan "${query}". 😊\n\nKetik kode unit seperti *G1*, *A1*, atau pilih menu command otomatis di bawah ini:`;
        addBotReply(text, undefined, [
          { label: '1. Cek Stok Unit', action: () => handleCommand('!cekkavling') },
          { label: '2. Simulasi Cicilan', action: () => handleCommand('!simulasi') },
          { label: '3. Lokasi & Peta', action: () => handleCommand('!lokasi') },
          { label: '4. WhatsApp Marketing', action: () => openExternalWhatsApp(), isPrimary: true }
        ]);
        logWAMessageToBackend(query, text);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 w-[350px] sm:w-[410px] h-[560px] rounded-2xl bg-[#0F172A] border-2 border-emerald-500/40 shadow-2xl flex flex-col overflow-hidden text-slate-100 animate-in slide-in-from-bottom-5 duration-300">
      {/* Header */}
      <div className="p-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold">
              <Bot className="w-6 h-6" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#0F172A] animate-pulse"></span>
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-white flex items-center gap-1.5">
              <span>Sari - WABot Properti</span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                AI BOT 24/7
              </span>
            </h4>
            <p className="text-[10px] text-slate-400 flex items-center gap-1">
              <span>WhatsApp Official</span> • <span className="text-emerald-400 font-semibold">Respon Instant</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleResetChat}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title="Reset Percakapan"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Tutup Chat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-3.5 overflow-y-auto space-y-3.5 bg-[#0B0F19] text-xs">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`p-3.5 rounded-2xl max-w-[88%] whitespace-pre-wrap leading-relaxed shadow-sm ${
                m.sender === 'user'
                  ? 'bg-emerald-600 text-white rounded-br-none font-medium'
                  : 'bg-slate-900 text-slate-200 border border-slate-800 rounded-bl-none'
              }`}
            >
              {m.text}

              {/* Special Mini Unit Preview Card inside Bot Message */}
              {m.unitCard && (
                <div className="mt-3 p-3 rounded-xl bg-slate-950 border border-emerald-500/30 text-white">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-extrabold text-emerald-400 text-sm">
                      KAVLING UNIT {m.unitCard.id}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                      m.unitCard.status === 'Tersedia' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {m.unitCard.status}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-white mb-0.5">{m.unitCard.harga}</p>
                  <p className="text-[10px] text-slate-400">
                    Luas: {m.unitCard.luas} m² ({m.unitCard.lebar}m x {m.unitCard.panjang}m)
                  </p>
                </div>
              )}

              {/* Bot Action Buttons / Command Options */}
              {m.options && m.options.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-slate-800 flex flex-col gap-1.5">
                  {m.options.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={opt.action}
                      className={`w-full py-2 px-3 rounded-xl font-bold text-[11px] text-left transition-all border flex items-center justify-between gap-2 cursor-pointer ${
                        opt.isPrimary
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-md'
                          : 'bg-slate-950 hover:bg-slate-800 text-emerald-400 border-emerald-500/30'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                        <span className="truncate">{opt.label}</span>
                      </span>
                      <ExternalLink className="w-3 h-3 opacity-60 flex-shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <span className="text-[9px] text-slate-500 mt-1 px-1 font-medium">{m.time}</span>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 p-3 rounded-2xl bg-slate-900 text-slate-400 w-24 border border-slate-800">
            <Bot className="w-4 h-4 text-emerald-400 animate-pulse" />
            <div className="flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce"></span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Quick Menu Pills */}
      <div className="p-2 bg-slate-900 border-t border-slate-800 flex items-center gap-1.5 overflow-x-auto text-[11px] scrollbar-none">
        <button
          onClick={() => handleCommand('!cekkavling')}
          className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white font-bold border border-slate-700 whitespace-nowrap cursor-pointer hover:bg-slate-700 hover:border-emerald-500/50 transition-colors"
        >
          1. Stok Units
        </button>
        <button
          onClick={() => handleCommand('!simulasi')}
          className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white font-bold border border-slate-700 whitespace-nowrap cursor-pointer hover:bg-slate-700 hover:border-emerald-500/50 transition-colors"
        >
          2. Simulasi
        </button>
        <button
          onClick={() => handleCommand('!lokasi')}
          className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white font-bold border border-slate-700 whitespace-nowrap cursor-pointer hover:bg-slate-700 hover:border-emerald-500/50 transition-colors"
        >
          3. Lokasi
        </button>
        <button
          onClick={() => handleCommand('!legalitas')}
          className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white font-bold border border-slate-700 whitespace-nowrap cursor-pointer hover:bg-slate-700 hover:border-emerald-500/50 transition-colors"
        >
          4. Legalitas
        </button>
        <button
          onClick={() => openExternalWhatsApp()}
          className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30 whitespace-nowrap cursor-pointer hover:bg-emerald-500/30 transition-colors"
        >
          5. Chat WA Agent
        </button>
      </div>

      {/* Chat Input Bar */}
      <div className="p-2.5 bg-slate-900 border-t border-slate-800 flex items-center gap-2">
        <input
          type="text"
          placeholder="Ketik pesan atau kode unit (misal: G1)..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-medium"
        />
        <button
          onClick={() => handleSendMessage()}
          className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer shadow-md flex-shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
