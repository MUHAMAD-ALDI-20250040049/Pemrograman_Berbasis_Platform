const { db } = require("../db");

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }

  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    const parts = cookieHeader.split(";").map((part) => part.trim());
    for (const part of parts) {
      if (part.startsWith("session_token=")) {
        return decodeURIComponent(part.slice("session_token=".length));
      }
    }
  }

  return null;
}

function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({
      status: 401,
      error: "Akses ditolak. Silakan login terlebih dahulu."
    });
  }

  const session = db
    .prepare(
      `SELECT s.id_sesi, s.token, p.id_user, p.nama_user, p.username
       FROM sesi_login s
       JOIN pengguna p ON p.id_user = s.id_user
       WHERE s.token = ? AND s.aktif = 1`
    )
    .get(token);

  if (!session) {
    return res.status(401).json({
      status: 401,
      error: "Sesi tidak valid atau sudah logout. Silakan login kembali."
    });
  }

  req.user = {
    id_user: session.id_user,
    nama_user: session.nama_user,
    username: session.username
  };
  req.sessionToken = session.token;
  next();
}

module.exports = {
  extractToken,
  requireAuth
};
