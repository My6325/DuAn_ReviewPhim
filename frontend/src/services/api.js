const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";
const TOKEN_KEY = "movie_review_token";

// #region agent log
function agentDebugLog(message, data, hypothesisId) {
  fetch("http://127.0.0.1:7250/ingest/40ce915c-a033-45b5-916a-939f1c2f5b4d", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "0c7339" },
    body: JSON.stringify({
      sessionId: "0c7339",
      runId: "avatar-upload-initial",
      hypothesisId,
      location: "frontend/src/services/api.js",
      message,
      data,
      timestamp: Date.now(),
    }),
  }).catch(() => {});
}
// #endregion

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const { body, headers = {}, auth = false, ...rest } = options;
  const token = getAuthToken();
  const isFormData = body instanceof FormData;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(auth && token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body === undefined || isFormData ? body : JSON.stringify(body),
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json();
  if (!response.ok) {
    const detail = Array.isArray(data.detail)
      ? data.detail.map((item) => item.msg).join(", ")
      : data.detail;
    if (path === "/users/me/avatar") {
      // #region agent log
      agentDebugLog(
        "frontend received avatar upload error response",
        { status: response.status, detail: detail || "API request failed" },
        "H1,H2,H4",
      );
      // #endregion
    }
    throw new Error(detail || "API request failed");
  }

  return data;
}

export const authApi = {
  register: (payload) => request("/auth/register", { method: "POST", body: payload }),
  login: async (payload) => {
    const data = await request("/auth/login", { method: "POST", body: payload });
    setAuthToken(data.access_token);
    return data;
  },
  logout: () => {
    clearAuthToken();
    return request("/auth/logout", { method: "POST" });
  },
};

export const movieApi = {
  list: (params = {}) => request(`/movies?${new URLSearchParams(params)}`),
  search: (q, params = {}) => request(`/movies/search?${new URLSearchParams({ q, ...params })}`),
  byGenre: (genreId, params = {}) =>
    request(`/movies/genre/${genreId}?${new URLSearchParams(params)}`),
  genres: () => request("/movies/genres"),
  detail: (movieId) => request(`/movies/${movieId}`),
  cacheFromTmdb: (tmdbId) => request(`/movies/tmdb/${tmdbId}`, { method: "POST" }),
};

export const userApi = {
  me: () => request("/users/me", { auth: true }),
  updateMe: (payload) => request("/users/me", { method: "PUT", body: payload, auth: true }),
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append("avatar", file);
    // #region agent log
    agentDebugLog(
      "frontend prepared avatar upload request",
      {
        apiBaseUrl: API_BASE_URL,
        hasToken: Boolean(getAuthToken()),
        fileSize: file?.size ?? 0,
        fileType: file?.type ?? "",
      },
      "H2,H3",
    );
    // #endregion
    return request("/users/me/avatar", { method: "POST", body: formData, auth: true });
  },
  favorites: () => request("/users/me/favorites", { auth: true }),
};

export const reviewApi = {
  byMovie: (movieId) => request(`/reviews/movie/${movieId}`),
  create: (payload) => request("/reviews", { method: "POST", body: payload, auth: true }),
  update: (reviewId, payload) =>
    request(`/reviews/${reviewId}`, { method: "PUT", body: payload, auth: true }),
  remove: (reviewId) => request(`/reviews/${reviewId}`, { method: "DELETE", auth: true }),
};

export const commentApi = {
  byReview: (reviewId) => request(`/comments/review/${reviewId}`),
  create: (payload) => request("/comments", { method: "POST", body: payload, auth: true }),
  remove: (commentId) => request(`/comments/${commentId}`, { method: "DELETE", auth: true }),
};

export const favoriteApi = {
  list: () => request("/favorites", { auth: true }),
  add: (movieId) => request("/favorites", { method: "POST", body: { movie_id: movieId }, auth: true }),
  remove: (favoriteId) => request(`/favorites/${favoriteId}`, { method: "DELETE", auth: true }),
};

export const reactionApi = {
  list: (targetType, targetId) => request(`/reactions/${targetType}/${targetId}`),
  upsert: (payload) => request("/reactions", { method: "POST", body: payload, auth: true }),
  remove: (reactionId) => request(`/reactions/${reactionId}`, { method: "DELETE", auth: true }),
};
