const logger = require("../logger");

const pool = require("../db");

function toInt(value) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// GET /api/students
exports.getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, nama, kelas, jurusan, created_at, updated_at FROM students ORDER BY id DESC"
    );
    res.json({ ok: true, data: rows });
  } catch (err) {
    res.status(500).json({ ok: false, message: "Gagal mengambil data", error: err.message });
  }
};

// GET /api/students/:id
exports.getById = async (req, res) => {
  const id = toInt(req.params.id);
  if (!id) return res.status(400).json({ ok: false, message: "ID tidak valid" });

  try {
    const [rows] = await pool.query(
      "SELECT id, nama, kelas, jurusan, created_at, updated_at FROM students WHERE id = ?",
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ ok: false, message: "Data tidak ditemukan" });
    res.json({ ok: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, message: "Gagal mengambil data", error: err.message });
  }
};

// POST /api/students
// body: { nama, kelas, jurusan? }
exports.create = async (req, res) => {
  const { nama, kelas, jurusan } = req.body || {};
  if (!nama || !kelas) {
    return res.status(400).json({ ok: false, message: "Field wajib: nama, kelas" });
  }

  try {
    const [result] = await pool.query(
      "INSERT INTO students (nama, kelas, jurusan) VALUES (?, ?, ?)",
      [String(nama).trim(), String(kelas).trim(), jurusan ? String(jurusan).trim() : null]
    );

    const newId = result.insertId;
    const [rows] = await pool.query(
      "SELECT id, nama, kelas, jurusan, created_at, updated_at FROM students WHERE id = ?",
      [newId]
    );

    res.status(201).json({ ok: true, message: "Berhasil menambah data", data: rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, message: "Gagal menambah data", error: err.message });
  }
};

// PUT /api/students/:id
// body: { nama, kelas, jurusan? }
exports.update = async (req, res) => {
  const id = toInt(req.params.id);
  if (!id) return res.status(400).json({ ok: false, message: "ID tidak valid" });

  const { nama, kelas, jurusan } = req.body || {};
  if (!nama || !kelas) {
    return res.status(400).json({ ok: false, message: "Field wajib: nama, kelas" });
  }

  try {
    const [result] = await pool.query(
      "UPDATE students SET nama = ?, kelas = ?, jurusan = ? WHERE id = ?",
      [String(nama).trim(), String(kelas).trim(), jurusan ? String(jurusan).trim() : null, id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ ok: false, message: "Data tidak ditemukan" });

    const [rows] = await pool.query(
      "SELECT id, nama, kelas, jurusan, created_at, updated_at FROM students WHERE id = ?",
      [id]
    );

    res.json({ ok: true, message: "Berhasil update data", data: rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, message: "Gagal update data", error: err.message });
  }
};

// DELETE /api/students/:id
exports.remove = async (req, res) => {
  const id = toInt(req.params.id);
  if (!id) return res.status(400).json({ ok: false, message: "ID tidak valid" });

  try {
    const [result] = await pool.query("DELETE FROM students WHERE id = ?", [id]);
    if (result.affectedRows === 0) return res.status(404).json({ ok: false, message: "Data tidak ditemukan" });

    res.json({ ok: true, message: "Berhasil hapus data", id });
  } catch (err) {
    res.status(500).json({ ok: false, message: "Gagal hapus data", error: err.message });
  }
};
