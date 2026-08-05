export type KavlingStatus = 'Tersedia' | 'Booking' | 'Terjual';

export interface KavlingUnit {
  id: string; // e.g., "A1", "G2", "P"
  luas: number; // m²
  panjang: number | string; // m or "Khusus"
  lebar: number | string; // m or "Khusus"
  harga: string; // e.g., "Rp 60.000.000"
  hargaNumber: number; // numeric price for calculations
  status: KavlingStatus;
  koordinat?: { x: number; y: number; z?: number };
  warna?: string;
  videoUrl?: string;
  gambarUrl?: string;
  marketingContact?: {
    nama: string;
    nomorWA: string;
  };
  latitude?: number;
  longitude?: number;
}

export type TransactionStatus = 
  | 'Pending' 
  | 'DP_Paid' 
  | 'Verified' 
  | 'Installment_Active' 
  | 'Completed' 
  | 'Cancelled';

export interface Transaction {
  id: string;
  unitId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  unitPrice: number;
  bookingFee: number;
  dpAmount: number;
  tenorMonths: 12 | 24 | 36;
  monthlyInstallment: number;
  status: TransactionStatus;
  paymentMethod: 'QRIS' | 'BCA_VA' | 'MANDIRI_VA' | 'BANK_TRANSFER';
  paymentReceiptUrl?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  lastWANotifiedAt?: string;
  nextFollowUpDate?: string;
}

export interface WaitingListEntry {
  id: string;
  unitId: string;
  nama: string;
  email: string;
  whatsapp: string;
  createdAt: string;
  status: 'Waiting' | 'Contacted' | 'Converted' | 'Cancelled';
}

export interface WABotLog {
  id: string;
  recipientPhone: string;
  recipientName: string;
  messageType: 'AUTOMATED_FOLLOWUP' | 'PAYMENT_RECEIPT' | 'STATUS_UPDATE' | 'BROADCAST' | 'BOT_REPLY';
  content: string;
  status: 'SENT' | 'DELIVERED' | 'FAILED' | 'SCHEDULED';
  timestamp: string;
  unitId?: string;
}

export interface WANotificationTemplate {
  id: string;
  triggerEvent: 'NEW_BOOKING' | 'PAYMENT_VERIFIED' | 'DUE_DATE_REMINDER' | 'STATUS_CHANGED' | 'WELCOME';
  title: string;
  templateText: string;
  active: boolean;
}

export interface GoogleSheetsConfig {
  spreadsheetUrl: string;
  webAppUrl: string;
  autoSync: boolean;
  lastSyncedAt?: string;
}
