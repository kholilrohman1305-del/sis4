const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT || 3306),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;
// Tambahkan ini di bagian bawah db.js untuk tes koneksi awal
pool.getConnection()
    .then(connection => {
        console.log("✅ BERHASIL TERHUBUNG KE DATABASE!");
        connection.release();
    })
    .catch(err => {
        console.error("❌ GAGAL KONEKSI DATABASE:");
        console.error("Code:", err.code);
        console.error("Message:", err.message);
        // Penting: Cek apakah host/user terbaca benar
        console.error("Mencoba connect ke:", process.env.DB_HOST, "sebagai", process.env.DB_USER);
    });

module.exports = pool;