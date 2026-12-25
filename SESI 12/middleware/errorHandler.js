function errorHandler(err, req, res, next) {
  console.error("SERVER ERROR:", err.message);

  const status = err.status || 500;

  res.status(status).json({
    status,
    error: status === 500
      ? "Terjadi kesalahan pada server"
      : err.message
  });
}

module.exports = errorHandler;
