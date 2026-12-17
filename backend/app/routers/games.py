from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select
import traceback

from app.database import get_db
from app.models import Game
from app.schemas import GameCreate, GameResponse

router = APIRouter(
    prefix="/api/games",
    tags=["Games"]
)


# CREATE GAME
@router.post("/", response_model=GameResponse, status_code=201)
def create_game(
    game_data: GameCreate,
    db: Session = Depends(get_db)
):
    try:
        game = Game(**game_data.model_dump())

        db.add(game)
        db.commit()
        db.refresh(game)

        return game

    except Exception as error:
        db.rollback()
        print("ERROR CREATING GAME:")
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# GET ALL GAMES
@router.get("/", response_model=list[GameResponse])
def get_games(db: Session = Depends(get_db)):
    try:
        statement = select(Game).order_by(Game.id)
        games = db.scalars(statement).all()

        return games

    except Exception as error:
        print("ERROR FETCHING GAMES:")
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# GET ONE GAME
@router.get("/{game_id}", response_model=GameResponse)
def get_game(
    game_id: int,
    db: Session = Depends(get_db)
):
    try:
        game = db.get(Game, game_id)

        if game is None:
            raise HTTPException(
                status_code=404,
                detail="Game not found"
            )

        return game

    except HTTPException:
        raise

    except Exception as error:
        print("ERROR FETCHING GAME:")
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# UPDATE GAME
@router.put("/{game_id}", response_model=GameResponse)
def update_game(
    game_id: int,
    game_data: GameCreate,
    db: Session = Depends(get_db)
):
    try:
        game = db.get(Game, game_id)

        if game is None:
            raise HTTPException(
                status_code=404,
                detail="Game not found"
            )

        updated_data = game_data.model_dump()

        for key, value in updated_data.items():
            setattr(game, key, value)

        db.commit()
        db.refresh(game)

        return game

    except HTTPException:
        raise

    except Exception as error:
        db.rollback()
        print("ERROR UPDATING GAME:")
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# DELETE GAME
@router.delete("/{game_id}")
def delete_game(
    game_id: int,
    db: Session = Depends(get_db)
):
    try:
        game = db.get(Game, game_id)

        if game is None:
            raise HTTPException(
                status_code=404,
                detail="Game not found"
            )

        db.delete(game)
        db.commit()

        return {
            "message": "Game deleted successfully",
            "game_id": game_id
        }

    except HTTPException:
        raise

    except Exception as error:
        db.rollback()
        print("ERROR DELETING GAME:")
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )