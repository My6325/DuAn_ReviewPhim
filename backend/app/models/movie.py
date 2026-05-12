from sqlalchemy import (
    Column,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    Table,
    Text,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.database import Base


movie_genres = Table(
    "movie_genres",
    Base.metadata,
    Column("movie_id", UUID(as_uuid=True), ForeignKey("movies.id", ondelete="CASCADE"), primary_key=True),
    Column("genre_id", ForeignKey("genres.id", ondelete="CASCADE"), primary_key=True),
)


class Movie(Base):
    __tablename__ = "movies"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"), index=True)
    tmdb_id = Column(Integer, unique=True, nullable=False, index=True)
    title = Column(Text, nullable=False, index=True)
    overview = Column(Text, nullable=True)
    poster_path = Column(Text, nullable=True)
    backdrop_path = Column(Text, nullable=True)
    release_date = Column(Date, nullable=True)
    vote_average = Column(Float, nullable=True)
    runtime = Column(Integer, nullable=True)
    cached_at = Column(DateTime(timezone=True), nullable=True)

    genres = relationship("Genre", secondary=movie_genres, back_populates="movies")
    reviews = relationship("Review", back_populates="movie", cascade="all, delete-orphan")
    favorites = relationship("Favorite", back_populates="movie", cascade="all, delete-orphan")


class Genre(Base):
    __tablename__ = "genres"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(Text, nullable=False)
    tmdb_id = Column(Integer, unique=True, nullable=False, index=True)

    movies = relationship("Movie", secondary=movie_genres, back_populates="genres")
