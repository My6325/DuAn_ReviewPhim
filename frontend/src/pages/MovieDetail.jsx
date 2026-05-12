import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import FavoriteButton from "../components/FavoriteButton.jsx";
import ReviewCard from "../components/ReviewCard.jsx";
import StarRating from "../components/StarRating.jsx";
import useAuth from "../hooks/useAuth.js";
import { movieApi, reviewApi } from "../services/api.js";

const backdropBaseUrl = "https://image.tmdb.org/t/p/w1280";
const posterBaseUrl = "https://image.tmdb.org/t/p/w342";

export default function MovieDetail() {
  const { movieId } = useParams();
  const auth = useAuth();
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [movie, setMovie] = useState(null);
  const [rating, setRating] = useState("8");
  const [reviews, setReviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  async function loadMovieDetail() {
    setLoading(true);
    setError("");

    try {
      const [movieData, reviewData] = await Promise.all([
        movieApi.detail(movieId),
        reviewApi.byMovie(movieId),
      ]);
      setMovie(movieData);
      setReviews(reviewData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMovieDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  async function handleReviewSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await reviewApi.create({
        content,
        movie_id: movieId,
        rating: Number(rating),
      });
      setContent("");
      setRating("8");
      const reviewData = await reviewApi.byMovie(movieId);
      setReviews(reviewData);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="muted">Loading movie detail...</p>;
  }

  if (error && !movie) {
    return <p className="form-error">{error}</p>;
  }

  if (!movie) {
    return <p className="muted">Movie not found.</p>;
  }

  return (
    <div className="movie-detail">
      <section
        className="movie-hero"
        style={
          movie.backdrop_path
            ? { backgroundImage: `linear-gradient(90deg, #10131a 0%, rgba(16, 19, 26, 0.72) 100%), url(${backdropBaseUrl}${movie.backdrop_path})` }
            : undefined
        }
      >
        <div className="movie-hero__poster">
          {movie.poster_path ? (
            <img src={`${posterBaseUrl}${movie.poster_path}`} alt={movie.title} />
          ) : (
            <span>No poster</span>
          )}
        </div>
        <div className="movie-hero__content">
          <p className="eyebrow">TMDB #{movie.tmdb_id}</p>
          <h1>{movie.title}</h1>
          <div className="movie-meta">
            <StarRating value={movie.vote_average ?? 0} />
            <span>{movie.release_date ?? "Unknown date"}</span>
            {movie.runtime ? <span>{movie.runtime} minutes</span> : null}
          </div>
          <p>{movie.overview || "No overview available."}</p>
          <div className="genre-list">
            {movie.genres?.map((genre) => (
              <span key={genre.id}>{genre.name}</span>
            ))}
          </div>
          <FavoriteButton movieId={movie.id} />
        </div>
      </section>

      <section className="detail-grid">
        <div className="page-card">
          <h2>Reviews</h2>
          {auth?.isAuthenticated ? (
            <form className="form-stack" onSubmit={handleReviewSubmit}>
              <label>
                Rating
                <input
                  max="10"
                  min="0"
                  onChange={(event) => setRating(event.target.value)}
                  step="0.5"
                  type="number"
                  value={rating}
                />
              </label>
              <label>
                Your review
                <textarea
                  onChange={(event) => setContent(event.target.value)}
                  placeholder="Share your thoughts..."
                  required
                  rows={4}
                  value={content}
                />
              </label>
              <button disabled={submitting} type="submit">
                {submitting ? "Posting..." : "Post review"}
              </button>
            </form>
          ) : (
            <p className="muted">
              <Link to="/login">Login</Link> to write a review.
            </p>
          )}
          {error && <p className="form-error">{error}</p>}
        </div>

        <div className="review-list">
          {reviews.length === 0 ? (
            <section className="page-card">
              <p className="muted">No reviews yet.</p>
            </section>
          ) : (
            reviews.map((review) => <ReviewCard key={review.id} review={review} />)
          )}
        </div>
      </section>
    </div>
  );
}
