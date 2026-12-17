from sqlalchemy import String, Integer, Text, Date
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Game(Base):
    __tablename__ = "games"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    title: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
        index=True
    )

    genre: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    developer: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True
    )

    release_date: Mapped[Date | None] = mapped_column(
        Date,
        nullable=True
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )