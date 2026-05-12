import { useEffect, useState } from "react";

import searchIcon from "../assets/icons/search.png";
import MovieCard from "../components/MovieCard.jsx";
import { movieApi } from "../services/api.js";

export default function Home() {
  const [genreId, setGenreId] = useState("");
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [movies, setMovies] = useState([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  async function loadMovies({ nextGenreId = genreId, nextQuery = query } = {}) {
    setLoading(true);
    setError("");

    try {
      let data;
      if (nextQuery.trim()) {
        data = await movieApi.search(nextQuery.trim());
      } else if (nextGenreId) {
        data = await movieApi.byGenre(nextGenreId);
      } else {
        data = await movieApi.list();
      }
      setMovies(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [genreData, movieData] = await Promise.all([movieApi.genres(), movieApi.list()]);
        setGenres(genreData);
        setMovies(movieData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadInitialData();
  }, []);

  function handleSearch(event) {
    event.preventDefault();
    loadMovies({ nextQuery: query });
  }

  function handleGenreChange(event) {
    const nextGenreId = event.target.value;
    setGenreId(nextGenreId);
    setQuery("");
    loadMovies({ nextGenreId, nextQuery: "" });
  }

  return (
    <div className="home-page">
      <section className="hero-card">
        <div>
          <p className="eyebrow">Movie Review Web App</p>
          <h1>Discover movies, write reviews, and save your favorites.</h1>
          <p className="muted">Search TMDB-backed movies cached in Supabase by your FastAPI backend.</p>
        </div>

        <form className="search-panel" onSubmit={handleSearch}>
          <label className="search-field">
            <input
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search movies..."
              type="search"
              value={query}
            />
            <button className="search-icon-button" type="submit" aria-label="Search movies">
              <img src={searchIcon} alt="" />
            </button>
          </label>
          <select onChange={handleGenreChange} value={genreId}>
            <option value="">All genres</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.tmdb_id}>
                {genre.name}
              </option>
            ))}
          </select>
        </form>
      </section>

      {error && <p className="form-error">{error}</p>}
      {loading ? (
        <p className="muted">Loading movies...</p>
      ) : movies.length === 0 ? (
        <section className="page-card">
          <p className="muted">No movies found.</p>
        </section>
      ) : (
        <section className="movie-grid">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </section>
      )}
    </div>
  );
}
