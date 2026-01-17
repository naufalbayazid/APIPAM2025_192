const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { secret } = require("../config/jwt");

// REGISTER
exports.register = async (req, res) => {
  const { nama, email, password, role } = req.body;

  // Default role PEMBELI jika tidak diisi
  const userRole = role === 'PENJUAL' ? 'PENJUAL' : 'PEMBELI';

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    // Menggunakan Transaction agar atomik (User + Toko)
    db.beginTransaction(async (err) => {
      if (err) return res.status(500).json({ message: "Database Transaction Error" });

      const sqlUser = `INSERT INTO user (nama, email, password, role) VALUES (?, ?, ?, ?)`;
      
      db.query(sqlUser, [nama, email, hashedPassword, userRole], (err, result) => {
        if (err) {
          return db.rollback(() => {
            res.status(400).json({ message: "Email sudah terdaftar atau error lain" });
          });
        }

        const userId = result.insertId;

        // Jika PENJUAL, Auto-Create Toko
        if (userRole === 'PENJUAL') {
          const sqlToko = `INSERT INTO toko (id_penjual, nama_toko, alamat) VALUES (?, ?, ?)`;
          const namaTokoDefault = `Toko ${nama}`;
          
          db.query(sqlToko, [userId, namaTokoDefault, 'Alamat belum diatur'], (err, resultToko) => {
            if (err) {
              return db.rollback(() => {
                res.status(500).json({ message: "Gagal membuat toko otomatis" });
              });
            }
            
            db.commit((err) => {
              if (err) {
                return db.rollback(() => {
                  res.status(500).json({ message: "Commit error" });
                });
              }
              res.json({ message: "Registrasi Penjual Berhasil. Toko otomatis dibuat." });
            });
          });
        } else {
          // Jika PEMBELI, langsung commit
          db.commit((err) => {
            if (err) {
              return db.rollback(() => {
                res.status(500).json({ message: "Commit error" });
              });
            }
            res.json({ message: "Registrasi Pembeli Berhasil" });
          });
        }
      });
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

// LOGIN
exports.login = (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM user WHERE email = ?",
    [email],
    async (err, result) => {
      if (result.length === 0)
        return res.status(401).json({ message: "User tidak ditemukan" });

      const user = result[0];
      const match = await bcrypt.compare(password, user.password);

      if (!match)
        return res.status(401).json({ message: "Password salah" });

      const token = jwt.sign(
        { id: user.id_user, role: user.role },
        secret,
        { expiresIn: "1d" }
      );

      res.json({
        id_user: user.id_user,
        nama: user.nama,
        email: user.email,
        role: user.role,
        token
      });
    }
  );
};
