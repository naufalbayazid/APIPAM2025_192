const db = require("../config/db");
const bcrypt = require("bcrypt");

exports.registerAdmin = async (req, res) => {
  const adminSecret = req.headers["x-admin-secret"];

  if (adminSecret !== process.env.ADMIN_SECRET) {
    return res.status(403).json({
      message: "Secret admin tidak valid"
    });
  }

  const { nama, email, password } = req.body;

  if (!nama || !email || !password) {
    return res.status(400).json({
      message: "Data tidak lengkap"
    });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const sql = `
    INSERT INTO user (nama, email, password, role)
    VALUES (?, ?, ?, 'PENJUAL')
  `;

  db.query(sql, [nama, email, hashedPassword], err => {
    if (err) {
      return res.status(400).json({
        message: "Email sudah terdaftar"
      });
    }

    res.json({
      message: "Admin berhasil dibuat"
    });
  });
};

// LIST ALL USER (PENJUAL)
exports.getAll = (req, res) => {
  db.query(
    "SELECT id_user, nama, email, role FROM user",
    (err, result) => {
      if (err) {
        return res.status(500).json({
          status: false,
          message: "Gagal mengambil data",
        });
      }

      res.json({
        status: true,
        message: "List user",
        data: result
      });
    }
  );
};


// DETAIL USER (PENJUAL)
exports.getById = (req, res) => {
  const idUser = req.params.id;

  db.query(
    "SELECT id_user, nama, email, role FROM user WHERE id_user = ?",
    [idUser],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          status: false,
          message: "Gagal mengambil data"
        });
      }

      if (result.length === 0) {
        return res.status(404).json({
          status: false,
          message: "User tidak ditemukan"
        });
      }

      res.json({
        status: true,
        message: "Detail user",
        data: result[0]
      });
    }
  );
};



// EDIT USER (PENJUAL)
exports.update = async (req, res) => {
  const idUser = req.params.id;
  const { nama, email, password, role } = req.body;

  let query = "UPDATE user SET nama = ?, email = ?, role = ?";
  const params = [nama, email, role];

  if (password) {
    const hashed = await bcrypt.hash(password, 10);
    query += ", password = ?";
    params.push(hashed);
  }

  query += " WHERE id_user = ?";
  params.push(idUser);

  db.query(query, params, (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal update user",
        error: err.sqlMessage
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "User tidak ditemukan"
      });
    }

    res.json({
      message: "User berhasil diupdate"
    });
  });
};


// HAPUS USER (PENJUAL)
exports.remove = (req, res) => {
  const idUser = req.params.id;

  db.query(
    "DELETE FROM user WHERE id_user = ?",
    [idUser],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: "Gagal menghapus user",
          error: err.sqlMessage
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "User tidak ditemukan"
        });
      }

      res.json({
        message: "User berhasil dihapus"
      });
    }
  );
};


// CREATE USER (PENJUAL)
exports.createUserByAdmin = async (req, res) => {
  const { nama, email, password, role } = req.body;

  // Validasi
  if (!nama || !email || !password || !role) {
    return res.status(400).json({
      message: "Nama, email, password, dan role wajib diisi"
    });
  }

  if (!["PEMBELI", "PENJUAL"].includes(role)) {
    return res.status(400).json({
      message: "Role harus PEMBELI atau PENJUAL"
    });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const sql = `
    INSERT INTO user (nama, email, password, role)
    VALUES (?, ?, ?, ?)
  `;

  db.query(sql, [nama, email, hashedPassword, role], err => {
    if (err) {
      return res.status(400).json({
        message: "Email sudah terdaftar"
      });
    }

    res.json({
      message: `User berhasil ditambahkan sebagai ${role}`
    });
  });
};