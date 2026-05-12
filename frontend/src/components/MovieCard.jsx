import { Link } from "react-router-dom";

const posterBaseUrl = "https://image.tmdb.org/t/p/w342";

export default function MovieCard({ movie }) {
  if (!movie) {
    return null;
  }

  return (
    <article className="movie-card">
      <Link to={`/movies/${movie.id}`}>
        <div className="movie-card__poster">
          {movie.poster_path ? (
            <img src={`${posterBaseUrl}${movie.poster_path}`} alt={movie.title} />
          ) : (
            <span>No poster</span>
          )}
        </div>
        <div className="movie-card__body">
          <h3>{movie.title}</h3>
          <p className="muted">{movie.release_date ?? "Unknown release date"}</p>
          <p className="movie-card__rating">{movie.vote_average ?? "N/A"} / 10</p>
        </div>
      </Link>
    </article>
  );
}
