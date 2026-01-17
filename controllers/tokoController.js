const db = require("../config/db");

// GET TOKO BY ID_PENJUAL (Milik user yang login)
exports.getMyToko = (req, res) => {
  const idPenjual = req.userId; // Dari Token

  db.query(
    "SELECT * FROM toko WHERE id_penjual = ?",
    [idPenjual],
    (err, result) => {
      if (err) {
        return res.status(500).json({ status: false, message: err.sqlMessage });
      }
      if (result.length === 0) {
        return res.status(404).json({ status: false, message: "Toko tidak ditemukan" });
      }
      res.json({ status: true, data: result[0] });
    }
  );
};

// UPDATE TOKO
exports.updateToko = (req, res) => {
  const idPenjual = req.userId;
  const { nama_toko, alamat } = req.body;

  db.query(
    "UPDATE toko SET nama_toko = ?, alamat = ? WHERE id_penjual = ?",
    [nama_toko, alamat, idPenjual],
    (err, result) => {
      if (err) return res.status(500).json({ status: false, message: err.sqlMessage });
      
      res.json({ status: true, message: "Toko berhasil diupdate" });
    }
  );
};

// GET ALL TOKO (Untuk Pembeli)
exports.getAllToko = (req, res) => {
  // Logic search bisa ditambah di sini
  const q = req.query.q;
  let sql = "SELECT * FROM toko";
  
  if(q) {
      sql += ` WHERE nama_toko LIKE '%${q}%'`;
  }

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ status: false, message: err.sqlMessage });
    res.json({ status: true, data: result });
  });
};

// GET DETAIL TOKO (Public)
exports.getTokoById = (req, res) => {
    const idToko = req.params.id;
    db.query("SELECT * FROM toko WHERE id_toko = ?", [idToko], (err, result) => {
        if (err) return res.status(500).json({ status: false, message: err.sqlMessage });
        if (result.length === 0) return res.status(404).json({ status: false, message: "Toko not found" });
        res.json({ status: true, data: result[0] });
    });
};
