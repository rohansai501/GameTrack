from app.routers import games
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="GameTrack API",
    description="Gaming statistics and social platform",
    version="0.1.0"
)

# Allow our React frontend to communicate with Python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(games.router)
@app.get("/")
def home():
    return {
        "message": "Welcome to GameTrack!"
    }

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "application": "GameTrack",
        "version": "0.1.0"
    }
