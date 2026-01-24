import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')
    SQLALCHEMY_DATABASE_URI = os.getenv('DATABASE_URL', 'sqlite:///learnr.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Socket.IO settings
    SOCKETIO_CORS_ALLOWED_ORIGINS = "*"  # Configure appropriately for production
    
    # OpenAI settings
    OPENAI_API_KEY = os.getenv('OPENAI_API_KEY')
