const jwt = require("jsonwebtoken");
const { secret } = require("../config/jwt");

// CEK TOKEN JWT
exports.verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  if (!authHeader) {
    return res.status(403).json({
      message: "Token tidak tersedia"
    });
  }

  const token = authHeader.split(" ")[1];

  jwt.verify(token, secret, (err, decoded) => {
    if (err) {
      return res.status(401).json({
        message: "Token tidak valid"
      });
    }

    req.userId = decoded.id;
    req.role = decoded.role;
    next();
  });
};

// CEK ROLE PENJUAL
exports.isPenjual = (req, res, next) => {
  if (req.role !== "PENJUAL") {
    return res.status(403).json({
      message: "Akses khusus Penjual"
    });
  }
  next();
};
