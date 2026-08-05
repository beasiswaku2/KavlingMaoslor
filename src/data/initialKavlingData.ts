import { KavlingUnit, WANotificationTemplate } from '../types/kavling';

export const INITIAL_KAVLING_DATA: KavlingUnit[] = [
  { id: "A3", luas: 147.9, panjang: 14.5, lebar: 10.2, harga: "Rp 60.000.000", hargaNumber: 60000000, status: "Tersedia" },
  { id: "B3", luas: 145, panjang: 14.5, lebar: 10, harga: "Rp 58.000.000", hargaNumber: 58000000, status: "Tersedia" },
  { id: "C3", luas: 145, panjang: 14.5, lebar: 10, harga: "Rp 57.000.000", hargaNumber: 57000000, status: "Tersedia" },
  { id: "D3", luas: 145, panjang: 14.5, lebar: 10, harga: "Rp 56.000.000", hargaNumber: 56000000, status: "Tersedia" },
  { id: "E3", luas: 145, panjang: 14.5, lebar: 10, harga: "Rp 55.000.000", hargaNumber: 55000000, status: "Booking" },
  { id: "F3", luas: 154.42, panjang: 14.5, lebar: 10.65, harga: "Rp 57.000.000", hargaNumber: 57000000, status: "Tersedia" },
  { id: "G2", luas: 145, panjang: 14.5, lebar: 10, harga: "Rp 49.000.000", hargaNumber: 49000000, status: "Tersedia" },
  { id: "H2", luas: 145, panjang: 14.5, lebar: 10, harga: "Rp 48.000.000", hargaNumber: 48000000, status: "Tersedia" },
  { id: "I2", luas: 145, panjang: 14.5, lebar: 10, harga: "Rp 47.000.000", hargaNumber: 47000000, status: "Terjual" },
  { id: "J2", luas: 145.75, panjang: 14.57, lebar: 10, harga: "Rp 46.000.000", hargaNumber: 46000000, status: "Tersedia" },
  { id: "K2", luas: 146.5, panjang: 14.65, lebar: 10, harga: "Rp 39.000.000", hargaNumber: 39000000, status: "Tersedia" },
  { id: "L2", luas: 146.5, panjang: 14.65, lebar: 10, harga: "Rp 38.000.000", hargaNumber: 38000000, status: "Booking" },
  { id: "M2", luas: 147.75, panjang: 14.77, lebar: 10, harga: "Rp 37.000.000", hargaNumber: 37000000, status: "Tersedia" },
  { id: "N2", luas: 154, panjang: 15.4, lebar: 10, harga: "Rp 37.000.000", hargaNumber: 37000000, status: "Tersedia" },
  { id: "O2", luas: 127.05, panjang: "Khusus", lebar: "Khusus", harga: "Rp 27.000.000", hargaNumber: 27000000, status: "Tersedia" },
  { id: "A2", luas: 147, panjang: 14.5, lebar: 10.2, harga: "Rp 60.000.000", hargaNumber: 60000000, status: "Tersedia" },
  { id: "B2", luas: 145, panjang: 14.5, lebar: 10, harga: "Rp 58.000.000", hargaNumber: 58000000, status: "Terjual" },
  { id: "C2", luas: 145, panjang: 14.5, lebar: 10, harga: "Rp 57.000.000", hargaNumber: 57000000, status: "Tersedia" },
  { id: "D2", luas: 145, panjang: 14.5, lebar: 10, harga: "Rp 56.000.000", hargaNumber: 56000000, status: "Tersedia" },
  { id: "E2", luas: 145, panjang: 14.5, lebar: 10, harga: "Rp 55.000.000", hargaNumber: 55000000, status: "Tersedia" },
  { id: "F2", luas: 163.12, panjang: 14.5, lebar: 11.25, harga: "Rp 61.000.000", hargaNumber: 61000000, status: "Tersedia" },
  { id: "G1", luas: 145, panjang: 14.5, lebar: 10, harga: "Rp 49.000.000", hargaNumber: 49000000, status: "Tersedia" },
  { id: "H1", luas: 145, panjang: 14.5, lebar: 10, harga: "Rp 48.000.000", hargaNumber: 48000000, status: "Booking" },
  { id: "I1", luas: 145, panjang: 14.5, lebar: 10, harga: "Rp 47.000.000", hargaNumber: 47000000, status: "Tersedia" },
  { id: "J1", luas: 145.75, panjang: 14.57, lebar: 10, harga: "Rp 46.000.000", hargaNumber: 46000000, status: "Tersedia" },
  { id: "K1", luas: 146.5, panjang: 14.65, lebar: 10, harga: "Rp 39.000.000", hargaNumber: 39000000, status: "Tersedia" },
  { id: "L1", luas: 146.5, panjang: 14.65, lebar: 10, harga: "Rp 38.000.000", hargaNumber: 38000000, status: "Tersedia" },
  { id: "M1", luas: 147.75, panjang: 14.77, lebar: 10, harga: "Rp 37.000.000", hargaNumber: 37000000, status: "Terjual" },
  { id: "N1", luas: 154, panjang: 15.4, lebar: 10, harga: "Rp 37.000.000", hargaNumber: 37000000, status: "Tersedia" },
  { id: "O1", luas: 160.93, panjang: "Khusus", lebar: "Khusus", harga: "Rp 34.000.000", hargaNumber: 34000000, status: "Tersedia" },
  { id: "A1", luas: 147, panjang: 14.5, lebar: 10.2, harga: "Rp 60.000.000", hargaNumber: 60000000, status: "Tersedia" },
  { id: "B1", luas: 145, panjang: 14.5, lebar: 10, harga: "Rp 58.000.000", hargaNumber: 58000000, status: "Tersedia" },
  { id: "C1", luas: 145, panjang: 14.5, lebar: 10, harga: "Rp 57.000.000", hargaNumber: 57000000, status: "Tersedia" },
  { id: "D1", luas: 145, panjang: 14.5, lebar: 10, harga: "Rp 56.000.000", hargaNumber: 56000000, status: "Tersedia" },
  { id: "E1", luas: 145, panjang: 14.5, lebar: 10, harga: "Rp 55.000.000", hargaNumber: 55000000, status: "Tersedia" },
  { id: "F1", luas: 168.92, panjang: 14.5, lebar: 11.65, harga: "Rp 63.000.000", hargaNumber: 63000000, status: "Tersedia" },
  { id: "P", luas: 658.8, panjang: "Khusus", lebar: "Khusus", harga: "Rp 225.000.000", hargaNumber: 225000000, status: "Tersedia" }
];

export const DEFAULT_WA_TEMPLATES: WANotificationTemplate[] = [
  {
    id: "1",
    triggerEvent: "NEW_BOOKING",
    title: "Konfirmasi Pemesanan Unit Baru",
    templateText: "Halo {{NAMA}}, terima kasih telah melakukan pemesanan Unit {{UNIT_ID}} di Kavling Kebun Maoslor! Total Pembayaran DP: {{DP_AMOUNT}}. Silakan lakukan pembayaran via QRIS/Transfer Bank berikut: {{PAYMENT_LINK}}.",
    active: true
  },
  {
    id: "2",
    triggerEvent: "PAYMENT_VERIFIED",
    title: "Pembayaran Terverifikasi & Kavling Diberi Status Booking",
    templateText: "Selamat {{NAMA}}! Pembayaran Booking Fee/DP untuk Unit {{UNIT_ID}} sebesar {{DP_AMOUNT}} TELAH DIVERIFIKASI. Status unit {{UNIT_ID}} resmi berubah menjadi BOOKING atas nama Anda. Tim legal kami akan segera menghubungi Anda.",
    active: true
  },
  {
    id: "3",
    triggerEvent: "STATUS_CHANGED",
    title: "Update Status Transaksi Pelanggan secara Berkala",
    templateText: "Halo {{NAMA}}, update status transaksi Kavling Unit {{UNIT_ID}} Anda saat ini: {{STATUS_BARU}}. Tanggal update: {{TANGGAL}}. Terima kasih telah memercayakan investasi Anda bersama Kavling Kebun Maoslor.",
    active: true
  },
  {
    id: "4",
    triggerEvent: "DUE_DATE_REMINDER",
    title: "Pengingat Cicilan Bulanan",
    templateText: "Pengingat Pembayaran: Yth. {{NAMA}}, cicilan bulanan Unit {{UNIT_ID}} sebesar {{CICILAN_BULANAN}} jatuh tempo pada {{JATUH_TEMPO}}. Mohon upload bukti bayar di portal pelanggan atau hubungi admin WhatsApp 0877-8852-6410.",
    active: true
  }
];

export const MARKETING_INFO = {
  nama: "Ribut Nurdiansyah",
  jabatan: "Senior Property Consultant & Marketing Manager",
  nomorWA: "6287788526410",
  formattedPhone: "+62 877-8852-6410",
  email: "ributnurdiansyah2025@gmail.com",
  lokasi: "Maoslor, Maos, Cilacap, Jawa Tengah 53272",
  koordinat: "-7.592451, 109.142820"
};
