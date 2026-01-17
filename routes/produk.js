const express = require("express");
const router = express.Router();
const produk = require("../controllers/produkController");
const { verifyToken, isPenjual } = require("../middleware/authMiddleware");

router.get("/", produk.getAll);
router.get("/:id", produk.getById);

// PENJUAL ONLY
router.post(
  "/tambah",
  verifyToken,
  isPenjual,
  produk.create
);
router.put(
  "/:id",
  verifyToken,
  isPenjual,
  produk.update
);
router.delete("/:id", verifyToken, isPenjual, produk.remove);

module.exports = router;