CREATE DATABASE IF NOT EXISTS db_todolist
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE db_todolist;

CREATE TABLE IF NOT EXISTS pengguna (
  id_user INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama_user VARCHAR(100) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  PRIMARY KEY (id_user)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sesi_login (
  id_sesi BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_user INT UNSIGNED NOT NULL,
  token VARCHAR(128) NOT NULL UNIQUE,
  dibuat_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  aktif BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id_sesi),
  INDEX idx_sesi_token (token),
  CONSTRAINT fk_sesi_pengguna
    FOREIGN KEY (id_user) REFERENCES pengguna (id_user)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tugas (
  id_tugas INT UNSIGNED NOT NULL AUTO_INCREMENT,
  judul VARCHAR(150) NOT NULL,
  deskripsi TEXT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'Belum selesai',
  tanggal_deadline DATE NULL,
  id_user INT UNSIGNED NOT NULL,
  PRIMARY KEY (id_tugas),
  INDEX idx_tugas_id_user (id_user),
  INDEX idx_tugas_status (status),
  INDEX idx_tugas_deadline (tanggal_deadline),
  CONSTRAINT fk_tugas_pengguna
    FOREIGN KEY (id_user) REFERENCES pengguna (id_user)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- Riwayat aksi untuk tambah, lihat, edit, dan hapus tugas.
-- id_tugas dibuat NULL saat tugas dihapus agar riwayat tetap tersimpan.
CREATE TABLE IF NOT EXISTS aktivitas_tugas (
  id_aktivitas BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_tugas INT UNSIGNED NULL,
  id_user INT UNSIGNED NULL,
  aksi ENUM('tambah', 'lihat', 'edit', 'hapus') NOT NULL,
  tanggal_aktivitas TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_aktivitas),
  INDEX idx_aktivitas_tugas (id_tugas),
  INDEX idx_aktivitas_user (id_user),
  INDEX idx_aktivitas_aksi (aksi),
  CONSTRAINT fk_aktivitas_tugas
    FOREIGN KEY (id_tugas) REFERENCES tugas (id_tugas)
    ON UPDATE CASCADE
    ON DELETE SET NULL,
  CONSTRAINT fk_aktivitas_pengguna
    FOREIGN KEY (id_user) REFERENCES pengguna (id_user)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB;
