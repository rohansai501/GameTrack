from datetime import date
from pydantic import BaseModel, ConfigDict


class GameCreate(BaseModel):
    title: str
    genre: str | None = None
    developer: str | None = None
    release_date: date | None = None
    description: str | None = None


class GameResponse(BaseModel):
    id: int
    title: str
    genre: str | None
    developer: str | None
    release_date: date | None
    description: str | None

    model_config = ConfigDict(from_attributes=True)