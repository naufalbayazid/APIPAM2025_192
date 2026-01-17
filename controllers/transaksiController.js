const db = require("../config/db");

// CHECKOUT (PEMBELI)
exports.checkout = (req, res) => {
  console.log("Processing Checkout:", req.body);
  console.log("User ID from Token:", req.userId);
  const { id_produk, qty } = req.body;
  const idUser = req.userId; // From Token
  const qtyFinal = qty || 1;

  if (!idUser) {
    return res.status(401).json({ message: "User belum login" });
  }

  // Cek produk & harga
  db.query(
    "SELECT id_produk, harga, stok, id_toko FROM produk WHERE id_produk = ?",
    [id_produk],
    (err, result) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      if (result.length === 0) return res.status(404).json({ message: "Produk tidak ditemukan" });

      const produk = result[0];
      
      if (produk.stok < qtyFinal) {
          return res.status(400).json({ message: "Stok tidak mencukupi" });
      }

      const totalHarga = produk.harga * qtyFinal;

      db.query(
        "INSERT INTO transaksi (id_pembeli, id_produk, qty, total_harga, status) VALUES (?, ?, ?, ?, 'PENDING')",
        [idUser, id_produk, qtyFinal, totalHarga],
        (err, result) => {
          if (err) {
            return res.status(500).json({
              message: "Gagal checkout",
              error: err.sqlMessage
            });
          }

          res.json({
            status: true,
            message: "Checkout berhasil (PENDING)",
            data: {
                id_transaksi: result.insertId,
                total_harga: totalHarga
            }
          });
        }
      );
    }
  );
};

// GET RIWAYAT TRANSAKSI PEMBELI
exports.getByUser = (req, res) => {
  const idUser = req.userId;
  
  const sql = `
    SELECT t.*, p.nama_produk, p.gambar_url, tk.nama_toko 
    FROM transaksi t
    JOIN produk p ON t.id_produk = p.id_produk
    JOIN toko tk ON p.id_toko = tk.id_toko
    WHERE t.id_pembeli = ? 
    ORDER BY t.tanggal DESC
  `;

  db.query(sql, [idUser], (err, result) => {
      if (err) {
        return res.status(500).json({
          status: false,
          message: "Gagal mengambil riwayat transaksi",
          error: err.sqlMessage
        });
      }

      res.json({
        status: true,
        message: "Riwayat transaksi",
        data: result
      });
    }
  );
};

// GET LIST TRANSAKSI MASUK (PENJUAL)
// GET LIST TRANSAKSI MASUK (PENJUAL)
// Hanya menampilkan transaksi untuk produk di TOKO milik penjual ini
exports.getAllTransaksiPenjual = (req, res) => {
  const idPenjual = req.userId;

  const sql = `
    SELECT t.*, p.nama_produk, u.nama AS nama_pembeli
    FROM transaksi t
    JOIN produk p ON t.id_produk = p.id_produk
    JOIN toko tk ON p.id_toko = tk.id_toko
    JOIN user u ON t.id_pembeli = u.id_user
    WHERE tk.id_penjual = ?
    ORDER BY t.tanggal DESC
  `;

  db.query(sql, [idPenjual], (err, result) => {
    if (err) {
      return res.status(500).json({
        status: false,
        message: "Gagal mengambil data transaksi",
        error: err.sqlMessage
      });
    }

    res.json({
      status: true,
      message: "List transaksi masuk",
      data: result
    });
  });
};

// GET DETAIL TRANSAKSI
exports.getById = (req, res) => {
  const sql = `
    SELECT t.*, p.nama_produk, p.gambar_url, tk.nama_toko 
    FROM transaksi t
    JOIN produk p ON t.id_produk = p.id_produk
    JOIN toko tk ON p.id_toko = tk.id_toko
    WHERE t.id_transaksi = ?
  `;

  db.query(sql, [req.params.id], (err, result) => {
      if (err) return res.status(500).json({ message: err.sqlMessage });
      if (result.length === 0) return res.status(404).json({ message: "Transaksi tidak ditemukan" });

      res.json({
        status: true,
        message: "Detail transaksi",
        data: result[0]
      });
    }
  );
};


// ACC atau TOLAK TRANSAKSI (PENJUAL)
exports.updateStatus = (req, res) => {
  const { status } = req.body; // DITERIMA / DITOLAK
  const idTransaksi = req.params.id;
  const idPenjual = req.userId;

  if (!["DITERIMA", "DITOLAK"].includes(status)) {
    return res.status(400).json({ message: "Status tidak valid" });
  }

  // 1. Verifikasi Transaksi ini untuk Toko si Penjual
  const verifySql = `
    SELECT t.id_transaksi, t.status, t.qty, t.id_produk 
    FROM transaksi t
    JOIN produk p ON t.id_produk = p.id_produk
    JOIN toko tk ON p.id_toko = tk.id_toko
    WHERE t.id_transaksi = ? AND tk.id_penjual = ?
  `;

  db.query(verifySql, [idTransaksi, idPenjual], (err, result) => {
      if (err) return res.status(500).json({ message: "Db Error" });
      if (result.length === 0) return res.status(403).json({ message: "Transaksi tidak ditemukan atau bukan milik toko anda" });

      const trans = result[0];

      if (trans.status !== 'PENDING') {
          return res.status(400).json({ message: `Transaksi sudah ${trans.status}, tidak bisa diubah lagi` });
      }

      // 2. Update Status
      db.query("UPDATE transaksi SET status = ? WHERE id_transaksi = ?", [status, idTransaksi], (err) => {
         if (err) return res.status(500).json({ message: "Update Gagal" });

         // 3. Jika DITERIMA, kurangi stok
         if (status === 'DITERIMA') {
             db.query("UPDATE produk SET stok = stok - ?, terjual = terjual + ? WHERE id_produk = ?",
             [trans.qty, trans.qty, trans.id_produk]);
         }

         res.json({ status: true, message: `Transaksi Berhasil ${status}` });
      });
  });
};
