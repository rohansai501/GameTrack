import os
from dotenv import load_dotenv
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

load_dotenv(BASE_DIR / ".env")

password = os.getenv("DB_PASSWORD")

if password:
    print("Database password loaded successfully!")
else:
    print("Database password NOT found!")