const express = require("express");
const router = express.Router();
const transaksi = require("../controllers/transaksiController");
const { verifyToken, isPenjual } = require("../middleware/authMiddleware");

router.get("/", verifyToken, transaksi.getAllTransaksiPenjual);
router.get("/riwayat", verifyToken, transaksi.getByUser);
router.get("/:id", transaksi.getById);

// PEMBELI
router.post("/tambah", verifyToken, transaksi.checkout);

// PENJUAL ONLY
router.put("/:id/status", verifyToken, isPenjual, transaksi.updateStatus);

module.exports = router;
