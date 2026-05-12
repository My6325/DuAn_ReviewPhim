import { useState } from "react";
import { Link } from "react-router-dom";

import favoriteIcon from "../assets/icons/favorite.png";
import useAuth from "../hooks/useAuth.js";
import { favoriteApi } from "../services/api.js";

export default function FavoriteButton({ movieId, onAdded }) {
  const auth = useAuth();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleAddFavorite() {
    if (!movieId) {
      return;
    }

    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      await favoriteApi.add(movieId);
      setMessage("Added to favorites.");
      onAdded?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!auth?.isAuthenticated) {
    return (
      <p className="muted">
        <Link to="/login">Login</Link> to save this movie.
      </p>
    );
  }

  return (
    <div className="action-stack favorite-action">
      <button
        className="favorite-button"
        disabled={submitting}
        type="button"
        onClick={handleAddFavorite}
      >
        <img className="button-icon" src={favoriteIcon} alt="" />
        <span>{submitting ? "Saving..." : "Add to favorites"}</span>
      </button>
      {message && <span className="form-success compact-message">{message}</span>}
      {error && <span className="form-error compact-message">{error}</span>}
    </div>
  );
}
