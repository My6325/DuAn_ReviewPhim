from typing import Any

import httpx

from app.config import settings


class TMDBService:
    base_url = "https://api.themoviedb.org/3"

    async def _get(self, endpoint: str, params: dict[str, Any] | None = None) -> dict[str, Any]:
        request_params = {
            "api_key": settings.TMDB_API_KEY,
            "language": "vi-VN",
            **(params or {}),
        }
        async with httpx.AsyncClient(base_url=self.base_url, timeout=15.0) as client:
            response = await client.get(endpoint, params=request_params)
            response.raise_for_status()
            return response.json()

    async def get_popular_movies(self, page: int = 1) -> dict[str, Any]:
        return await self._get("/movie/popular", {"page": page})

    async def search_movies(self, query: str, page: int = 1) -> dict[str, Any]:
        return await self._get("/search/movie", {"query": query, "page": page})

    async def discover_by_genre(self, genre_id: int, page: int = 1) -> dict[str, Any]:
        return await self._get("/discover/movie", {"with_genres": genre_id, "page": page})

    async def get_movie_details(self, tmdb_id: int) -> dict[str, Any]:
        return await self._get(f"/movie/{tmdb_id}", {"append_to_response": "videos"})

    async def get_genres(self) -> dict[str, Any]:
        return await self._get("/genre/movie/list")


def extract_trailer_key(tmdb_payload: dict[str, Any]) -> str | None:
    videos = tmdb_payload.get("videos", {}).get("results", [])
    for video in videos:
        if video.get("site") == "YouTube" and video.get("type") == "Trailer":
            return video.get("key")
    return None
