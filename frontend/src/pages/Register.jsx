import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import useAuth from "../hooks/useAuth.js";

export default function Register() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    avatar_url: "",
    bio: "",
    email: "",
    password: "",
    username: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await auth.register({
        ...form,
        avatar_url: form.avatar_url || null,
        bio: form.bio || null,
      });
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-card auth-card">
      <h1>Register</h1>
      <p className="muted">Create an account to start reviewing movies.</p>

      <form className="form-stack" onSubmit={handleSubmit}>
        <label>
          Username
          <input
            autoComplete="username"
            minLength={3}
            name="username"
            onChange={updateField}
            required
            type="text"
            value={form.username}
          />
        </label>

        <label>
          Email
          <input
            autoComplete="email"
            name="email"
            onChange={updateField}
            required
            type="email"
            value={form.email}
          />
        </label>

        <label>
          Password
          <input
            autoComplete="new-password"
            minLength={6}
            name="password"
            onChange={updateField}
            required
            type="password"
            value={form.password}
          />
        </label>

        <label>
          Avatar URL
          <input name="avatar_url" onChange={updateField} type="url" value={form.avatar_url} />
        </label>

        <label>
          Bio
          <textarea name="bio" onChange={updateField} rows={3} value={form.bio} />
        </label>

        {error && <p className="form-error">{error}</p>}

        <button disabled={submitting} type="submit">
          {submitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="muted">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </section>
  );
}
