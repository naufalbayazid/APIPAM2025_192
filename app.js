const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const produkRoutes = require("./routes/produk");
const transaksiRoutes = require("./routes/transaksi");
const userRoutes = require("./routes/user");

const app = express();

app.use(cors());
app.use(express.json());

// ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/produk", produkRoutes);
app.use("/api/transaksi", transaksiRoutes);
app.use("/api/user", userRoutes);
app.use("/api/toko", require("./routes/toko"));


app.get("/", (req, res) => {
  res.send("API Fashion Store Running");
});

module.exports = app;
