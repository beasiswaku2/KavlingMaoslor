import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { INITIAL_KAVLING_DATA, DEFAULT_WA_TEMPLATES, MARKETING_INFO } from "./src/data/initialKavlingData";
import { KavlingUnit, Transaction, WaitingListEntry, WABotLog, GoogleSheetsConfig } from "./src/types/kavling";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // In-Memory Database Stores
  let kavlingUnits: KavlingUnit[] = [...INITIAL_KAVLING_DATA];
  let transactions: Transaction[] = [
    {
      id: "TRX-1001",
      unitId: "E3",
      buyerName: "Budi Santoso",
      buyerEmail: "budi.santoso@example.com",
      buyerPhone: "081234567890",
      unitPrice: 55000000,
      bookingFee: 1650000,
      dpAmount: 11000000,
      tenorMonths: 36,
      monthlyInstallment: 1668333,
      status: "DP_Paid",
      paymentMethod: "QRIS",
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      lastWANotifiedAt: new Date(Date.now() - 86400000 * 2).toISOString()
    },
    {
      id: "TRX-1002",
      unitId: "I2",
      buyerName: "Siti Rahmawati",
      buyerEmail: "siti.rahma@example.com",
      buyerPhone: "082198765432",
      unitPrice: 47000000,
      bookingFee: 1410000,
      dpAmount: 9400000,
      tenorMonths: 24,
      monthlyInstallment: 1941667,
      status: "Completed",
      paymentMethod: "BCA_VA",
      createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      lastWANotifiedAt: new Date(Date.now() - 86400000 * 1).toISOString()
    }
  ];

  let waitingList: WaitingListEntry[] = [
    {
      id: "WL-2001",
      unitId: "E3",
      nama: "Ahmad Hidayat",
      email: "ahmad.h@example.com",
      whatsapp: "085712345678",
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      status: "Waiting"
    }
  ];

  let waLogs: WABotLog[] = [
    {
      id: "WAL-5001",
      recipientPhone: "081234567890",
      recipientName: "Budi Santoso",
      messageType: "PAYMENT_RECEIPT",
      content: "Selamat Budi Santoso! Pembayaran Booking Fee/DP untuk Unit E3 sebesar Rp 11.000.000 TELAH DIVERIFIKASI. Status unit E3 resmi berubah menjadi BOOKING.",
      status: "DELIVERED",
      timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
      unitId: "E3"
    },
    {
      id: "WAL-5002",
      recipientPhone: "082198765432",
      recipientName: "Siti Rahmawati",
      messageType: "STATUS_UPDATE",
      content: "Halo Siti Rahmawati, update status transaksi Kavling Unit I2 Anda saat ini: COMPLETED (LUNAS). Sertifikat & Akta Jual Beli siap diproses.",
      status: "DELIVERED",
      timestamp: new Date(Date.now() - 86400000 * 1).toISOString(),
      unitId: "I2"
    }
  ];

  let sheetsConfig: GoogleSheetsConfig = {
    spreadsheetUrl: "https://docs.google.com/spreadsheets/d/1WT2PV3NgD-irTMwl_TmMsek7_Gm-Gn3T_MAOSLOR/edit",
    webAppUrl: "https://script.google.com/macros/s/AKfycbx_KAVLING_MAOSLOR_WEBAPP/exec",
    autoSync: true,
    lastSyncedAt: new Date().toISOString()
  };

  // Helper function to add WA Log
  const triggerWALog = (
    phone: string,
    name: string,
    type: WABotLog['messageType'],
    content: string,
    unitId?: string
  ) => {
    const newLog: WABotLog = {
      id: `WAL-${Date.now()}`,
      recipientPhone: phone,
      recipientName: name,
      messageType: type,
      content,
      status: "DELIVERED",
      timestamp: new Date().toISOString(),
      unitId
    };
    waLogs.unshift(newLog);
    return newLog;
  };

  // ================= REST API ROUTES =================

  // 1. Get all Kavling Units (Stock Real-time)
  app.get("/api/kavling", (req, res) => {
    res.json({
      success: true,
      data: kavlingUnits,
      lastUpdated: new Date().toISOString()
    });
  });

  // 2. Add or Edit Kavling Unit
  app.post("/api/kavling", (req, res) => {
    const newUnit: KavlingUnit = req.body;
    const index = kavlingUnits.findIndex(u => u.id.toUpperCase() === newUnit.id.toUpperCase());
    
    if (index >= 0) {
      kavlingUnits[index] = { ...kavlingUnits[index], ...newUnit };
    } else {
      kavlingUnits.push(newUnit);
    }
    
    res.json({ success: true, message: `Unit ${newUnit.id} berhasil diperbarui.`, data: kavlingUnits });
  });

  // 3. Update Status of Specific Kavling Unit
  app.put("/api/kavling/:id/status", (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const unit = kavlingUnits.find(u => u.id.toUpperCase() === id.toUpperCase());

    if (!unit) {
      return res.status(404).json({ success: false, message: "Unit tidak ditemukan" });
    }

    unit.status = status;
    res.json({ success: true, message: `Status Unit ${id} diperbarui menjadi ${status}`, unit });
  });

  // 4. Delete Kavling Unit
  app.delete("/api/kavling/:id", (req, res) => {
    const { id } = req.params;
    kavlingUnits = kavlingUnits.filter(u => u.id.toUpperCase() !== id.toUpperCase());
    res.json({ success: true, message: `Unit ${id} telah dihapus.` });
  });

  // 5. Get All Transactions
  app.get("/api/transactions", (req, res) => {
    res.json({ success: true, data: transactions });
  });

  // 6. Create New Transaction (Booking Order)
  app.post("/api/transactions", (req, res) => {
    const { unitId, buyerName, buyerEmail, buyerPhone, tenorMonths, paymentMethod } = req.body;

    const unit = kavlingUnits.find(u => u.id.toUpperCase() === unitId.toUpperCase());
    if (!unit) {
      return res.status(404).json({ success: false, message: "Unit kavling tidak ditemukan" });
    }

    const price = unit.hargaNumber;
    const dpAmount = Math.round(price * 0.20);
    const bookingFee = Math.round(price * 0.03);
    const principal = price - dpAmount;
    const tenor = tenorMonths || 36;
    const interest = Math.round(principal * 0.12 * (tenor / 12));
    const monthlyInstallment = Math.round((principal + interest) / tenor);

    const newTrx: Transaction = {
      id: `TRX-${Math.floor(1000 + Math.random() * 9000)}`,
      unitId: unit.id,
      buyerName,
      buyerEmail,
      buyerPhone,
      unitPrice: price,
      bookingFee,
      dpAmount,
      tenorMonths: tenor,
      monthlyInstallment,
      status: "Pending",
      paymentMethod: paymentMethod || "QRIS",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    transactions.unshift(newTrx);

    // Update land status to 'Booking'
    unit.status = "Booking";

    // Trigger Automated WhatsApp Notification
    const waMessage = `Halo ${buyerName}, terima kasih telah memesan Unit ${unit.id} di Kavling Kebun Maoslor! Total DP: Rp ${dpAmount.toLocaleString('id-ID')}. Silakan selesaikan pembayaran untuk mengamankan kavling Anda.`;
    triggerWALog(buyerPhone, buyerName, "NEW_BOOKING", waMessage, unit.id);

    res.json({
      success: true,
      message: "Transaksi pemesanan berhasil dibuat!",
      transaction: newTrx
    });
  });

  // 7. Update Transaction Status with Automatic WhatsApp Notification
  app.put("/api/transactions/:id/status", (req, res) => {
    const { id } = req.params;
    const { status, notes } = req.body;

    const trx = transactions.find(t => t.id === id);
    if (!trx) {
      return res.status(404).json({ success: false, message: "Transaksi tidak ditemukan" });
    }

    trx.status = status;
    trx.notes = notes || trx.notes;
    trx.updatedAt = new Date().toISOString();
    trx.lastWANotifiedAt = new Date().toISOString();

    // Auto-update kavling unit status based on transaction progress
    const unit = kavlingUnits.find(u => u.id.toUpperCase() === trx.unitId.toUpperCase());
    if (unit) {
      if (status === "DP_Paid" || status === "Verified" || status === "Installment_Active") {
        unit.status = "Booking";
      } else if (status === "Completed") {
        unit.status = "Terjual";
      } else if (status === "Cancelled") {
        unit.status = "Tersedia";
      }
    }

    // Trigger WhatsApp notification for periodic status update
    const statusLabels: Record<string, string> = {
      Pending: "Menunggu Pembayaran DP",
      DP_Paid: "DP Diterima & Terverifikasi",
      Verified: "Legalitas & Berkas Disetujui",
      Installment_Active: "Cicilan Aktif",
      Completed: "LUNAS (Sertifikat Siap Handover)",
      Cancelled: "Dibatalkan"
    };

    const waMsg = `Halo ${trx.buyerName}, update status transaksi Kavling Unit ${trx.unitId} Anda: ${statusLabels[status] || status}. Tanggal Update: ${new Date().toLocaleDateString('id-ID')}.`;
    triggerWALog(trx.buyerPhone, trx.buyerName, "STATUS_UPDATE", waMsg, trx.unitId);

    res.json({
      success: true,
      message: `Status transaksi ${id} berhasil diperbarui ke ${status} & Notifikasi WhatsApp terkirim.`,
      transaction: trx
    });
  });

  // 8. Payment Verification Simulation
  app.post("/api/payment/verify", (req, res) => {
    const { transactionId, method, proofUrl } = req.body;

    let trx = transactions.find(t => t.id === transactionId);
    if (!trx && transactions.length > 0) {
      trx = transactions[0]; // fallback demo
    }

    if (trx) {
      trx.status = "DP_Paid";
      trx.paymentMethod = method || trx.paymentMethod;
      trx.paymentReceiptUrl = proofUrl || "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400";
      trx.updatedAt = new Date().toISOString();

      const unit = kavlingUnits.find(u => u.id.toUpperCase() === trx!.unitId.toUpperCase());
      if (unit) {
        unit.status = "Booking";
      }

      const waMsg = `Hore! Pembayaran DP/Booking Fee sebesar Rp ${trx.dpAmount.toLocaleString('id-ID')} untuk Unit ${trx.unitId} TELAH DIVERIFIKASI SOTOMATIS. Kavling resmi dalam status BOOKING atas nama ${trx.buyerName}.`;
      triggerWALog(trx.buyerPhone, trx.buyerName, "PAYMENT_RECEIPT", waMsg, trx.unitId);

      return res.json({
        success: true,
        message: "Pembayaran berhasil diverifikasi secara otomatis! Unit dikunci & notifikasi WA terkirim.",
        transaction: trx
      });
    }

    res.status(400).json({ success: false, message: "Gagal memverifikasi transaksi" });
  });

  // 9. Waiting List API
  app.get("/api/waiting-list", (req, res) => {
    res.json({ success: true, data: waitingList });
  });

  app.post("/api/waiting-list", (req, res) => {
    const { unitId, nama, email, whatsapp } = req.body;
    const newEntry: WaitingListEntry = {
      id: `WL-${Date.now()}`,
      unitId,
      nama,
      email,
      whatsapp,
      createdAt: new Date().toISOString(),
      status: "Waiting"
    };
    waitingList.unshift(newEntry);

    triggerWALog(
      whatsapp,
      nama,
      "AUTOMATED_FOLLOWUP",
      `Halo ${nama}, terima kasih telah mendaftar ke Daftar Tunggu Prioritas untuk Unit ${unitId}. Kami akan segera mengabari Anda jika unit ini tersedia kembali.`,
      unitId
    );

    res.json({ success: true, message: "Pendaftaran Waiting List berhasil!", data: newEntry });
  });

  // 10. WhatsApp Bot Logs & Manual Broadcast
  app.get("/api/wabot/logs", (req, res) => {
    res.json({ success: true, data: waLogs });
  });

  app.post("/api/wabot/send", (req, res) => {
    const { recipientPhone, recipientName, message, unitId } = req.body;
    const log = triggerWALog(recipientPhone || "087788526410", recipientName || "Pelanggan", "BROADCAST", message, unitId);
    res.json({ success: true, message: "Pesan WhatsApp berhasil dikirim!", log });
  });

  app.post("/api/wabot/broadcast", (req, res) => {
    const { targetGroup, message } = req.body;
    let count = 0;

    transactions.forEach(t => {
      triggerWALog(t.buyerPhone, t.buyerName, "BROADCAST", message, t.unitId);
      count++;
    });

    res.json({ success: true, message: `Broadcast terkirim ke ${count} penerima!`, totalSent: count });
  });

  // 11. Google Sheets Sync API
  app.get("/api/sheets/export", (req, res) => {
    const csvRows = [
      ["ID", "Luas", "Panjang", "Lebar", "Harga", "Status", "Marketing", "NomorWA"].join(",")
    ];

    kavlingUnits.forEach(u => {
      csvRows.push([
        u.id,
        u.luas,
        u.panjang,
        u.lebar,
        `"${u.harga}"`,
        u.status,
        `"${MARKETING_INFO.nama}"`,
        `"${MARKETING_INFO.nomorWA}"`
      ].join(","));
    });

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=DataTanah_Kavling_Maoslor.csv");
    res.status(200).send(csvRows.join("\n"));
  });

  app.post("/api/sheets/import", (req, res) => {
    const { units } = req.body;
    if (Array.isArray(units) && units.length > 0) {
      kavlingUnits = units;
      sheetsConfig.lastSyncedAt = new Date().toISOString();
      return res.json({ success: true, message: `Berhasil mengimpor ${units.length} data tanah dari Google Sheet!`, data: kavlingUnits });
    }
    res.status(400).json({ success: false, message: "Data tidak valid" });
  });

  // 12. Admin Stats Endpoint
  app.get("/api/admin/stats", (req, res) => {
    const totalUnits = kavlingUnits.length;
    const tersediaCount = kavlingUnits.filter(u => u.status === "Tersedia").length;
    const bookingCount = kavlingUnits.filter(u => u.status === "Booking").length;
    const terjualCount = kavlingUnits.filter(u => u.status === "Terjual").length;

    const totalRevenuePotential = kavlingUnits.reduce((acc, u) => acc + u.hargaNumber, 0);
    const realizedRevenue = kavlingUnits
      .filter(u => u.status === "Terjual" || u.status === "Booking")
      .reduce((acc, u) => acc + (u.status === "Terjual" ? u.hargaNumber : Math.round(u.hargaNumber * 0.20)), 0);

    const totalWALogs = waLogs.length;

    res.json({
      success: true,
      stats: {
        totalUnits,
        tersediaCount,
        bookingCount,
        terjualCount,
        totalRevenuePotential,
        realizedRevenue,
        totalTransactions: transactions.length,
        totalWALogs,
        waitingListCount: waitingList.length,
        occupancyRate: Math.round(((bookingCount + terjualCount) / totalUnits) * 100)
      }
    });
  });

  // Vite middleware or Static files
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server WABot Kavling Properti running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
