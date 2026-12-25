const path = require("node:path");
const crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const dbPath = path.join(__dirname, "todolist.sqlite");
const db = new DatabaseSync(dbPath);

db.exec("PRAGMA foreign_keys = ON;");

db.exec(`
  CREATE TABLE IF NOT EXISTS pengguna (
    id_user INTEGER PRIMARY KEY AUTOINCREMENT,
    nama_user TEXT NOT NULL,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sesi_login (
    id_sesi INTEGER PRIMARY KEY AUTOINCREMENT,
    id_user INTEGER NOT NULL,
    token TEXT NOT NULL UNIQUE,
    dibuat_pada TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    aktif INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (id_user) REFERENCES pengguna(id_user) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS tugas (
    id_tugas INTEGER PRIMARY KEY AUTOINCREMENT,
    judul TEXT NOT NULL,
    deskripsi TEXT,
    status TEXT NOT NULL DEFAULT 'Belum selesai',
    tanggal_deadline TEXT,
    id_user INTEGER NOT NULL,
    FOREIGN KEY (id_user) REFERENCES pengguna(id_user) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS aktivitas_tugas (
    id_aktivitas INTEGER PRIMARY KEY AUTOINCREMENT,
    id_tugas INTEGER,
    id_user INTEGER,
    aksi TEXT NOT NULL CHECK (aksi IN ('tambah', 'lihat', 'edit', 'hapus')),
    tanggal_aktivitas TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (id_tugas) REFERENCES tugas(id_tugas) ON DELETE SET NULL,
    FOREIGN KEY (id_user) REFERENCES pengguna(id_user) ON DELETE SET NULL
  );
`);

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const [salt, key] = String(storedHash).split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function seedInitialData() {
  const userCount = db.prepare("SELECT COUNT(*) AS total FROM pengguna").get().total;
  if (userCount === 0) {
    const insertUser = db.prepare(
      "INSERT INTO pengguna (nama_user, username, password_hash) VALUES (?, ?, ?)"
    );
    const res = insertUser.run("Kelompok 4", "admin", hashPassword("admin123"));
    const userId = res.lastInsertRowid;

    const insertTask = db.prepare(
      "INSERT INTO tugas (judul, deskripsi, status, tanggal_deadline, id_user) VALUES (?, ?, ?, ?, ?)"
    );
    const t1 = insertTask.run(
      "Menambahkan Fitur Login & Logout",
      "Implementasi autentikasi pengguna dan sesi login/logout pada aplikasi manajemen tugas.",
      "Selesai",
      "2026-12-23",
      userId
    );
    const t2 = insertTask.run(
      "Membuat Dokumentasi API",
      "Melengkapi rancangan endpoint pengguna, tugas, dan auth.",
      "Sedang dikerjakan",
      "2026-12-25",
      userId
    );

    const insertActivity = db.prepare(
      "INSERT INTO aktivitas_tugas (id_tugas, id_user, aksi) VALUES (?, ?, ?)"
    );
    insertActivity.run(t1.lastInsertRowid, userId, "tambah");
    insertActivity.run(t2.lastInsertRowid, userId, "tambah");
  }
}

seedInitialData();

module.exports = {
  db,
  hashPassword,
  verifyPassword
};
