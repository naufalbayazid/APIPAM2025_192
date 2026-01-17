const db = require("../config/db");

// GET ALL PRODUK (Public - Bisa filter by Toko)
exports.getAll = (req, res) => {
  const idToko = req.query.id_toko;
  let sql = "SELECT p.*, t.nama_toko FROM produk p JOIN toko t ON p.id_toko = t.id_toko";
  let params = [];

  if (idToko) {
    sql += " WHERE p.id_toko = ?";
    params.push(idToko);
  }

  db.query(sql, params, (err, result) => {
    if (err) {
      return res.status(500).json({
        status: false,
        message: "Gagal mengambil data produk",
        error: err.sqlMessage
      });
    }

    res.json({
      status: true,
      message: "List produk",
      data: result
    });
  });
};

// GET DETAIL PRODUK
exports.getById = (req, res) => {
  db.query(
    "SELECT p.*, t.nama_toko FROM produk p JOIN toko t ON p.id_toko = t.id_toko WHERE p.id_produk = ?",
    [req.params.id],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          status: false,
          message: "Gagal mengambil detail produk",
          error: err.sqlMessage
        });
      }

      if (result.length === 0) {
        return res.status(404).json({
          status: false,
          message: "Produk tidak ditemukan"
        });
      }

      res.json({
        status: true,
        message: "Detail produk",
        data: result[0]
      });
    }
  );
};

// TAMBAH PRODUK (PENJUAL)
exports.create = (req, res) => {
  const idPenjual = req.userId;
  const { nama_produk, jenis_fashion, harga, stok, terjual, gambar_url } = req.body;

  // Cari ID Toko berdasarkan ID Penjual dulu
  db.query("SELECT id_toko FROM toko WHERE id_penjual = ?", [idPenjual], (err, result) => {
      if (err || result.length === 0) {
          return res.status(400).json({ message: "Anda belum memiliki toko" });
      }

      const idToko = result[0].id_toko;

      if (!nama_produk || !jenis_fashion || !harga || !stok) {
        return res.status(400).json({
          status: false,
          message: "Semua field wajib diisi"
        });
      }
    
      db.query(
        `INSERT INTO produk (id_toko, nama_produk, jenis_fashion, harga, stok, terjual, gambar_url)
         VALUES (?,?,?,?,?,?,?)`,
        [idToko, nama_produk, jenis_fashion, harga, stok, terjual || 0, gambar_url || ''],
        err => {
          if (err) {
            return res.status(500).json({
              status: false,
              message: "Gagal menambahkan produk",
              error: err.sqlMessage
            });
          }
    
          res.json({
            status: true,
            message: "Produk berhasil ditambahkan"
          });
        }
      );
  });
};

// EDIT PRODUK (PENJUAL)
exports.update = (req, res) => {
  const idProduk = req.params.id;
  const idPenjual = req.userId; // Security check: must match owner
  const { nama_produk, jenis_fashion, harga, stok, terjual, gambar_url } = req.body;

  // Verify ownership via join
   db.query(
    `SELECT p.id_produk FROM produk p 
     JOIN toko t ON p.id_toko = t.id_toko 
     WHERE p.id_produk = ? AND t.id_penjual = ?`,
    [idProduk, idPenjual],
    (err, result) => {
      if (result.length === 0) {
        return res.status(403).json({
          status: false,
          message: "Produk tidak ditemukan atau bukan milik anda"
        });
      }

      db.query(
        `UPDATE produk 
         SET nama_produk=?, jenis_fashion=?, harga=?, stok=?, terjual=?, gambar_url=?
         WHERE id_produk=?`,
        [nama_produk, jenis_fashion, harga, stok, terjual, gambar_url, idProduk],
        err => {
          if (err) {
            return res.status(500).json({
              status: false,
              message: "Gagal update produk",
              error: err.sqlMessage
            });
          }

          res.json({
            status: true,
            message: "Produk berhasil diupdate"
          });
        }
      );
    }
  );
};

// HAPUS PRODUK (PENJUAL)
exports.remove = (req, res) => {
  const idProduk = req.params.id;
  const idPenjual = req.userId;

    // Verify ownership
   db.query(
    `SELECT p.id_produk FROM produk p 
     JOIN toko t ON p.id_toko = t.id_toko 
     WHERE p.id_produk = ? AND t.id_penjual = ?`,
    [idProduk, idPenjual],
    (err, result) => {
       if (result.length === 0) {
        return res.status(403).json({ message: "Akses ditolak atau produk hilang" });
       }

      db.query(
        "DELETE FROM produk WHERE id_produk = ?",
        [idProduk],
        (err, result) => {
          if (err) {
            return res.status(500).json({
              status: false,
              message: "Gagal menghapus produk",
              error: err.sqlMessage
            });
          }
          res.json({
            status: true,
            message: "Produk berhasil dihapus"
          });
        }
      );
    });
};
