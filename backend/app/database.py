from collections.abc import Generator

from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session, declarative_base, sessionmaker

from app.config import settings


def build_database_url() -> str:
    url = make_url(settings.DATABASE_URL)
    query = {key: value for key, value in dict(url.query).items() if key != "pgbouncer"}
    query.setdefault("sslmode", "require")
    return url.set(query=query).render_as_string(hide_password=False)


engine = create_engine(build_database_url(), pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_database_connection() -> bool:
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))
    return True
