import React, { useState } from 'react';
import { Building2, LayoutDashboard, Menu, X, Sparkles, MessageSquare, PhoneCall } from 'lucide-react';

interface NavbarProps {
  currentMode: 'LANDING' | 'ADMIN';
  setCurrentMode: (mode: 'LANDING' | 'ADMIN') => void;
  onOpenWABot: () => void;
  availableCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentMode,
  setCurrentMode,
  onOpenWABot,
  availableCount
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-4 py-3 md:px-8 transition-all duration-300 bg-[#0F172A]/90 backdrop-blur-md border-b border-slate-800 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand */}
        <div 
          onClick={() => setCurrentMode('LANDING')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-lg bg-emerald-500 text-white font-bold flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            K
          </div>
          <div>
            <span className="font-extrabold text-lg md:text-xl tracking-tight text-white flex items-center gap-1.5">
              KavlingPro <span className="text-emerald-400 font-semibold text-sm">Maoslor</span>
            </span>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Stock Real-time ({availableCount} Unit Tersedia)</span>
            </div>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <div className="hidden lg:flex items-center gap-6 text-xs font-semibold tracking-wide text-slate-300">
          {currentMode === 'LANDING' ? (
            <>
              <a href="#home" className="hover:text-emerald-400 transition-colors">Home</a>
              <a href="#denah" className="hover:text-emerald-400 transition-colors">Denah 3D</a>
              <a href="#harga" className="hover:text-emerald-400 transition-colors">Harga & Stok</a>
              <a href="#video" className="hover:text-emerald-400 transition-colors">Video & Lokasi</a>
              <a href="#faq" className="hover:text-emerald-400 transition-colors">FAQ</a>
              <a href="#kontak" className="hover:text-emerald-400 transition-colors">Kontak</a>
            </>
          ) : (
            <span className="text-emerald-400 font-semibold px-3 py-1 bg-emerald-500/10 rounded-full border border-emerald-500/20 text-xs">
              Control Panel & WABot Dashboard
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={onOpenWABot}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-emerald-400" />
            <span>Sari WABot</span>
          </button>

          <button
            onClick={() => setCurrentMode(currentMode === 'LANDING' ? 'ADMIN' : 'LANDING')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-sm ${
              currentMode === 'ADMIN'
                ? 'bg-slate-800 text-white border border-slate-700 hover:bg-slate-700'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
          >
            {currentMode === 'LANDING' ? (
              <>
                <LayoutDashboard className="w-4 h-4" />
                <span>Admin Control</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Lihat Landing Page</span>
              </>
            )}
          </button>
        </div>

        {/* Mobile Hamburger */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={onOpenWABot}
            className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
          >
            <MessageSquare className="w-5 h-5" />
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-300 hover:text-white"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-3 pt-3 border-t border-slate-800 flex flex-col gap-2 pb-2 text-sm text-slate-200">
          {currentMode === 'LANDING' && (
            <>
              <a 
                href="#home" 
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 px-3 text-slate-300 hover:text-emerald-400"
              >
                Home
              </a>
              <a 
                href="#denah" 
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 px-3 text-slate-300 hover:text-emerald-400"
              >
                Denah 3D Interaktif
              </a>
              <a 
                href="#harga" 
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 px-3 text-slate-300 hover:text-emerald-400"
              >
                Daftar Harga & Stok Real-time
              </a>
              <a 
                href="#video" 
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 px-3 text-slate-300 hover:text-emerald-400"
              >
                Video Drone & Lokasi
              </a>
              <a 
                href="#faq" 
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 px-3 text-slate-300 hover:text-emerald-400"
              >
                FAQ
              </a>
            </>
          )}

          <div className="flex flex-col gap-2 pt-2 border-t border-slate-800">
            <button
              onClick={() => {
                setCurrentMode(currentMode === 'LANDING' ? 'ADMIN' : 'LANDING');
                setMobileMenuOpen(false);
              }}
              className="w-full py-2.5 rounded-lg bg-emerald-600 text-white font-semibold text-center flex items-center justify-center gap-2"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>{currentMode === 'LANDING' ? 'Buka Admin Dashboard' : 'Kembali ke Landing Page'}</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};
