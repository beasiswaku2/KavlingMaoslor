import React from 'react';
import { Play, MapPin, ExternalLink, Navigation, Compass, CheckCircle2 } from 'lucide-react';

export const VideoLocationSection: React.FC = () => {
  return (
    <section id="video" className="py-12 md:py-20 bg-[#0B0F19] border-t border-slate-800 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-3 border border-emerald-500/20 shadow-sm">
            <Navigation className="w-3.5 h-3.5" />
            <span>Dokumentasi Video Drone & Peta Lokasi</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white mb-2 tracking-tight">
            Lihat Kondisi Lokasi & Akses
          </h2>
          <p className="text-slate-400 text-sm md:text-base max-w-2xl mx-auto">
            Video udara lokasi kavling kebun Maoslor dan peta akses strategis dekat jalan desa & fasilitas umum.
          </p>
        </div>

        {/* Video & Maps Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Drone Video Shot 1 */}
          <div className="rounded-xl bg-[#0F172A] border border-slate-800 overflow-hidden hover:border-slate-700 transition-all flex flex-col shadow-sm">
            <div 
              onClick={() => window.open('https://youtu.be/KAiCPSpSv00', '_blank')}
              className="relative aspect-video bg-slate-900 cursor-pointer group overflow-hidden"
            >
              <img 
                src="https://img.youtube.com/vi/KAiCPSpSv00/maxresdefault.jpg" 
                alt="Video Drone Bidang 1 Kavling Maoslor" 
                className="w-full h-full object-cover opacity-80 group-hover:scale-105 group-hover:opacity-100 transition-all duration-500"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-emerald-600/90 text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </div>
              </div>
            </div>
            <div className="p-5">
              <h3 className="font-bold text-white text-base mb-1">Video Drone Bidang 1 (24 Unit)</h3>
              <p className="text-xs text-slate-400">
                Tampilan aerial lokasi kavling bidang 1 dengan patok kavling yang rapi dan siap garap.
              </p>
            </div>
          </div>

          {/* Drone Video Shot 2 */}
          <div className="rounded-xl bg-[#0F172A] border border-slate-800 overflow-hidden hover:border-slate-700 transition-all flex flex-col shadow-sm">
            <div 
              onClick={() => window.open('https://youtu.be/su2vp0U5IAU', '_blank')}
              className="relative aspect-video bg-slate-900 cursor-pointer group overflow-hidden"
            >
              <img 
                src="https://img.youtube.com/vi/su2vp0U5IAU/maxresdefault.jpg" 
                alt="Video Drone Bidang 2 Kavling Maoslor" 
                className="w-full h-full object-cover opacity-80 group-hover:scale-105 group-hover:opacity-100 transition-all duration-500"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-emerald-600/90 text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </div>
              </div>
            </div>
            <div className="p-5">
              <h3 className="font-bold text-white text-base mb-1">Video Drone Bidang 2 (16 Unit)</h3>
              <p className="text-xs text-slate-400">
                Tampilan aerial bidang 2 dekat akses jalan utama desa dengan pemandangan terbuka.
              </p>
            </div>
          </div>

          {/* Interactive Google Map Link & Info */}
          <div className="rounded-xl bg-[#0F172A] border border-slate-800 p-6 flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs uppercase tracking-wider mb-3">
                <MapPin className="w-4 h-4" />
                <span>Peta Google Maps & Fasilitas</span>
              </div>
              <h3 className="text-xl font-extrabold text-white mb-2 tracking-tight">
                Aksesibilitas Terjangkau
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Berlokasi strategis di Maoslor, Cilacap (-7.592451, 109.142820). Dekat fasilitas penting masyarakat:
              </p>

              <ul className="space-y-2 text-xs text-slate-300 mb-6">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>3 Menit dari Jalan Utama Desa Maoslor</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>5 Menit ke Pasar & Stasiun Maos</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>15 Menit ke Pusat Kota Cilacap</span>
                </li>
              </ul>
            </div>

            <a
              href="https://maps.google.com/?q=-7.592451,109.142820"
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Buka Petunjuk Arah di Google Maps</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
