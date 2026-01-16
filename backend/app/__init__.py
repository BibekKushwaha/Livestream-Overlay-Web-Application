from flask import Flask
from flask_cors import CORS
from pymongo import MongoClient
from config import Config
import certifi

# MongoDB client
mongo_client = None
db = None

def create_app():
    """Create and configure the Flask application."""
    global mongo_client, db
    
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Enable CORS for frontend
    CORS(app, resources={
        r"/api/*": {
            "origins": ["http://localhost:5173", "http://localhost:5174"],
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"]
        }
    })
    
    # Initialize MongoDB connection with timeout
    try:
        mongo_client = MongoClient(
            Config.MONGODB_URI,
            serverSelectionTimeoutMS=5000,  # 5 second timeout
            connectTimeoutMS=5000,
            tlsCAFile=certifi.where()  # Use certifi for SSL certificates
        )
        # Test connection
        mongo_client.admin.command('ping')
        db = mongo_client.get_database()
        print(f"✅ Connected to MongoDB: {db.name}")
    except Exception as e:
        print(f"⚠️  MongoDB not available: {e}")
        print("📌 Running in local mode (in-memory storage)")
        db = None
    
    # Register blueprints
    from app.routes.overlay_routes import overlay_bp
    from app.routes.settings_routes import settings_bp
    from app.routes.stream_routes import stream_bp
    
    app.register_blueprint(overlay_bp, url_prefix='/api/overlays')
    app.register_blueprint(settings_bp, url_prefix='/api/settings')
    app.register_blueprint(stream_bp)
    
    # Health check route
    @app.route('/api/health')
    def health_check():
        return {
            'status': 'healthy',
            'database': 'connected' if db is not None else 'in-memory'
        }
    
    return app

def get_db():
    """Get the database instance."""
    return db
