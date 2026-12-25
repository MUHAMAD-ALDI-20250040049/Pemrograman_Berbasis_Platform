require("dotenv").config();

const express = require("express");
const validateQuery = require("./middleware/validateQuery");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 3000;
const TMDB_API_KEY = process.env.TMDB_API_KEY;

app.use(express.json());

// Endpoint utama untuk memastikan server aktif.
app.get("/", (req, res) => {
  res.json({
    message: "TMDb API berjalan",
    endpoint: "/movie/search?q=avatar"
  });
});

// Mencari film berdasarkan judul melalui TMDb API.
app.get("/movie/search", validateQuery, async (req, res, next) => {
  try {
    if (!TMDB_API_KEY) {
      const error = new Error("TMDB_API_KEY belum diatur pada file .env");
      error.status = 500;
      throw error;
    }

    const url = new URL("https://api.themoviedb.org/3/search/movie");
    url.searchParams.set("api_key", TMDB_API_KEY);
    url.searchParams.set("query", req.movieQuery);

    const response = await fetch(url);

    if (response.status === 401) {
      return res.status(401).json({
        status: 401,
        error: "API Key TMDb tidak valid"
      });
    }

    if (!response.ok) {
      const error = new Error("Gagal mendapatkan data dari TMDb API");
      error.status = response.status;
      throw error;
    }

    const result = await response.json();

    if (!Array.isArray(result.results) || result.results.length === 0) {
      return res.status(404).json({
        status: 404,
        error: "Film tidak ditemukan"
      });
    }

    const movies = result.results.map((movie) => ({
      id: movie.id,
      judul: movie.title,
      rilis: movie.release_date || null,
      rating: movie.vote_average
    }));

    return res.status(200).json({
      status: 200,
      jumlah_data: movies.length,
      data: movies
    });
  } catch (error) {
    next(error);
  }
});

// Error handler harus dipasang setelah seluruh route.
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
