from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import check_database_connection
from app.routes import auth, comments, favorites, movies, reactions, reviews, users


app = FastAPI(
    title="Movie Review API",
    description="Backend API for the Movie Review Web App.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/health/db")
def health_db() -> dict[str, str]:
    check_database_connection()
    return {"status": "ok", "database": "connected"}


app.include_router(auth.router)
app.include_router(movies.router)
app.include_router(users.router)
app.include_router(reviews.router)
app.include_router(comments.router)
app.include_router(favorites.router)
app.include_router(reactions.router)
