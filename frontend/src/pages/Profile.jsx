import { useEffect, useState } from "react";

import editIcon from "../assets/icons/edit.svg";
import MovieCard from "../components/MovieCard.jsx";
import useAuth from "../hooks/useAuth.js";
import { favoriteApi, userApi } from "../services/api.js";

export default function Profile() {
  const auth = useAuth();
  const [avatarEditorOpen, setAvatarEditorOpen] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [form, setForm] = useState({
    avatar_url: auth?.user?.avatar_url ?? "",
    bio: auth?.user?.bio ?? "",
    username: auth?.user?.username ?? "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [favorites, setFavorites] = useState([]);
  const [favoritesError, setFavoritesError] = useState("");
  const [favoritesLoading, setFavoritesLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    if (auth?.user) {
      setForm({
        avatar_url: auth.user.avatar_url ?? "",
        bio: auth.user.bio ?? "",
        username: auth.user.username ?? "",
      });
    }
  }, [auth?.user]);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview("");
      return undefined;
    }

    const previewUrl = URL.createObjectURL(avatarFile);
    setAvatarPreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [avatarFile]);

  async function loadFavorites() {
    setFavoritesError("");
    setFavoritesLoading(true);

    try {
      const data = await userApi.favorites();
      setFavorites(data);
    } catch (err) {
      setFavoritesError(err.message);
    } finally {
      setFavoritesLoading(false);
    }
  }

  useEffect(() => {
    if (auth?.isAuthenticated) {
      loadFavorites();
    }
  }, [auth?.isAuthenticated]);

  if (!auth?.user) {
    return null;
  }

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function handleAvatarSelect(event) {
    setMessage("");
    setError("");
    setAvatarFile(event.target.files?.[0] ?? null);
  }

  async function handleAvatarUpload() {
    if (!avatarFile) {
      setError("Please choose an avatar image first.");
      return;
    }

    setMessage("");
    setError("");
    setUploadingAvatar(true);

    try {
      const updatedUser = await userApi.uploadAvatar(avatarFile);
      setForm((current) => ({
        ...current,
        avatar_url: updatedUser.avatar_url ?? "",
      }));
      setAvatarFile(null);
      setAvatarEditorOpen(false);
      await auth.refreshMe();
      setMessage("Avatar uploaded.");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setSubmitting(true);

    try {
      await userApi.updateMe({
        avatar_url: form.avatar_url || null,
        bio: form.bio || null,
        username: form.username,
      });
      await auth.refreshMe();
      setMessage("Profile updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function closeAvatarEditor() {
    setAvatarEditorOpen(false);
    setAvatarFile(null);
  }

  async function handleRemoveFavorite(favoriteId) {
    setFavoritesError("");

    try {
      await favoriteApi.remove(favoriteId);
      await loadFavorites();
    } catch (err) {
      setFavoritesError(err.message);
    }
  }

  return (
    <div className="profile-page">
      <div className="profile-grid">
        <section className="page-card">
          <h1>Profile</h1>
          <div className="profile-avatar-block">
            <div className="avatar-preview profile-avatar-preview">
              {auth.user.avatar_url ? (
                <img src={auth.user.avatar_url} alt={`${auth.user.username} avatar`} />
              ) : (
                <span>{auth.user.username.slice(0, 1).toUpperCase()}</span>
              )}
            </div>
            <button
              aria-label="Edit avatar"
              className="avatar-edit-button"
              onClick={() => setAvatarEditorOpen((current) => !current)}
              type="button"
            >
              <img src={editIcon} alt="" />
            </button>
          </div>
          {avatarEditorOpen && (
            <div className="avatar-upload-flow">
              <div className="avatar-preview avatar-preview--small">
                {avatarPreview || form.avatar_url ? (
                  <img src={avatarPreview || form.avatar_url} alt="Avatar preview" />
                ) : (
                  <span>{form.username.slice(0, 1).toUpperCase()}</span>
                )}
              </div>
              <label>
                Choose avatar image
                <input
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarSelect}
                  type="file"
                />
              </label>
              <div className="avatar-upload-actions">
                <button
                  disabled={!avatarFile || uploadingAvatar}
                  onClick={handleAvatarUpload}
                  type="button"
                >
                  {uploadingAvatar ? "Uploading..." : "Upload"}
                </button>
                <button className="secondary-button" onClick={closeAvatarEditor} type="button">
                  Cancel
                </button>
              </div>
            </div>
          )}
          <p className="muted">{auth.user.email}</p>
          <dl className="profile-list">
            <dt>User ID</dt>
            <dd>{auth.user.id}</dd>
            <dt>Username</dt>
            <dd>{auth.user.username}</dd>
            <dt>Bio</dt>
            <dd>{auth.user.bio || "No bio yet"}</dd>
          </dl>
        </section>

        <section className="page-card">
          <h2>Edit profile</h2>
          <form className="form-stack" onSubmit={handleSubmit}>
            <label>
              Username
              <input name="username" onChange={updateField} required value={form.username} />
            </label>

            <label>
              Avatar URL
              <input name="avatar_url" onChange={updateField} type="url" value={form.avatar_url} />
            </label>

            <label>
              Bio
              <textarea name="bio" onChange={updateField} rows={4} value={form.bio} />
            </label>

            {message && <p className="form-success">{message}</p>}
            {error && <p className="form-error">{error}</p>}

            <button disabled={submitting} type="submit">
              {submitting ? "Saving..." : "Save profile"}
            </button>
          </form>
        </section>
      </div>

      <section className="page-card">
        <h2>Favorite movies</h2>
        {favoritesError && <p className="form-error">{favoritesError}</p>}
        {favoritesLoading ? (
          <p className="muted">Loading favorites...</p>
        ) : favorites.length === 0 ? (
          <p className="muted">No favorite movies yet.</p>
        ) : (
          <div className="movie-grid">
            {favorites.map((favorite) => (
              <div className="favorite-card" key={favorite.id}>
                <MovieCard movie={favorite.movie} />
                <button type="button" onClick={() => handleRemoveFavorite(favorite.id)}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
