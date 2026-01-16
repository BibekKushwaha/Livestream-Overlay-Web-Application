import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    """Application configuration class."""
    MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb://localhost:27017/livesitter')
    FLASK_ENV = os.getenv('FLASK_ENV', 'development')
    DEBUG = os.getenv('FLASK_DEBUG', '1') == '1'
    PORT = int(os.getenv('PORT', 5000))
