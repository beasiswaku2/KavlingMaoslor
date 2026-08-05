/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { KavlingUnit, Transaction, WABotLog } from './types/kavling';
import { INITIAL_KAVLING_DATA, MARKETING_INFO } from './data/initialKavlingData';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { Denah3D } from './components/Denah3D';
import { TableKavling } from './components/TableKavling';
import { SimulasiModal } from './components/SimulasiModal';
import { WaitingListModal } from './components/WaitingListModal';
import { PaymentModal } from './components/PaymentModal';
import { WABotWidget } from './components/WABotWidget';
import { AdminDashboard } from './components/AdminDashboard';
import { VideoLocationSection } from './components/VideoLocationSection';
import { FAQSection } from './components/FAQSection';
import { GoogleAppsScriptGuideModal } from './components/GoogleAppsScriptGuideModal';
import { PhoneCall, MessageSquare, MapPin, Building2, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [currentMode, setCurrentMode] = useState<'LANDING' | 'ADMIN'>('LANDING');
  const [units, setUnits] = useState<KavlingUnit[]>(INITIAL_KAVLING_DATA);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [waLogs, setWaLogs] = useState<WABotLog[]>([]);
  const [stats, setStats] = useState<any>({});

  // Modals state
  const [simulasiUnit, setSimulasiUnit] = useState<KavlingUnit | null>(null);
  const [waitingUnit, setWaitingUnit] = useState<KavlingUnit | null>(null);
  const [paymentUnit, setPaymentUnit] = useState<KavlingUnit | null>(null);
  const [paymentTenor, setPaymentTenor] = useState<12 | 24 | 36>(36);
  const [isWABotOpen, setIsWABotOpen] = useState(false);
  const [isGASGuideOpen, setIsGASGuideOpen] = useState(false);

  // Load Data from Backend Express Server
  const loadBackendData = async () => {
    try {
      const [resKavling, resTrx, resLogs, resStats] = await Promise.all([
        fetch('/api/kavling').then(r => r.json()),
        fetch('/api/transactions').then(r => r.json()),
        fetch('/api/wabot/logs').then(r => r.json()),
        fetch('/api/admin/stats').then(r => r.json())
      ]);

      if (resKavling.success) setUnits(resKavling.data);
      if (resTrx.success) setTransactions(resTrx.data);
      if (resLogs.success) setWaLogs(resLogs.data);
      if (resStats.success) setStats(resStats.stats);
    } catch (err) {
      console.warn('Backend API fetch error, using local state fallback:', err);
    }
  };

  useEffect(() => {
    loadBackendData();
  }, []);

  // Handler Actions
  const handleUpdateUnitStatus = async (unitId: string, status: KavlingUnit['status']) => {
    try {
      const res = await fetch(`/api/kavling/${unitId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      }).then(r => r.json());

      if (res.success) {
        await loadBackendData();
      }
    } catch (err) {
      // Local fallback
      setUnits(prev => prev.map(u => u.id === unitId ? { ...u, status } : u));
    }
  };

  const handleUpdateTransactionStatus = async (trxId: string, status: Transaction['status']) => {
    try {
      const res = await fetch(`/api/transactions/${trxId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      }).then(r => r.json());

      if (res.success) {
        await loadBackendData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendWAMessage = async (phone: string, name: string, message: string) => {
    try {
      await fetch('/api/wabot/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipientPhone: phone, recipientName: name, message })
      });
      await loadBackendData();
      // Redirect to actual WhatsApp web/app link
      const encoded = encodeURIComponent(message);
      window.open(`https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${encoded}`, '_blank');
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitWaitingList = async (unitId: string, nama: string, email: string, whatsapp: string) => {
    try {
      await fetch('/api/waiting-list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ unitId, nama, email, whatsapp })
      });
      await loadBackendData();
    } catch (err) {
      console.error(err);
    }
  };

  const handlePaymentSuccess = async (paymentData: any) => {
    try {
      // Create new transaction
      const trxRes = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentData)
      }).then(r => r.json());

      if (trxRes.success) {
        // Verify Payment
        await fetch('/api/payment/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transactionId: trxRes.transaction.id,
            method: paymentData.paymentMethod
          })
        });
        await loadBackendData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Stock Counter Derived
  const availableCount = units.filter(u => u.status === 'Tersedia').length;
  const bookingCount = units.filter(u => u.status === 'Booking').length;
  const terjualCount = units.filter(u => u.status === 'Terjual').length;

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 font-sans antialiased selection:bg-emerald-500 selection:text-black">
      {/* Navbar Header */}
      <Navbar
        currentMode={currentMode}
        setCurrentMode={setCurrentMode}
        onOpenWABot={() => setIsWABotOpen(true)}
        availableCount={availableCount}
      />

      {/* Mode View Controller */}
      {currentMode === 'LANDING' ? (
        <main>
          {/* Hero Section */}
          <HeroSection
            stats={{
              total: units.length,
              tersedia: availableCount,
              booking: bookingCount,
              terjual: terjualCount
            }}
            onOpenSimulasi={() => setSimulasiUnit(units.find(u => u.status === 'Tersedia') || units[0])}
            onOpenWABot={() => setIsWABotOpen(true)}
          />

          {/* Denah 3D Section */}
          <Denah3D
            kavlingUnits={units}
            onSelectUnit={(unit) => {
              if (unit.status === 'Tersedia') setSimulasiUnit(unit);
              else if (unit.status === 'Booking') setWaitingUnit(unit);
              else alert(`Unit ${unit.id} sudah Terjual.`);
            }}
          />

          {/* Table List & PDF Generator Section */}
          <TableKavling
            units={units}
            onOpenSimulasi={(unit) => setSimulasiUnit(unit)}
            onOpenWaitingList={(unit) => setWaitingUnit(unit)}
          />

          {/* Drone Video & Maps Location Section */}
          <VideoLocationSection />

          {/* FAQ Accordion Section */}
          <FAQSection />

          {/* Footer */}
          <footer id="kontak" className="py-12 bg-[#0F172A] border-t border-slate-800 text-slate-400 text-xs">
            <div className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              <div>
                <h3 className="text-white font-extrabold text-base mb-2 tracking-tight">KAVLING KEBUN MAOSLOR</h3>
                <p className="leading-relaxed">
                  Investasi tanah kavling kebun hidroponik produktif di Maos, Cilacap, Jawa Tengah. Cicilan ringan langsung ke developer.
                </p>
              </div>

              <div>
                <h4 className="text-white font-bold text-sm mb-2">Kontak Pemasaran Resmi</h4>
                <p className="text-emerald-400 font-bold mb-1">{MARKETING_INFO.nama}</p>
                <p className="mb-1">WhatsApp: {MARKETING_INFO.formattedPhone}</p>
                <p>Email: {MARKETING_INFO.email}</p>
              </div>

              <div>
                <h4 className="text-white font-bold text-sm mb-2">Sistem Notifikasi WABot</h4>
                <p className="leading-relaxed">
                  Didukung oleh WABot & sistem pembayaran otomatis real-time. Dapatkan kabar status transaksi Anda secara berkala via WhatsApp.
                </p>
              </div>
            </div>

            <div className="text-center pt-8 border-t border-slate-800 text-[11px] text-slate-500">
              &copy; {new Date().getFullYear()} Kavling Kebun Maoslor Cilacap. All rights reserved.
            </div>
          </footer>
        </main>
      ) : (
        /* Admin Dashboard View */
        <AdminDashboard
          units={units}
          transactions={transactions}
          waLogs={waLogs}
          stats={stats}
          onUpdateUnitStatus={handleUpdateUnitStatus}
          onUpdateTransactionStatus={handleUpdateTransactionStatus}
          onSendWAMessage={handleSendWAMessage}
          onOpenGASGuide={() => setIsGASGuideOpen(true)}
          onRefreshData={loadBackendData}
        />
      )}

      {/* Floating WABot Trigger Button */}
      {!isWABotOpen && currentMode === 'LANDING' && (
        <button
          onClick={() => setIsWABotOpen(true)}
          className="fixed bottom-5 right-5 z-40 p-3.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg transition-all cursor-pointer flex items-center justify-center group"
          title="Tanya WABot Sari"
        >
          <MessageSquare className="w-5 h-5" />
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs group-hover:ml-2 whitespace-nowrap text-xs font-semibold transition-all duration-300">
            Sari WABot Properti
          </span>
        </button>
      )}

      {/* MODALS */}
      {simulasiUnit && (
        <SimulasiModal
          unit={simulasiUnit}
          onClose={() => setSimulasiUnit(null)}
          onProceedToPayment={(unit, tenor) => {
            setPaymentUnit(unit);
            setPaymentTenor(tenor);
            setSimulasiUnit(null);
          }}
        />
      )}

      {waitingUnit && (
        <WaitingListModal
          unit={waitingUnit}
          onClose={() => setWaitingUnit(null)}
          onSubmitWaitingList={handleSubmitWaitingList}
        />
      )}

      {paymentUnit && (
        <PaymentModal
          unit={paymentUnit}
          tenorMonths={paymentTenor}
          onClose={() => setPaymentUnit(null)}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}

      <WABotWidget
        units={units}
        isOpen={isWABotOpen}
        onClose={() => setIsWABotOpen(false)}
        onSelectUnitSimulasi={(unit) => {
          setIsWABotOpen(false);
          setSimulasiUnit(unit);
        }}
      />

      <GoogleAppsScriptGuideModal
        isOpen={isGASGuideOpen}
        onClose={() => setIsGASGuideOpen(false)}
        sheetsUrl="https://docs.google.com/spreadsheets/d/1WT2PV3NgD-irTMwl_TmMsek7_Gm-Gn3T_MAOSLOR/edit"
      />
    </div>
  );
}
