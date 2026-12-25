function validateQuery(req, res, next) {
  const query = req.query.q;

  if (typeof query !== "string" || !query.trim()) {
    return res.status(400).json({
      status: 400,
      error: "Parameter q (judul film) wajib diisi"
    });
  }

  if (query.trim().length < 3) {
    return res.status(400).json({
      status: 400,
      error: "Judul film minimal 3 karakter"
    });
  }

  req.movieQuery = query.trim();
  next();
}

module.exports = validateQuery;
