const express = require("express");
const router = express.Router();
const tokoController = require("../controllers/tokoController");
const { verifyToken, isPenjual } = require("../middleware/authMiddleware");

// PUBLIC
router.get("/", tokoController.getAllToko);
router.get("/:id", tokoController.getTokoById);

// PENJUAL ONLY
router.get("/my/toko", verifyToken, isPenjual, tokoController.getMyToko);
router.put("/my/update", verifyToken, isPenjual, tokoController.updateToko);

module.exports = router;
