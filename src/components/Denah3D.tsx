import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { KavlingUnit } from '../types/kavling';
import { Compass, Info, Box, Map, X, CheckCircle2, Filter } from 'lucide-react';

interface Denah3DProps {
  kavlingUnits: KavlingUnit[];
  onSelectUnit: (unit: KavlingUnit) => void;
  selectedBlockFilter?: string;
  isAdminMode?: boolean;
  onUpdateUnitStatus?: (unitId: string, status: KavlingUnit['status']) => void;
  title?: string;
  subtitle?: string;
  hideHeader?: boolean;
}

export const Denah3D: React.FC<Denah3DProps> = ({
  kavlingUnits,
  onSelectUnit,
  selectedBlockFilter = 'ALL',
  isAdminMode = false,
  onUpdateUnitStatus,
  title,
  subtitle,
  hideHeader = false
}) => {
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [hoveredUnit, setHoveredUnit] = useState<KavlingUnit | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [adminSelectedUnit, setAdminSelectedUnit] = useState<KavlingUnit | null>(null);

  // Quick lookup helper
  const getUnit = (id: string): KavlingUnit => {
    return kavlingUnits.find(u => u.id === id) || {
      id,
      luas: 145,
      panjang: 14.5,
      lebar: 10,
      harga: 'Rp 50.000.000',
      hargaNumber: 50000000,
      status: 'Tersedia'
    };
  };

  // Block matching helper
  const isMatchBlock = (id: string) => {
    if (!selectedBlockFilter || selectedBlockFilter === 'ALL') return true;
    if (selectedBlockFilter === 'P') return id === 'P';
    return id.startsWith(selectedBlockFilter);
  };

  // Row mappings based on reference picture
  const topRowIds = ['A3', 'B3', 'C3', 'D3', 'E3', 'F3', 'G2', 'H2', 'I2', 'J2', 'K2', 'L2', 'M2', 'N2', 'O2'];
  const midRowIds = ['A2', 'B2', 'C2', 'D2', 'E2', 'F2', 'G1', 'H1', 'I1', 'J1', 'K1', 'L1', 'M1', 'N1', 'O1'];
  const botRowIds = ['A1', 'B1', 'C1', 'D1', 'E1', 'F1'];

  // Status Colors Mapping
  const getStatusFill = (status: string) => {
    switch (status) {
      case 'Tersedia': return { top: '#16a34a', side: '#14532d', text: '#ffffff' };
      case 'Booking': return { top: '#eab308', side: '#a16207', text: '#000000' };
      case 'Terjual': return { top: '#ef4444', side: '#b91c1c', text: '#ffffff' };
      default: return { top: '#16a34a', side: '#14532d', text: '#ffffff' };
    }
  };

  // Three.js 3D View logic
  useEffect(() => {
    if (viewMode !== '3d' || !containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06090d);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    const isMobile = window.innerWidth < 768;
    camera.position.set(0, isMobile ? 42 : 32, isMobile ? 22 : 16);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2.2;
    controls.minDistance = 10;
    controls.maxDistance = 60;

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(20, 40, 20);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // Ground Plane
    const groundGeo = new THREE.PlaneGeometry(60, 40);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x080d0a, roughness: 0.8 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    scene.add(ground);

    // Add Roads
    const addRoad = (x: number, z: number, w: number, d: number, rot: number, name: string) => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#4f75e2';
        ctx.fillRect(0, 0, 512, 64);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(name, 256, 40);
      }
      const tex = new THREE.CanvasTexture(canvas);
      const roadMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
      );
      roadMesh.position.set(x, 0.02, z);
      roadMesh.rotation.x = -Math.PI / 2;
      roadMesh.rotation.z = rot;
      scene.add(roadMesh);
    };

    // Vertical Road (Left) & Horizontal Road (Bottom)
    addRoad(-11, -1, 16, 2.0, Math.PI / 2, "J A L A N   D E S A");
    addRoad(-4, 6.5, 18, 2.0, -Math.PI / 16, "J A L A N   D E S A");

    const makeUnitLabel = (text: string, colorHex: string) => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = colorHex;
        ctx.fillRect(0, 0, 256, 256);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 90px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, 128, 128);
      }
      return new THREE.CanvasTexture(canvas);
    };

    const statusColors3D: Record<string, number> = {
      Tersedia: 0x16a34a,
      Booking: 0xeab308,
      Terjual: 0xef4444,
    };

    const plots: THREE.Mesh[] = [];

    kavlingUnits.forEach((unit) => {
      const colorHexStr = unit.status === 'Tersedia' ? '#16a34a' : (unit.status === 'Booking' ? '#eab308' : '#ef4444');
      const topTex = makeUnitLabel(unit.id, colorHexStr);
      const sideMat = new THREE.MeshStandardMaterial({ color: statusColors3D[unit.status] || 0x16a34a });
      const topMat = new THREE.MeshStandardMaterial({ map: topTex });

      let col = 0;
      let row = 0;

      if (topRowIds.includes(unit.id)) {
        row = 0;
        col = topRowIds.indexOf(unit.id);
      } else if (midRowIds.includes(unit.id)) {
        row = 1;
        col = midRowIds.indexOf(unit.id);
      } else if (botRowIds.includes(unit.id)) {
        row = 2;
        col = botRowIds.indexOf(unit.id);
      } else {
        row = 3;
        col = 3.5; // Lot P
      }

      let x = -9.2 + (col * 1.3);
      let z = -6.5 + (row * 3.2);
      let w = 1.1;
      let d = 2.4;

      if (row === 3) {
        w = 2.2;
        d = 2.8;
      }

      const geo = new THREE.BoxGeometry(w, 0.4, d);
      const mesh = new THREE.Mesh(geo, [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
      mesh.position.set(x, 0.2, z);
      mesh.userData = unit;
      scene.add(mesh);
      plots.push(mesh);
    });

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let hoveredMesh: THREE.Mesh | null = null;

    const handlePointerMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / container.clientWidth) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / container.clientHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(plots);

      if (intersects.length > 0) {
        const obj = intersects[0].object as THREE.Mesh;
        if (hoveredMesh !== obj) {
          if (hoveredMesh) hoveredMesh.scale.set(1, 1, 1);
          hoveredMesh = obj;
          obj.scale.set(1.08, 1.8, 1.08);
        }
        setHoveredUnit(obj.userData as KavlingUnit);
        setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
        container.style.cursor = 'pointer';
      } else {
        if (hoveredMesh) {
          hoveredMesh.scale.set(1, 1, 1);
          hoveredMesh = null;
        }
        setHoveredUnit(null);
        container.style.cursor = 'default';
      }
    };

    const handleClick = () => {
      if (hoveredMesh) {
        const unit = hoveredMesh.userData as KavlingUnit;
        onSelectUnit(unit);
      }
    };

    const domElem = renderer.domElement;
    domElem.addEventListener('mousemove', handlePointerMove);
    domElem.addEventListener('click', handleClick);

    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!containerRef.current) return;
      const newWidth = containerRef.current.clientWidth;
      const newHeight = containerRef.current.clientHeight || 500;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animationFrameId);
      domElem.removeEventListener('mousemove', handlePointerMove);
      domElem.removeEventListener('click', handleClick);
      resizeObserver.disconnect();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [kavlingUnits, viewMode]);

  // Render a 3D Block item for 2D Siteplan SVG
  const renderSvgBlock = (
    id: string,
    x: number,
    y: number,
    w: number = 25,
    h: number = 46
  ) => {
    const unit = getUnit(id);
    const colors = getStatusFill(unit.status);
    const isHovered = hoveredUnit?.id === id;
    const isMatched = isMatchBlock(id);

    return (
      <g
        key={id}
        className="cursor-pointer transition-all duration-200"
        opacity={isMatched ? 1 : 0.25}
        onMouseEnter={(e) => {
          setHoveredUnit(unit);
          const rect = e.currentTarget.getBoundingClientRect();
          const parentRect = e.currentTarget.closest('svg')?.getBoundingClientRect();
          if (parentRect) {
            setTooltipPos({
              x: rect.left - parentRect.left + rect.width / 2,
              y: rect.top - parentRect.top,
            });
          }
        }}
        onMouseLeave={() => setHoveredUnit(null)}
        onClick={() => {
          if (isAdminMode) {
            setAdminSelectedUnit(unit);
          } else {
            onSelectUnit(unit);
          }
        }}
        transform={isHovered ? `translate(${x - 2}, ${y - 4}) scale(1.08)` : `translate(${x}, ${y})`}
      >
        {/* 3D Side Depth Shadow */}
        <rect
          x={2}
          y={3}
          width={w}
          height={h}
          rx={4}
          fill={colors.side}
          opacity={0.9}
        />
        {/* Top Face */}
        <rect
          x={0}
          y={0}
          width={w}
          height={h}
          rx={4}
          fill={colors.top}
          stroke={isHovered ? '#ffffff' : isMatched && selectedBlockFilter !== 'ALL' ? '#38bdf8' : '#0a0f0d'}
          strokeWidth={isHovered ? 2.5 : isMatched && selectedBlockFilter !== 'ALL' ? 2 : 1}
        />
        {/* Unit Label Text */}
        <text
          x={w / 2}
          y={h / 2}
          fill={colors.text}
          fontSize={w > 35 ? '13' : '10'}
          fontWeight="bold"
          textAnchor="middle"
          dominantBaseline="central"
          className="select-none pointer-events-none"
        >
          {id}
        </text>
      </g>
    );
  };

  const contentMarkup = (
    <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-[#06080b] shadow-xl p-2 sm:p-4">
      {viewMode === '2d' ? (
        <div className="relative w-full overflow-x-auto">
          <svg
            viewBox="0 0 1000 580"
            className="w-full h-auto min-w-[750px] max-h-[620px] select-none"
          >
            {/* Background */}
            <rect width="1000" height="580" fill="#06080b" rx="16" />

            {/* TOP LEFT LEGEND CARD */}
            <g transform="translate(25, 25)">
              <rect
                width="590"
                height="100"
                rx="18"
                fill="#111827"
                stroke="#1e293b"
                strokeWidth="1.5"
              />
              {/* Status Indicator Dots */}
              <g transform="translate(24, 28)">
                <circle cx="8" cy="8" r="6" fill="#22c55e" />
                <text x="20" y="12" fill="#ffffff" fontSize="12" fontWeight="bold">
                  TERSEDIA
                </text>

                <circle cx="120" cy="8" r="6" fill="#eab308" />
                <text x="132" y="12" fill="#ffffff" fontSize="12" fontWeight="bold">
                  BOOKING
                </text>

                <circle cx="220" cy="8" r="6" fill="#ef4444" />
                <text x="232" y="12" fill="#ffffff" fontSize="12" fontWeight="bold">
                  TERJUAL
                </text>
              </g>
              {/* Subtitle Instruction */}
              <text
                x="24"
                y="72"
                fill="#ffffff"
                fontSize="16"
                fontWeight="bold"
              >
                {isAdminMode
                  ? 'Klik mana saja unit pada denah untuk ubah status secara langsung.'
                  : 'Arahkan kursor dan klik unit untuk info Simulasi Pembayaran.'}
              </text>
            </g>

            {/* TOP RIGHT COMPASS ROSE */}
            <g transform="translate(895, 110)">
              {/* Compass Directions */}
              <text x="0" y="-55" fill="#ffffff" fontSize="18" fontWeight="extrabold" textAnchor="middle">
                S
              </text>
              <text x="65" y="6" fill="#ffffff" fontSize="18" fontWeight="extrabold" textAnchor="middle">
                B
              </text>
              <text x="0" y="70" fill="#ffffff" fontSize="18" fontWeight="extrabold" textAnchor="middle">
                U
              </text>
              <text x="-65" y="6" fill="#ffffff" fontSize="18" fontWeight="extrabold" textAnchor="middle">
                T
              </text>

              {/* Compass Needles */}
              <polygon points="0,0 -8,0 0,42" fill="#dc2626" />
              <polygon points="0,0 8,0 0,42" fill="#ef4444" />

              <polygon points="0,0 -8,0 0,-42" fill="#e2e8f0" />
              <polygon points="0,0 8,0 0,-42" fill="#cbd5e1" />

              <polygon points="0,0 0,-8 -42,0" fill="#e2e8f0" />
              <polygon points="0,0 0,8 -42,0" fill="#cbd5e1" />

              <polygon points="0,0 0,-8 42,0" fill="#e2e8f0" />
              <polygon points="0,0 0,8 42,0" fill="#cbd5e1" />

              <circle cx="0" cy="0" r="4" fill="#ffffff" />
            </g>

            {/* ROADS (JALAN DESA - BLUE) */}
            <polygon
              points="355,160 395,160 315,480 265,480"
              fill="#4f75e2"
            />
            <text
              x="330"
              y="320"
              fill="#ffffff"
              fontSize="16"
              fontWeight="bold"
              letterSpacing="3"
              transform="rotate(-75 330 320)"
            >
              JALAN DESA
            </text>

            <polygon
              points="265,480 680,575 700,535 285,440"
              fill="#4f75e2"
            />
            <text
              x="480"
              y="515"
              fill="#ffffff"
              fontSize="16"
              fontWeight="bold"
              letterSpacing="3"
              transform="rotate(13 480 515)"
            >
              JALAN DESA
            </text>

            {/* KAVLING LOT BLOCKS */}
            <g transform="translate(390, 165)">
              {/* TOP ROW (15 Units): A3-F3, G2-O2 */}
              {topRowIds.map((id, idx) =>
                renderSvgBlock(id, idx * 27.5, 0)
              )}

              {/* MIDDLE ROW (15 Units): A2-F2, G1-O1 */}
              {midRowIds.map((id, idx) =>
                renderSvgBlock(id, idx * 27.5, 62)
              )}

              {/* BOTTOM ROW (6 Units): A1-F1 */}
              {botRowIds.map((id, idx) =>
                renderSvgBlock(id, idx * 27.5, 124)
              )}

              {/* LOT P (1 Unit): Centered below D1/E1 */}
              {renderSvgBlock('P', 3 * 27.5 + 4, 205, 50, 62)}
            </g>
          </svg>
        </div>
      ) : (
        /* 3D Three.js View Container */
        <div
          ref={containerRef}
          className="w-full h-[450px] md:h-[600px] cursor-grab active:cursor-grabbing"
        />
      )}

      {/* Hover Tooltip Overlay */}
      {hoveredUnit && (
        <div
          className="absolute z-30 pointer-events-none p-3.5 rounded-xl bg-slate-900/95 backdrop-blur-md border border-emerald-500/40 text-white shadow-xl min-w-[210px] transform -translate-x-1/2 -translate-y-full -mt-3 transition-all"
          style={{ left: `${tooltipPos.x}px`, top: `${tooltipPos.y}px` }}
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-extrabold text-base text-emerald-400">UNIT {hoveredUnit.id}</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
              hoveredUnit.status === 'Tersedia' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
              hoveredUnit.status === 'Booking' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
              'bg-slate-800 text-slate-400 border border-slate-700'
            }`}>
              {hoveredUnit.status}
            </span>
          </div>
          <p className="text-xs text-slate-300 font-semibold mb-1">
            Luas: {hoveredUnit.luas} m² {hoveredUnit.panjang !== "Khusus" ? `(${hoveredUnit.lebar}m x ${hoveredUnit.panjang}m)` : ''}
          </p>
          <p className="text-sm font-bold text-white mb-1">
            {hoveredUnit.harga}
          </p>
          <span className="text-[10px] text-emerald-400 underline block font-semibold">
            {isAdminMode ? 'Klik untuk Ubah Status Unit →' : 'Klik untuk Simulasi & Booking →'}
          </span>
        </div>
      )}

      {/* Admin Quick Status Modal */}
      {adminSelectedUnit && isAdminMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 max-w-sm w-full text-slate-100 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <span className="text-emerald-400">Unit {adminSelectedUnit.id}</span>
              </h3>
              <button
                onClick={() => setAdminSelectedUnit(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <p className="text-xs text-slate-400 mb-4">
              Pilih status baru untuk Kavling Unit <strong className="text-white">{adminSelectedUnit.id}</strong> (Luas {adminSelectedUnit.luas} m² - {adminSelectedUnit.harga}):
            </p>

            <div className="space-y-2 mb-6">
              {(['Tersedia', 'Booking', 'Terjual'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => {
                    if (onUpdateUnitStatus) {
                      onUpdateUnitStatus(adminSelectedUnit.id, st);
                    }
                    setAdminSelectedUnit(null);
                  }}
                  className={`w-full py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-between border cursor-pointer transition-all ${
                    adminSelectedUnit.status === st
                      ? 'bg-emerald-600 border-emerald-500 text-white shadow-md'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      st === 'Tersedia' ? 'bg-emerald-400' : st === 'Booking' ? 'bg-amber-400' : 'bg-red-400'
                    }`}></span>
                    <span>Status {st}</span>
                  </span>
                  {adminSelectedUnit.status === st && <CheckCircle2 className="w-4 h-4 text-white" />}
                </button>
              ))}
            </div>

            <button
              onClick={() => setAdminSelectedUnit(null)}
              className="w-full py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs hover:bg-slate-700 cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );

  if (hideHeader) {
    return contentMarkup;
  }

  return (
    <section id="denah" className="py-12 md:py-20 bg-[#0B0F19] relative text-slate-100">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2 border border-emerald-500/20 shadow-sm">
              <Compass className="w-3.5 h-3.5" />
              <span>{subtitle || 'Denah Siteplan Presisi & Interaktif'}</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              {title || 'Peta Siteplan Kavling Kebun Maoslor'}
            </h2>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-900 border border-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('2d')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                viewMode === '2d'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Map className="w-4 h-4" />
              <span>Denah Siteplan (Sesuai Layout)</span>
            </button>
            <button
              onClick={() => setViewMode('3d')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                viewMode === '3d'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Box className="w-4 h-4" />
              <span>Tampilan 3D Three.js</span>
            </button>
          </div>
        </div>

        {contentMarkup}
      </div>
    </section>
  );
};

