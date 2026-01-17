const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { verifyToken, isPenjual } = require("../middleware/authMiddleware");

router.post("/register-admin", userController.registerAdmin);

router.post("/tambah", verifyToken, isPenjual, userController.createUserByAdmin);

router.get("/", verifyToken, isPenjual, userController.getAll);

router.get("/:id", verifyToken, isPenjual, userController.getById);

router.put("/:id", verifyToken, isPenjual, userController.update);

router.delete("/:id", verifyToken, isPenjual, userController.remove);

module.exports = router;
