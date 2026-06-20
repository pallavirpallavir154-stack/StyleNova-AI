import os
from datetime import timedelta
from dotenv import load_dotenv

load_dotenv()

class Config:
    # Basic Config
    SECRET_KEY = os.environ.get('SECRET_KEY', 'stylenova-super-secret-key-13579')
    
    # SQLAlchemy Configuration: default to sqlite for local dev, easily connect to MySQL via environment variables
    # Expected MySQL URI format: mysql+pymysql://username:password@localhost/db_name
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        'DATABASE_URL', 
        'sqlite:///' + os.path.join(os.path.abspath(os.path.dirname(__file__)), 'stylenova.db')
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # JWT Config
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'jwt-stylenova-secret-key-24680')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(days=7)
    
    # AI and External APIs
    GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY', '')
    WEATHER_API_KEY = os.environ.get('WEATHER_API_KEY', '')
    
    # Folder paths
    UPLOAD_FOLDER = os.path.join(os.path.abspath(os.path.dirname(__file__)), 'uploads')
    
    # Ensure upload directory exists
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)
