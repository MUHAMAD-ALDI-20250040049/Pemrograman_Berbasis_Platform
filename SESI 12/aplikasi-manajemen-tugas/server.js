const path = require("node:path");
const crypto = require("node:crypto");
const express = require("express");
const { db, hashPassword, verifyPassword } = require("./db");
const { requireAuth } = require("./middleware/auth");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ==================== AUTH: LOGIN, REGISTER, LOGOUT ====================

app.post("/api/auth/register", (req, res) => {
  const { nama_user, username, password } = req.body;

  if (!nama_user || !username || !password) {
    return res.status(400).json({
      status: 400,
      error: "nama_user, username, dan password wajib diisi"
    });
  }

  if (String(password).length < 4) {
    return res.status(400).json({
      status: 400,
      error: "Password minimal 4 karakter"
    });
  }

  const existing = db
    .prepare("SELECT id_user FROM pengguna WHERE username = ?")
    .get(String(username).trim());

  if (existing) {
    return res.status(409).json({
      status: 409,
      error: "Username sudah terdaftar"
    });
  }

  const result = db
    .prepare("INSERT INTO pengguna (nama_user, username, password_hash) VALUES (?, ?, ?)")
    .run(String(nama_user).trim(), String(username).trim(), hashPassword(String(password)));

  return res.status(201).json({
    status: 201,
    message: "Registrasi berhasil",
    data: {
      id_user: Number(result.lastInsertRowid),
      nama_user: String(nama_user).trim(),
      username: String(username).trim()
    }
  });
});

app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      status: 400,
      error: "Username dan password wajib diisi"
    });
  }

  const user = db
    .prepare("SELECT id_user, nama_user, username, password_hash FROM pengguna WHERE username = ?")
    .get(String(username).trim());

  if (!user || !verifyPassword(String(password), user.password_hash)) {
    return res.status(401).json({
      status: 401,
      error: "Username atau password salah"
    });
  }

  const token = crypto.randomBytes(32).toString("hex");
  db.prepare("INSERT INTO sesi_login (id_user, token, aktif) VALUES (?, ?, 1)").run(
    user.id_user,
    token
  );

  res.setHeader(
    "Set-Cookie",
    `session_token=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax`
  );

  return res.status(200).json({
    status: 200,
    message: "Login berhasil",
    token,
    user: {
      id_user: user.id_user,
      nama_user: user.nama_user,
      username: user.username
    }
  });
});

app.post("/api/auth/logout", requireAuth, (req, res) => {
  db.prepare("UPDATE sesi_login SET aktif = 0 WHERE token = ?").run(req.sessionToken);
  res.setHeader(
    "Set-Cookie",
    "session_token=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax"
  );

  return res.status(200).json({
    status: 200,
    message: "Logout berhasil"
  });
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  return res.status(200).json({
    status: 200,
    user: req.user
  });
});

// ==================== PENGGUNA ====================

app.post("/api/pengguna", (req, res) => {
  const { nama_user, username, password } = req.body;
  if (!nama_user || !String(nama_user).trim()) {
    return res.status(400).json({
      status: 400,
      error: "nama_user wajib diisi"
    });
  }

  const cleanName = String(nama_user).trim();
  const cleanUsername = username
    ? String(username).trim()
    : cleanName.toLowerCase().replace(/\s+/g, "_") + "_" + Date.now();
  const rawPassword = password ? String(password) : "123456";

  const existing = db
    .prepare("SELECT id_user FROM pengguna WHERE username = ?")
    .get(cleanUsername);
  if (existing) {
    return res.status(409).json({ status: 409, error: "Username sudah digunakan" });
  }

  const result = db
    .prepare("INSERT INTO pengguna (nama_user, username, password_hash) VALUES (?, ?, ?)")
    .run(cleanName, cleanUsername, hashPassword(rawPassword));

  return res.status(201).json({
    status: 201,
    message: "Pengguna berhasil ditambahkan",
    data: {
      id_user: Number(result.lastInsertRowid),
      nama_user: cleanName,
      username: cleanUsername
    }
  });
});

app.get("/api/pengguna", requireAuth, (req, res) => {
  const users = db
    .prepare("SELECT id_user, nama_user, username FROM pengguna ORDER BY id_user ASC")
    .all();
  return res.status(200).json({
    status: 200,
    jumlah_data: users.length,
    data: users
  });
});

app.get("/api/pengguna/:id", requireAuth, (req, res) => {
  const user = db
    .prepare("SELECT id_user, nama_user, username FROM pengguna WHERE id_user = ?")
    .get(req.params.id);

  if (!user) {
    return res.status(404).json({ status: 404, error: "Pengguna tidak ditemukan" });
  }

  return res.status(200).json({ status: 200, data: user });
});

app.put("/api/pengguna/:id", requireAuth, (req, res) => {
  const { nama_user } = req.body;
  if (!nama_user || !String(nama_user).trim()) {
    return res.status(400).json({ status: 400, error: "nama_user wajib diisi" });
  }

  const existing = db
    .prepare("SELECT id_user FROM pengguna WHERE id_user = ?")
    .get(req.params.id);
  if (!existing) {
    return res.status(404).json({ status: 404, error: "Pengguna tidak ditemukan" });
  }

  db.prepare("UPDATE pengguna SET nama_user = ? WHERE id_user = ?").run(
    String(nama_user).trim(),
    req.params.id
  );

  const updated = db
    .prepare("SELECT id_user, nama_user, username FROM pengguna WHERE id_user = ?")
    .get(req.params.id);

  return res.status(200).json({
    status: 200,
    message: "Data pengguna berhasil diperbarui",
    data: updated
  });
});

app.delete("/api/pengguna/:id", requireAuth, (req, res) => {
  const existing = db
    .prepare("SELECT id_user FROM pengguna WHERE id_user = ?")
    .get(req.params.id);
  if (!existing) {
    return res.status(404).json({ status: 404, error: "Pengguna tidak ditemukan" });
  }

  db.prepare("DELETE FROM pengguna WHERE id_user = ?").run(req.params.id);
  return res.status(200).json({
    status: 200,
    message: "Pengguna berhasil dihapus"
  });
});

// ==================== TUGAS ====================

app.post("/api/tugas", requireAuth, (req, res) => {
  const { judul, deskripsi, status, tanggal_deadline, id_user } = req.body;

  if (!judul || !String(judul).trim()) {
    return res.status(400).json({ status: 400, error: "Judul tugas wajib diisi" });
  }

  const ownerId = id_user ? Number(id_user) : req.user.id_user;
  const owner = db.prepare("SELECT id_user FROM pengguna WHERE id_user = ?").get(ownerId);
  if (!owner) {
    return res.status(404).json({ status: 404, error: "id_user tidak ditemukan" });
  }

  const cleanStatus = status && String(status).trim() ? String(status).trim() : "Belum selesai";
  const result = db
    .prepare(
      "INSERT INTO tugas (judul, deskripsi, status, tanggal_deadline, id_user) VALUES (?, ?, ?, ?, ?)"
    )
    .run(
      String(judul).trim(),
      deskripsi ? String(deskripsi).trim() : null,
      cleanStatus,
      tanggal_deadline || null,
      ownerId
    );

  const taskId = Number(result.lastInsertRowid);
  db.prepare("INSERT INTO aktivitas_tugas (id_tugas, id_user, aksi) VALUES (?, ?, 'tambah')").run(
    taskId,
    req.user.id_user
  );

  const created = db.prepare("SELECT * FROM tugas WHERE id_tugas = ?").get(taskId);
  return res.status(201).json({
    status: 201,
    message: "Tugas berhasil ditambahkan",
    data: created
  });
});

app.get("/api/tugas", requireAuth, (req, res) => {
  const tasks = db
    .prepare(
      `SELECT t.*, p.nama_user, p.username
       FROM tugas t
       JOIN pengguna p ON p.id_user = t.id_user
       ORDER BY t.id_tugas DESC`
    )
    .all();

  return res.status(200).json({
    status: 200,
    jumlah_data: tasks.length,
    data: tasks
  });
});

app.get("/api/tugas/:id", requireAuth, (req, res) => {
  const task = db
    .prepare(
      `SELECT t.*, p.nama_user, p.username
       FROM tugas t
       JOIN pengguna p ON p.id_user = t.id_user
       WHERE t.id_tugas = ?`
    )
    .get(req.params.id);

  if (!task) {
    return res.status(404).json({ status: 404, error: "Tugas tidak ditemukan" });
  }

  db.prepare("INSERT INTO aktivitas_tugas (id_tugas, id_user, aksi) VALUES (?, ?, 'lihat')").run(
    task.id_tugas,
    req.user.id_user
  );

  return res.status(200).json({ status: 200, data: task });
});

app.put("/api/tugas/:id", requireAuth, (req, res) => {
  const existing = db.prepare("SELECT * FROM tugas WHERE id_tugas = ?").get(req.params.id);
  if (!existing) {
    return res.status(404).json({ status: 404, error: "Tugas tidak ditemukan" });
  }

  const { judul, deskripsi, status, tanggal_deadline } = req.body;
  const nextJudul = judul !== undefined ? String(judul).trim() : existing.judul;
  if (!nextJudul) {
    return res.status(400).json({ status: 400, error: "Judul tugas tidak boleh kosong" });
  }

  db.prepare(
    `UPDATE tugas
     SET judul = ?, deskripsi = ?, status = ?, tanggal_deadline = ?
     WHERE id_tugas = ?`
  ).run(
    nextJudul,
    deskripsi !== undefined ? deskripsi : existing.deskripsi,
    status !== undefined ? status : existing.status,
    tanggal_deadline !== undefined ? tanggal_deadline : existing.tanggal_deadline,
    req.params.id
  );

  db.prepare("INSERT INTO aktivitas_tugas (id_tugas, id_user, aksi) VALUES (?, ?, 'edit')").run(
    existing.id_tugas,
    req.user.id_user
  );

  const updated = db.prepare("SELECT * FROM tugas WHERE id_tugas = ?").get(req.params.id);
  return res.status(200).json({
    status: 200,
    message: "Tugas berhasil diperbarui",
    data: updated
  });
});

app.delete("/api/tugas/:id", requireAuth, (req, res) => {
  const existing = db.prepare("SELECT * FROM tugas WHERE id_tugas = ?").get(req.params.id);
  if (!existing) {
    return res.status(404).json({ status: 404, error: "Tugas tidak ditemukan" });
  }

  db.prepare("INSERT INTO aktivitas_tugas (id_tugas, id_user, aksi) VALUES (?, ?, 'hapus')").run(
    existing.id_tugas,
    req.user.id_user
  );
  db.prepare("DELETE FROM tugas WHERE id_tugas = ?").run(req.params.id);

  return res.status(200).json({
    status: 200,
    message: "Tugas berhasil dihapus"
  });
});

// ==================== AKTIVITAS TUGAS ====================

app.get("/api/aktivitas", requireAuth, (req, res) => {
  const logs = db
    .prepare(
      `SELECT a.id_aktivitas, a.id_tugas, a.id_user, a.aksi, a.tanggal_aktivitas,
              p.nama_user, t.judul AS judul_tugas
       FROM aktivitas_tugas a
       LEFT JOIN pengguna p ON p.id_user = a.id_user
       LEFT JOIN tugas t ON t.id_tugas = a.id_tugas
       ORDER BY a.id_aktivitas DESC
       LIMIT 20`
    )
    .all();

  return res.status(200).json({
    status: 200,
    jumlah_data: logs.length,
    data: logs
  });
});

app.listen(PORT, () => {
  console.log(`Aplikasi Manajemen Tugas berjalan di http://localhost:${PORT}`);
});
