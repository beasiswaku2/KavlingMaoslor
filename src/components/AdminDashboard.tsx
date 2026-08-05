import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { KavlingUnit, Transaction, WABotLog, GoogleSheetsConfig } from '../types/kavling';
import { Denah3D } from './Denah3D';
import { 
  Building2, 
  TrendingUp, 
  DollarSign, 
  Users, 
  MessageSquare, 
  Plus, 
  Edit, 
  Trash2, 
  CheckCircle2, 
  Send, 
  FileSpreadsheet, 
  FileText,
  RefreshCw, 
  Download, 
  Search, 
  Clock, 
  CheckCheck, 
  AlertTriangle,
  ArrowUpRight,
  Filter,
  MapPin,
  PartyPopper,
  Sparkles,
  Bot,
  Copy,
  Bookmark,
  Tag,
  X
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts';

export interface WATemplate {
  id: string;
  title: string;
  category: string;
  content: string;
  isDefault?: boolean;
}

const DEFAULT_WA_TEMPLATES: WATemplate[] = [
  {
    id: 'tpl-1',
    title: '👋 Sapaan Awal & Konsultasi',
    category: 'Sapaan',
    content: 'Halo {nama}, terima kasih telah berminat dengan Kavling Kebun Maoslor! Kavling siap bangun dengan legalitas SHM aman & SPPT PBB Kelurahan Maoslor terdaftar. Silakan tanyakan jika ingin jadwal survey lokasi atau simulasi angsuran.',
    isDefault: true
  },
  {
    id: 'tpl-2',
    title: '📍 Undangan Survey Lokasi',
    category: 'Survey',
    content: 'Halo {nama}, kami mengundang Anda untuk survey lokasi Kavling Kebun Maoslor minggu ini. Tim marketing siap mendampingi & menyediakan transportasi lokasi! Hubungi kami untuk konfirmasi jam kedatangan.',
    isDefault: true
  },
  {
    id: 'tpl-3',
    title: '✅ Verifikasi Pembayaran DP',
    category: 'Verifikasi',
    content: 'Selamat {nama}! Pembayaran DP Kavling Anda telah KAMI VERIFIKASI. Unit kavling resmi terkunci atas nama Anda. Sertifikat & berkas AJB siap diproses di hadapan Notaris/PPAT Cilacap.',
    isDefault: true
  },
  {
    id: 'tpl-4',
    title: '🎉 Promo Diskon & SHM Free',
    category: 'Promo',
    content: '🔥 PROMO KHUSUS HARI INI! Halo {nama}, dapatkan potongan DP 20% + Gratis Biaya Balik Nama Sertifikat Hak Milik (SHM) untuk booking transaksi kavling bulan ini.',
    isDefault: true
  },
  {
    id: 'tpl-5',
    title: '⏰ Tagihan Angsuran Bulanan',
    category: 'Follow-up',
    content: 'Halo {nama}, sekadar mengingatkan jadwal jatuh tempo angsuran bulan ini untuk Kavling Kebun Maoslor Anda. Mohon konfirmasi jika pembayaran telah dilakukan. Terima kasih!',
    isDefault: true
  }
];

interface AdminDashboardProps {
  units: KavlingUnit[];
  transactions: Transaction[];
  waLogs: WABotLog[];
  stats: any;
  onUpdateUnitStatus: (unitId: string, status: KavlingUnit['status']) => Promise<void>;
  onUpdateTransactionStatus: (trxId: string, status: Transaction['status']) => Promise<void>;
  onSendWAMessage: (phone: string, name: string, message: string) => Promise<void>;
  onOpenGASGuide: () => void;
  onRefreshData: () => Promise<void>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  units,
  transactions,
  waLogs,
  stats,
  onUpdateUnitStatus,
  onUpdateTransactionStatus,
  onSendWAMessage,
  onOpenGASGuide,
  onRefreshData
}) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'KAVLING' | 'TRANSACTIONS' | 'WABOT' | 'SHEETS'>('OVERVIEW');
  const [searchTerm, setSearchTerm] = useState('');
  const [broadCastMsg, setBroadCastMsg] = useState('');
  const [isSendingWA, setIsSendingWA] = useState(false);
  const [selectedPhone, setSelectedPhone] = useState('087788526410');
  const [selectedName, setSelectedName] = useState('Pelanggan');
  const [selectedBlockFilter, setSelectedBlockFilter] = useState('ALL');
  const [transactionSearchTerm, setTransactionSearchTerm] = useState('');
  const [transactionStatusFilter, setTransactionStatusFilter] = useState('ALL');
  const [successToast, setSuccessToast] = useState<{ title: string; message: string } | null>(null);

  // WhatsApp Message Templates State
  const [waTemplates, setWaTemplates] = useState<WATemplate[]>(() => {
    try {
      const saved = localStorage.getItem('kavling_wa_custom_templates');
      if (saved) {
        const parsed: WATemplate[] = JSON.parse(saved);
        return [...DEFAULT_WA_TEMPLATES, ...parsed];
      }
    } catch (e) {
      // fallback
    }
    return DEFAULT_WA_TEMPLATES;
  });

  const [showAddTemplateModal, setShowAddTemplateModal] = useState(false);
  const [newTplTitle, setNewTplTitle] = useState('');
  const [newTplCategory, setNewTplCategory] = useState('Custom');
  const [newTplContent, setNewTplContent] = useState('');
  const [tplSearchTerm, setTplSearchTerm] = useState('');
  const [tplCategoryFilter, setTplCategoryFilter] = useState('ALL');
  const [copiedTplId, setCopiedTplId] = useState<string | null>(null);

  // Template Handlers
  const handleSaveCustomTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTplTitle.trim() || !newTplContent.trim()) return;

    const newTpl: WATemplate = {
      id: `custom-${Date.now()}`,
      title: newTplTitle.trim(),
      category: newTplCategory || 'Custom',
      content: newTplContent.trim(),
      isDefault: false
    };

    const updated = [...waTemplates, newTpl];
    setWaTemplates(updated);

    // Save custom templates to localStorage
    const customOnly = updated.filter(t => !t.isDefault);
    try {
      localStorage.setItem('kavling_wa_custom_templates', JSON.stringify(customOnly));
    } catch (e) {
      // ignore
    }

    setNewTplTitle('');
    setNewTplContent('');
    setShowAddTemplateModal(false);

    setSuccessToast({
      title: 'Template Draf Berhasil Disimpan',
      message: `Template "${newTpl.title}" telah tersimpan di sistem!`
    });
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const handleDeleteCustomTemplate = (id: string) => {
    const updated = waTemplates.filter(t => t.id !== id);
    setWaTemplates(updated);
    const customOnly = updated.filter(t => !t.isDefault);
    try {
      localStorage.setItem('kavling_wa_custom_templates', JSON.stringify(customOnly));
    } catch (e) {
      // ignore
    }

    setSuccessToast({
      title: 'Template Dihapus',
      message: 'Template draf berhasil dihapus dari penyimpanan.'
    });
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const handleApplyTemplate = (content: string) => {
    const replaced = content.replace(/{nama}/g, selectedName || 'Pelanggan');
    setBroadCastMsg(replaced);
    setSuccessToast({
      title: 'Template Pesan Diterapkan',
      message: 'Isi draf telah dimasukkan ke dalam form pesan WhatsApp.'
    });
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const handleCopyTemplateText = (id: string, content: string) => {
    const replaced = content.replace(/{nama}/g, selectedName || 'Pelanggan');
    navigator.clipboard.writeText(replaced);
    setCopiedTplId(id);
    setTimeout(() => setCopiedTplId(null), 2000);
  };

  // Trigger celebration confetti
  const triggerTerjualCelebration = (unitId?: string) => {
    // Center cannon explosion
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6', '#ffffff']
    });

    // Side cannons burst
    setTimeout(() => {
      confetti({
        particleCount: 60,
        angle: 60,
        spread: 60,
        origin: { x: 0, y: 0.7 },
        colors: ['#10b981', '#38bdf8', '#fbbf24', '#ffffff']
      });
      confetti({
        particleCount: 60,
        angle: 120,
        spread: 60,
        origin: { x: 1, y: 0.7 },
        colors: ['#10b981', '#38bdf8', '#fbbf24', '#ffffff']
      });
    }, 200);

    // Fireworks shower
    setTimeout(() => {
      confetti({
        particleCount: 80,
        spread: 100,
        origin: { y: 0.4 },
        ticks: 200,
        gravity: 0.8,
        decay: 0.94,
        startVelocity: 30,
        colors: ['#22c55e', '#eab308', '#38bdf8']
      });
    }, 400);

    if (unitId) {
      setSuccessToast({
        title: `🎉 UNIT ${unitId} RESMI TERJUAL!`,
        message: `Status Kavling Unit ${unitId} berhasil diperbarui menjadi TERJUAL. Selamat atas pencapaian transaksi ini!`
      });
    } else {
      setSuccessToast({
        title: '🎉 STATUS DIBERIKAN TERJUAL!',
        message: 'Perubahan status sukses! Laporan stok dan statistik otomatis terupdate secara real-time.'
      });
    }

    setTimeout(() => setSuccessToast(null), 5000);
  };

  const handleUnitStatusChange = (unitId: string, status: KavlingUnit['status']) => {
    if (status === 'Terjual') {
      triggerTerjualCelebration(unitId);
    }
    onUpdateUnitStatus(unitId, status);
  };

  const handleTransactionStatusChange = (trxId: string, status: Transaction['status']) => {
    if (status === 'Completed' || status === 'Verified') {
      triggerTerjualCelebration();
    }
    onUpdateTransactionStatus(trxId, status);
  };

  // Filter transactions based on search term & status filter
  const filteredTransactions = transactions.filter((trx) => {
    const q = transactionSearchTerm.toLowerCase().trim();
    const matchesSearch =
      !q ||
      (trx.buyerName && trx.buyerName.toLowerCase().includes(q)) ||
      (trx.buyerPhone && trx.buyerPhone.toLowerCase().includes(q)) ||
      (trx.buyerEmail && trx.buyerEmail.toLowerCase().includes(q)) ||
      (trx.unitId && trx.unitId.toLowerCase().includes(q)) ||
      (trx.id && trx.id.toLowerCase().includes(q));

    const matchesStatus =
      transactionStatusFilter === 'ALL' || trx.status === transactionStatusFilter;

    return matchesSearch && matchesStatus;
  });

  // Export Transactions Data to CSV
  const exportTransactionsToCSV = () => {
    const dataToExport = filteredTransactions.length > 0 ? filteredTransactions : transactions;
    if (!dataToExport || dataToExport.length === 0) {
      alert('Tidak ada data transaksi untuk diekspor.');
      return;
    }

    const headers = [
      'ID Transaksi',
      'ID Unit',
      'Nama Pembeli',
      'No WhatsApp',
      'Email',
      'Harga Unit (Rp)',
      'Nilai DP (Rp)',
      'Tenor (Bulan)',
      'Angsuran Bulanan (Rp)',
      'Metode Pembayaran',
      'Status',
      'Tanggal Dibuat'
    ];

    const rows = dataToExport.map(t => [
      `"${t.id}"`,
      `"${t.unitId}"`,
      `"${(t.buyerName || '').replace(/"/g, '""')}"`,
      `"${t.buyerPhone || ''}"`,
      `"${t.buyerEmail || ''}"`,
      t.unitPrice || 0,
      t.dpAmount || 0,
      t.tenorMonths || 0,
      t.monthlyInstallment || 0,
      `"${t.paymentMethod || 'TRANSFER'}"`,
      `"${t.status}"`,
      `"${new Date(t.createdAt).toLocaleDateString('id-ID')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Laporan_Transaksi_Kavling_Maoslor_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export Transactions Data to PDF
  const exportTransactionsToPDF = () => {
    const dataToExport = filteredTransactions.length > 0 ? filteredTransactions : transactions;
    if (!dataToExport || dataToExport.length === 0) {
      alert('Tidak ada data transaksi untuk diekspor.');
      return;
    }

    const doc = new jsPDF('landscape', 'mm', 'a4');

    // Header Background
    doc.setFillColor(15, 23, 42); // #0F172A
    doc.rect(0, 0, 297, 24, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('LAPORAN PENJUALAN TRANSAKSI KAVLING KEBUN MAOSLOR', 14, 15);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184);
    doc.text(`Dicetak: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`, 215, 15);

    // Summary Box
    const totalDP = dataToExport.reduce((acc, curr) => acc + (curr.dpAmount || 0), 0);
    const totalOmset = dataToExport.reduce((acc, curr) => acc + (curr.unitPrice || 0), 0);
    
    doc.setFillColor(30, 41, 59);
    doc.roundedRect(14, 28, 269, 14, 3, 3, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.text(`Total Transaksi: ${dataToExport.length} Record`, 20, 37);
    doc.text(`Total Omset Nilai Lahan: Rp ${totalOmset.toLocaleString('id-ID')}`, 95, 37);
    doc.text(`Total DP Terkumpul: Rp ${totalDP.toLocaleString('id-ID')}`, 200, 37);

    // Table Content
    const tableHead = [['ID TRX', 'Unit', 'Nama Pembeli', 'No. WhatsApp', 'Nilai DP (Rp)', 'Angsuran/Bln', 'Metode', 'Status', 'Tanggal']];
    const tableData = dataToExport.map(t => [
      t.id,
      `UNIT ${t.unitId}`,
      t.buyerName,
      t.buyerPhone,
      `Rp ${(t.dpAmount || 0).toLocaleString('id-ID')}`,
      `Rp ${(t.monthlyInstallment || 0).toLocaleString('id-ID')}`,
      t.paymentMethod || 'TRANSFER',
      t.status,
      new Date(t.createdAt).toLocaleDateString('id-ID')
    ]);

    autoTable(doc, {
      startY: 46,
      head: tableHead,
      body: tableData,
      theme: 'grid',
      headStyles: {
        fillColor: [16, 185, 129],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9,
      },
      bodyStyles: {
        fontSize: 8.5,
        textColor: [30, 41, 59],
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      styles: {
        cellPadding: 3,
        verticalAlignment: 'middle',
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 26 },
        1: { fontStyle: 'bold', cellWidth: 22 },
        2: { cellWidth: 42 },
        3: { cellWidth: 32 },
        4: { cellWidth: 32 },
        5: { cellWidth: 32 },
        6: { cellWidth: 30 },
        7: { cellWidth: 28 },
        8: { cellWidth: 25 },
      },
    });

    doc.save(`Laporan_Transaksi_Kavling_Maoslor_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  // Chart Data
  const pieData = [
    { name: 'Tersedia', value: stats.tersediaCount || 0, color: '#10b981' },
    { name: 'Booking', value: stats.bookingCount || 0, color: '#f59e0b' },
    { name: 'Terjual', value: stats.terjualCount || 0, color: '#64748b' },
  ];

  const handleSendWABroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadCastMsg.trim()) return;

    setIsSendingWA(true);
    try {
      await onSendWAMessage(selectedPhone, selectedName, broadCastMsg);
      setBroadCastMsg('');
      alert('Pesan WhatsApp berhasil dikirim dan dicatat di WABot logs!');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSendingWA(false);
    }
  };

  const pendingCount = transactions.filter(t => t.status === 'Pending').length;

  const blockFilterOptions = [
    { id: 'ALL', label: 'Semua Blok (37 Unit)' },
    { id: 'A', label: 'Blok A (A1, A2, A3)' },
    { id: 'B', label: 'Blok B (B1, B2, B3)' },
    { id: 'C', label: 'Blok C (C1, C2, C3)' },
    { id: 'D', label: 'Blok D (D1, D2, D3)' },
    { id: 'E', label: 'Blok E (E1, E2, E3)' },
    { id: 'F', label: 'Blok F (F1, F2, F3)' },
    { id: 'G', label: 'Blok G (G1, G2)' },
    { id: 'H', label: 'Blok H (H1, H2)' },
    { id: 'I', label: 'Blok I (I1, I2)' },
    { id: 'J', label: 'Blok J (J1, J2)' },
    { id: 'K', label: 'Blok K (K1, K2)' },
    { id: 'L', label: 'Blok L (L1, L2)' },
    { id: 'M', label: 'Blok M (M1, M2)' },
    { id: 'N', label: 'Blok N (N1, N2)' },
    { id: 'O', label: 'Blok O (O1, O2)' },
    { id: 'P', label: 'Blok P (Kavling Khusus P)' },
  ];

  const filterUnitByBlock = (unit: KavlingUnit, filter: string) => {
    if (!filter || filter === 'ALL') return true;
    if (filter === 'P') return unit.id === 'P';
    return unit.id.startsWith(filter);
  };

  const filteredUnitsOverview = units.filter(u => filterUnitByBlock(u, selectedBlockFilter));

  return (
    <div className="pt-24 pb-20 min-h-screen bg-[#0B0F19] text-slate-100 font-sans px-4 md:px-8 relative">
      {/* CELEBRATION TOAST NOTIFICATION */}
      {successToast && (
        <div className="fixed top-24 right-4 sm:right-8 z-50 max-w-md w-full animate-bounce-short">
          <div className="p-4 rounded-2xl bg-[#0F172A]/95 border-2 border-emerald-500 shadow-2xl backdrop-blur-md text-white flex items-start gap-3.5 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-amber-400 to-indigo-500"></div>
            <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl flex-shrink-0 border border-emerald-500/30">
              <PartyPopper className="w-6 h-6 animate-pulse" />
            </div>
            <div className="flex-1 pr-6">
              <h4 className="font-extrabold text-sm text-emerald-400 mb-1 flex items-center gap-1.5">
                <span>{successToast.title}</span>
                <Sparkles className="w-4 h-4 text-amber-400" />
              </h4>
              <p className="text-xs text-slate-200 leading-relaxed font-medium">
                {successToast.message}
              </p>
            </div>
            <button
              onClick={() => setSuccessToast(null)}
              className="absolute top-3 right-3 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-6">
        {/* HEADER BAR */}
        <header className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Ringkasan Performa & Admin Control</h1>
              <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-bold rounded-full border border-emerald-500/20">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                Bot Aktif
              </div>
            </div>
            <p className="text-xs text-slate-400">
              Dashboard Manajemen Kavling Kebun Maoslor, Transaksi Real-Time & Integration WhatsApp Bot
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={exportTransactionsToCSV}
              className="px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-emerald-400 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer hover:border-emerald-500/50"
              title="Ekspor Laporan Transaksi ke CSV"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
            <button
              onClick={exportTransactionsToPDF}
              className="px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-indigo-400 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer hover:border-indigo-500/50"
              title="Ekspor Laporan Transaksi ke PDF"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>PDF</span>
            </button>
            <button
              onClick={onRefreshData}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors cursor-pointer border border-slate-700"
              title="Refresh Real-time Data"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onOpenGASGuide}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Google Sheet</span>
            </button>
          </div>
        </header>

        {/* TAB NAVIGATION */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-800">
          {[
            { id: 'OVERVIEW', label: 'Ringkasan Dashboard' },
            { id: 'KAVLING', label: `Data Kavling (${units.length})` },
            { id: 'TRANSACTIONS', label: `Transaksi (${transactions.length})` },
            { id: 'WABOT', label: `WhatsApp Bot Logs (${waLogs.length})` },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'OVERVIEW' && (
          <div className="space-y-6">
            {/* STATS GRID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-[#0F172A] p-5 rounded-xl border border-slate-800 shadow-sm">
                <p className="text-xs text-slate-400 font-medium">Total Nilai Penjualan</p>
                <p className="text-2xl font-bold text-white mt-1">
                  Rp {((stats.realizedRevenue || 0) / 1000000000).toFixed(2)}M
                </p>
                <p className="text-xs text-emerald-400 mt-2 font-medium flex items-center gap-1">
                  ↑ 12% dari bulan lalu
                </p>
              </div>

              <div className="bg-[#0F172A] p-5 rounded-xl border border-slate-800 shadow-sm">
                <p className="text-xs text-slate-400 font-medium">Lahan Tersedia</p>
                <p className="text-2xl font-bold text-emerald-400 mt-1">{stats.tersediaCount || 0} Unit</p>
                <p className="text-xs text-slate-500 mt-2">Total {stats.totalUnits || 0} Unit Kavling</p>
              </div>

              <div className="bg-[#0F172A] p-5 rounded-xl border border-slate-800 shadow-sm">
                <p className="text-xs text-slate-400 font-medium">Pembayaran Pending</p>
                <p className="text-2xl font-bold text-amber-500 mt-1">{pendingCount} Transaksi</p>
                <p className="text-xs text-slate-500 mt-2">Menunggu Verifikasi Bot</p>
              </div>

              <div className="bg-[#0F172A] p-5 rounded-xl border border-slate-800 shadow-sm">
                <p className="text-xs text-slate-400 font-medium">Follow Up Terkirim</p>
                <p className="text-2xl font-bold text-indigo-400 mt-1">{stats.totalWALogs || 0} Pesan</p>
                <p className="text-xs text-emerald-400 mt-2 font-medium">Status: Real-time</p>
              </div>
            </div>

            {/* BOTTOM SECTION: DENAH SITEPLAN INTERAKTIF ADMIN & WA FEED */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* KAVLING SITEPLAN & BLOCK FILTER CONTROL (LG:COL-SPAN-2) */}
              <div className="lg:col-span-2 bg-[#0F172A] rounded-xl border border-slate-800 shadow-sm p-4 sm:p-5 flex flex-col space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <h2 className="font-extrabold text-white text-base flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-emerald-400" />
                      <span>Denah Siteplan Presisi & Filter Group Blok</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Pilih grup blok (Blok A - P) untuk menyoroti unit secara presisi pada denah siteplan.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Filter className="w-3.5 h-3.5 text-emerald-400" />
                    <select
                      value={selectedBlockFilter}
                      onChange={(e) => setSelectedBlockFilter(e.target.value)}
                      className="w-full sm:w-auto text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-3 py-1.5 focus:outline-none font-semibold cursor-pointer"
                    >
                      {blockFilterOptions.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* BLOCK QUICK PILLS HORIZONTAL SCROLL */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-thin">
                  {blockFilterOptions.map((opt) => {
                    const isSelected = selectedBlockFilter === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => setSelectedBlockFilter(opt.id)}
                        className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-600 text-white shadow-md'
                            : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white hover:border-slate-700'
                        }`}
                      >
                        {opt.id === 'ALL' ? 'Semua (37)' : `Blok ${opt.id}`}
                      </button>
                    );
                  })}
                </div>

                {/* EMBEDDED DENAH 3D / 2D SITEPLAN MAP */}
                <div className="rounded-xl overflow-hidden border border-slate-800 bg-[#06080b]">
                  <Denah3D
                    kavlingUnits={units}
                    onSelectUnit={(unit) => handleUnitStatusChange(unit.id, unit.status === 'Tersedia' ? 'Booking' : unit.status === 'Booking' ? 'Terjual' : 'Tersedia')}
                    selectedBlockFilter={selectedBlockFilter}
                    isAdminMode={true}
                    onUpdateUnitStatus={handleUnitStatusChange}
                    hideHeader={true}
                  />
                </div>

                {/* FILTERED UNITS QUICK GRID FOR SELECTED BLOCK */}
                <div className="pt-2">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-semibold">
                    <span>Daftar Unit dalam Filter ({filteredUnitsOverview.length} Unit):</span>
                    <span className="text-[10px] text-emerald-400">Klik card unit untuk ubah status cepat</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                    {filteredUnitsOverview.map((unit) => (
                      <div
                        key={unit.id}
                        onClick={() => handleUnitStatusChange(unit.id, unit.status === 'Tersedia' ? 'Booking' : unit.status === 'Booking' ? 'Terjual' : 'Tersedia')}
                        className={`p-2 rounded-lg border text-center cursor-pointer transition-all hover:scale-105 ${
                          unit.status === 'Tersedia'
                            ? 'border-emerald-500/30 bg-emerald-500/10 hover:border-emerald-500'
                            : unit.status === 'Booking'
                            ? 'border-amber-500/30 bg-amber-500/10 hover:border-amber-500'
                            : 'border-slate-800 bg-slate-800/40 opacity-60'
                        }`}
                      >
                        <p className={`text-xs font-bold ${
                          unit.status === 'Tersedia' ? 'text-emerald-400' :
                          unit.status === 'Booking' ? 'text-amber-400' :
                          'text-slate-400'
                        }`}>
                          UNIT {unit.id}
                        </p>
                        <p className="text-[10px] text-slate-300 font-semibold">{unit.luas} m²</p>
                        <span className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          unit.status === 'Tersedia' ? 'bg-emerald-500/20 text-emerald-300' :
                          unit.status === 'Booking' ? 'bg-amber-500/20 text-amber-300' :
                          'bg-slate-700 text-slate-400'
                        }`}>
                          {unit.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* WA NOTIFICATION LOG FEED */}
              <div className="bg-[#0F172A] rounded-xl border border-slate-800 shadow-sm flex flex-col">
                <div className="p-4 border-b border-slate-800 flex justify-between items-center">
                  <h2 className="font-bold text-white text-sm">Log Notifikasi WhatsApp</h2>
                  <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Live</span>
                </div>

                <div className="p-4 space-y-4 flex-1 overflow-y-auto max-h-[500px]">
                  {waLogs.length > 0 ? (
                    waLogs.slice(0, 8).map((log, idx) => (
                      <div key={log.id || idx} className="flex gap-3 text-xs border-b border-slate-800/50 pb-3 last:border-0 last:pb-0">
                        <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center flex-shrink-0">
                          {log.recipientName ? log.recipientName.substring(0, 2).toUpperCase() : 'WA'}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-white">
                            {log.recipientName} <span className="text-slate-400 font-normal">({log.recipientPhone})</span>
                          </p>
                          <p className="text-slate-400 text-[11px] mt-0.5 line-clamp-2">{log.content}</p>
                          <p className="text-[10px] text-emerald-400 font-medium uppercase mt-1 flex items-center gap-1">
                            <span>✓ Terkirim</span> • {new Date(log.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 text-center py-8">Belum ada log pesan terkirim.</p>
                  )}
                </div>

                <div className="p-3 bg-slate-900/60 rounded-b-xl border-t border-slate-800 text-center">
                  <button
                    onClick={() => setActiveTab('WABOT')}
                    className="text-xs text-emerald-400 font-bold hover:underline cursor-pointer"
                  >
                    LIHAT SEMUA LOG PESAN ({waLogs.length})
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: STOK KAVLING CRUD */}
        {activeTab === 'KAVLING' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-[#0F172A] border border-slate-800">
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Cari ID Unit Kavling..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Filter className="w-3 h-3 text-slate-400" />
                  <select
                    value={selectedBlockFilter}
                    onChange={(e) => setSelectedBlockFilter(e.target.value)}
                    className="w-full sm:w-auto text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 focus:outline-none font-semibold cursor-pointer"
                  >
                    {blockFilterOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="text-xs text-slate-400">
                Menampilkan {units.filter(u => filterUnitByBlock(u, selectedBlockFilter) && u.id.toLowerCase().includes(searchTerm.toLowerCase())).length} unit kavling.
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 overflow-hidden bg-[#0F172A]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 font-bold uppercase">
                    <tr>
                      <th className="p-4">ID Unit</th>
                      <th className="p-4">Luas</th>
                      <th className="p-4">Dimensi</th>
                      <th className="p-4">Harga Jual</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-center">Aksi Quick Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {units
                      .filter(u => filterUnitByBlock(u, selectedBlockFilter) && u.id.toLowerCase().includes(searchTerm.toLowerCase()))
                      .map((u) => (
                        <tr key={u.id} className="hover:bg-slate-800/40">
                          <td className="p-4 font-bold text-white">UNIT {u.id}</td>
                          <td className="p-4">{u.luas} m²</td>
                          <td className="p-4">{u.panjang !== "Khusus" ? `${u.lebar}m x ${u.panjang}m` : 'Khusus'}</td>
                          <td className="p-4 font-bold text-emerald-400">{u.harga}</td>
                          <td className="p-4">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              u.status === 'Tersedia' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              u.status === 'Booking' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                              'bg-slate-800 text-slate-400 border border-slate-700'
                            }`}>
                              {u.status}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              {(['Tersedia', 'Booking', 'Terjual'] as const).map((st) => (
                                <button
                                  key={st}
                                  onClick={() => handleUnitStatusChange(u.id, st)}
                                  className={`px-2.5 py-1 rounded-md text-[10px] font-semibold transition-all cursor-pointer ${
                                    u.status === st
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                                  }`}
                                >
                                  {st}
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: TRANSAKSI */}
        {activeTab === 'TRANSACTIONS' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#0F172A] border border-slate-800">
              <div>
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                  <span>Daftar Transaksi Penjualan Lahan ({filteredTransactions.length} dari {transactions.length} Records)</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Arsipkan data laporan penjualan ke format CSV atau PDF resmi untuk keperluan audit & administrasi.
                </p>
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  onClick={exportTransactionsToCSV}
                  className="flex-1 sm:flex-none px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border border-emerald-500/30 text-emerald-400 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:border-emerald-500"
                  title="Ekspor data transaksi yang difilter ke file CSV (Excel)"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Ekspor CSV</span>
                </button>

                <button
                  onClick={exportTransactionsToPDF}
                  className="flex-1 sm:flex-none px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md hover:shadow-emerald-900/40"
                  title="Cetak & simpan laporan transaksi yang difilter ke format dokumen PDF"
                >
                  <FileText className="w-4 h-4" />
                  <span>Ekspor PDF</span>
                </button>
              </div>
            </div>

            {/* SEARCH & FILTER CONTROLS BAR */}
            <div className="p-4 rounded-xl bg-[#0F172A] border border-slate-800 space-y-3">
              <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
                {/* Search Box */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={transactionSearchTerm}
                    onChange={(e) => setTransactionSearchTerm(e.target.value)}
                    placeholder="Cari nama pembeli, no WA, email, unit ID (misal: G1), atau ID TRX..."
                    className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-medium"
                  />
                  {transactionSearchTerm && (
                    <button
                      onClick={() => setTransactionSearchTerm('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 rounded-md cursor-pointer"
                      title="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Status Dropdown Filter */}
                <div className="flex items-center gap-2 min-w-[220px]">
                  <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <select
                    value={transactionStatusFilter}
                    onChange={(e) => setTransactionStatusFilter(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 cursor-pointer font-semibold"
                  >
                    <option value="ALL">Semua Status Pembayaran</option>
                    <option value="Pending">Pending (Menunggu DP)</option>
                    <option value="DP_Paid">DP_Paid (DP Terverifikasi)</option>
                    <option value="Verified">Verified (Berkas Approved)</option>
                    <option value="Installment_Active">Installment_Active (Cicilan Aktif)</option>
                    <option value="Completed">Completed (LUNAS)</option>
                    <option value="Cancelled">Cancelled (Dibatalkan)</option>
                  </select>
                </div>

                {/* Reset Filters */}
                {(transactionSearchTerm || transactionStatusFilter !== 'ALL') && (
                  <button
                    onClick={() => {
                      setTransactionSearchTerm('');
                      setTransactionStatusFilter('ALL');
                    }}
                    className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reset Filter</span>
                  </button>
                )}
              </div>

              {/* Quick Status Filter Chips */}
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800 text-[11px]">
                <span className="text-slate-400 font-medium mr-1">Filter Cepat Status:</span>
                {[
                  { label: 'Semua', value: 'ALL' },
                  { label: 'Pending', value: 'Pending' },
                  { label: 'DP Terverifikasi', value: 'DP_Paid' },
                  { label: 'Verified', value: 'Verified' },
                  { label: 'Cicilan Aktif', value: 'Installment_Active' },
                  { label: 'LUNAS', value: 'Completed' },
                  { label: 'Dibatalkan', value: 'Cancelled' }
                ].map((chip) => {
                  const count = chip.value === 'ALL' 
                    ? transactions.length 
                    : transactions.filter(t => t.status === chip.value).length;

                  return (
                    <button
                      key={chip.value}
                      onClick={() => setTransactionStatusFilter(chip.value)}
                      className={`px-2.5 py-1 rounded-lg font-bold border transition-all cursor-pointer ${
                        transactionStatusFilter === chip.value
                          ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                          : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      {chip.label} <span className="opacity-75">({count})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300">
              💡 Mengubah status transaksi di bawah ini otomatis akan memicu pengiriman pesan WhatsApp Notifikasi ke nomor pembeli.
            </div>

            <div className="rounded-xl border border-slate-800 overflow-hidden bg-[#0F172A]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 font-bold uppercase">
                    <tr>
                      <th className="p-4">ID TRX</th>
                      <th className="p-4">Unit</th>
                      <th className="p-4">Pelanggan & WA</th>
                      <th className="p-4">Nilai DP</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-center">Update Status & Trigger WA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {filteredTransactions.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-slate-400">
                          <div className="max-w-md mx-auto space-y-2">
                            <p className="font-bold text-sm text-slate-300">
                              Tidak ada transaksi yang cocok dengan pencarian/filter
                            </p>
                            <p className="text-xs text-slate-500">
                              Kata kunci "{transactionSearchTerm}" atau filter status "{transactionStatusFilter}" tidak menemukan hasil.
                            </p>
                            <button
                              onClick={() => {
                                setTransactionSearchTerm('');
                                setTransactionStatusFilter('ALL');
                              }}
                              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors mt-2"
                            >
                              Reset Pencarian & Filter
                            </button>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredTransactions.map((trx) => (
                        <tr key={trx.id} className="hover:bg-slate-800/40">
                          <td className="p-4 font-mono font-bold text-indigo-400">{trx.id}</td>
                          <td className="p-4 font-bold text-white">UNIT {trx.unitId}</td>
                          <td className="p-4">
                            <div className="font-bold text-white">{trx.buyerName}</div>
                            <div className="text-slate-400 text-[11px]">{trx.buyerPhone}</div>
                          </td>
                          <td className="p-4 font-bold text-emerald-400">
                            Rp {trx.dpAmount.toLocaleString('id-ID')}
                          </td>
                          <td className="p-4">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                              {trx.status}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <select
                              value={trx.status}
                              onChange={(e) => handleTransactionStatusChange(trx.id, e.target.value as any)}
                              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 cursor-pointer font-medium"
                            >
                              <option value="Pending">Pending (Menunggu DP)</option>
                              <option value="DP_Paid">DP_Paid (DP Terverifikasi)</option>
                              <option value="Verified">Verified (Berkas Legal Approved)</option>
                              <option value="Installment_Active">Installment_Active (Cicilan Aktif)</option>
                              <option value="Completed">Completed (LUNAS)</option>
                              <option value="Cancelled">Cancelled (Dibatalkan)</option>
                            </select>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: WABOT LOGS & AUTOMATION CONTROL */}
        {activeTab === 'WABOT' && (
          <div className="space-y-6">
            {/* WABot Status Overview Header */}
            <div className="p-5 rounded-2xl bg-[#0F172A] border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                    <span>Sari - WhatsApp AI Bot Auto-Responder</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      ONLINE 24/7
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Bot WhatsApp otomatis membalas inquiry calon pembeli, mengecek stok unit, simulasi angsuran, dan mengirimkan notifikasi status transaksi real-time.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 font-bold flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>Total {waLogs.length} Log Pesan Terkirim</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Form Manual Message & Quick Templates */}
              <div className="p-6 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-4">
                <h3 className="font-extrabold text-white text-sm flex items-center gap-2">
                  <Send className="w-4 h-4 text-emerald-400" />
                  <span>Kirim Pesan WA & Template Instant</span>
                </h3>

                {/* Quick Template Selector Buttons */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase block">
                      Pilih Template Pesan Cepat:
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowAddTemplateModal(true)}
                      className="text-[10px] font-bold text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Buat Draf</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] max-h-44 overflow-y-auto pr-1 scrollbar-thin">
                    {waTemplates.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => handleApplyTemplate(tpl.content)}
                        className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-left cursor-pointer transition-colors flex flex-col justify-between"
                        title={tpl.content}
                      >
                        <span className="font-bold truncate text-white">{tpl.title}</span>
                        <span className="text-[9px] text-emerald-400/80 mt-0.5">{tpl.category}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleSendWABroadcast} className="space-y-3 pt-2 border-t border-slate-800">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                      Nomor WhatsApp Tujuan
                    </label>
                    <input
                      type="tel"
                      required
                      value={selectedPhone}
                      onChange={(e) => setSelectedPhone(e.target.value)}
                      placeholder="Contoh: 081234567890"
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                      Nama Penerima
                    </label>
                    <input
                      type="text"
                      required
                      value={selectedName}
                      onChange={(e) => setSelectedName(e.target.value)}
                      placeholder="Nama Pelanggan"
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                      Isi Pesan WhatsApp
                    </label>
                    <textarea
                      rows={5}
                      required
                      placeholder="Tuliskan isi pesan..."
                      value={broadCastMsg}
                      onChange={(e) => setBroadCastMsg(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500 font-medium"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSendingWA}
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-md"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSendingWA ? 'Mengarahkan ke WA...' : 'Buka & Kirim Pesan WA'}</span>
                  </button>
                </form>
              </div>

              {/* Logs Stream & Filters */}
              <div className="lg:col-span-2 p-6 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-extrabold text-white text-sm flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-emerald-400" />
                      <span>Log Riwayat Pesan WhatsApp ({waLogs.length})</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Sistem mencatat seluruh pesan otomatis bot dan notifikasi transaksi yang dikirimkan.
                    </p>
                  </div>
                </div>

                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                  {waLogs.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 text-xs">
                      Belum ada log pesan WhatsApp terdeteksi.
                    </div>
                  ) : (
                    waLogs.map((log) => (
                      <div key={log.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs hover:border-slate-700 transition-colors">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-emerald-400">{log.recipientName}</span>
                            <span className="text-slate-400 text-[11px]">({log.recipientPhone})</span>
                            {log.unitId && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-amber-400 border border-slate-700">
                                UNIT {log.unitId}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-extrabold border border-emerald-500/20">
                            {log.messageType}
                          </span>
                        </div>
                        <p className="text-slate-200 leading-relaxed font-sans mb-2 whitespace-pre-wrap bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                          {log.content}
                        </p>
                        <div className="flex items-center justify-between text-[10px] text-slate-500">
                          <span>Status: <strong className="text-emerald-400">{log.status}</strong></span>
                          <span>{new Date(log.timestamp).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* DEDICATED TEMPLATE MANAGEMENT SECTION */}
            <div className="p-6 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-5">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl">
                    <Bookmark className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                      <span>Penyimpanan Draf & Template Pesan WhatsApp</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {waTemplates.length} Template
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Kelola draf pesan standar untuk notifikasi, promo, tagihan, dan survey agar bisa digunakan kembali dengan 1-klik.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShowAddTemplateModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Template Draf Baru</span>
                </button>
              </div>

              {/* Search & Filter Bar for Templates */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                {/* Category Chips */}
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="text-slate-400 text-[11px] font-medium mr-1 flex items-center gap-1">
                    <Tag className="w-3 h-3 text-slate-400" /> Kategori:
                  </span>
                  {['ALL', 'Sapaan', 'Survey', 'Verifikasi', 'Promo', 'Follow-up', 'Custom'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setTplCategoryFilter(cat)}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer border ${
                        tplCategoryFilter === cat
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      {cat === 'ALL' ? 'Semua Kategori' : cat}
                    </button>
                  ))}
                </div>

                {/* Template Search Box */}
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={tplSearchTerm}
                    onChange={(e) => setTplSearchTerm(e.target.value)}
                    placeholder="Cari judul/isi template..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-medium"
                  />
                </div>
              </div>

              {/* Template Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {waTemplates
                  .filter((tpl) => {
                    const matchesCategory = tplCategoryFilter === 'ALL' || tpl.category === tplCategoryFilter;
                    const q = tplSearchTerm.toLowerCase().trim();
                    const matchesSearch = !q || tpl.title.toLowerCase().includes(q) || tpl.content.toLowerCase().includes(q);
                    return matchesCategory && matchesSearch;
                  })
                  .map((tpl) => {
                    const isCopied = copiedTplId === tpl.id;
                    const previewText = tpl.content.replace(/{nama}/g, selectedName || 'Pelanggan');

                    return (
                      <div
                        key={tpl.id}
                        className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-3 hover:border-slate-700 transition-all group"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                              tpl.category === 'Sapaan' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              tpl.category === 'Survey' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' :
                              tpl.category === 'Verifikasi' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                              tpl.category === 'Promo' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                              tpl.category === 'Follow-up' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                              'bg-slate-800 text-slate-300 border border-slate-700'
                            }`}>
                              {tpl.category}
                            </span>
                            <span className="text-[9px] text-slate-500 font-medium">
                              {tpl.isDefault ? 'Standard System' : 'Custom Draf Admin'}
                            </span>
                          </div>

                          <h4 className="font-extrabold text-white text-sm mb-2 group-hover:text-emerald-400 transition-colors">
                            {tpl.title}
                          </h4>

                          <p className="text-xs text-slate-300 bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 leading-relaxed font-sans whitespace-pre-wrap max-h-36 overflow-y-auto scrollbar-thin">
                            {previewText}
                          </p>
                        </div>

                        {/* Action Toolbar */}
                        <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-1.5 text-xs">
                          <button
                            onClick={() => handleApplyTemplate(tpl.content)}
                            className="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white font-bold border border-emerald-500/30 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                            title="Gunakan draf ini di Form Pengiriman WA"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Gunakan</span>
                          </button>

                          <button
                            onClick={() => handleCopyTemplateText(tpl.id, tpl.content)}
                            className="py-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold border border-slate-700 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                            title="Salin isi pesan ke clipboard"
                          >
                            {isCopied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{isCopied ? 'Tersalin' : 'Salin'}</span>
                          </button>

                          {!tpl.isDefault && (
                            <button
                              onClick={() => handleDeleteCustomTemplate(tpl.id)}
                              className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20 transition-colors cursor-pointer"
                              title="Hapus template draf ini"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODAL: TAMBAH TEMPLATE DRAF BARU */}
      {showAddTemplateModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0F172A] border-2 border-slate-800 rounded-2xl p-6 text-white shadow-2xl animate-in zoom-in-95 duration-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-emerald-400" />
                <span>Tambah Template Draf WhatsApp</span>
              </h3>
              <button
                onClick={() => setShowAddTemplateModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomTemplate} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Judul Template Draf <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newTplTitle}
                  onChange={(e) => setNewTplTitle(e.target.value)}
                  placeholder="Contoh: Undangan Puncak Promo Akhir Bulan"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500 font-medium"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Kategori Template
                </label>
                <select
                  value={newTplCategory}
                  onChange={(e) => setNewTplCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500 font-medium cursor-pointer"
                >
                  <option value="Sapaan">Sapaan & Konsultasi</option>
                  <option value="Survey">Undangan Survey Lokasi</option>
                  <option value="Verifikasi">Verifikasi & Legalitas</option>
                  <option value="Promo">Promo & Diskon</option>
                  <option value="Follow-up">Follow-up & Reminders</option>
                  <option value="Custom">Custom Lainnya</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Isi Pesan Template <span className="text-rose-400">*</span>
                </label>
                <textarea
                  rows={5}
                  required
                  value={newTplContent}
                  onChange={(e) => setNewTplContent(e.target.value)}
                  placeholder="Tuliskan isi draf pesan... Gunakan tag {nama} untuk otomatis mengganti dengan Nama Penerima."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500 font-medium"
                />
                <p className="text-[11px] text-emerald-400 mt-1 font-medium">
                  💡 Tip: Sisipkan tag <code className="bg-slate-800 px-1 py-0.5 rounded text-amber-400">{`{nama}`}</code> di mana saja untuk menyapa pembeli secara personal.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddTemplateModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer transition-colors shadow-md flex items-center gap-1.5"
                >
                  <Bookmark className="w-4 h-4" />
                  <span>Simpan Template Draf</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
