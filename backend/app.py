from flask import Flask, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import JWTManager
import os

from config import Config
from models import db
from database import insert_mock_data

# Blueprints
from routes.auth import auth_bp
from routes.ai_skin import ai_skin_bp
from routes.styling import styling_bp
from routes.wardrobe import wardrobe_bp
from routes.chatbot import chatbot_bp
from routes.community import community_bp
from routes.analytics import analytics_bp
from routes.admin import admin_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Enable CORS for frontend connectivity
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    
    # Initialize DB & JWT
    db.init_app(app)
    jwt = JWTManager(app)
    
    # Ensure static upload directory exists
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    
    # Register blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(ai_skin_bp, url_prefix='/api/skin')
    app.register_blueprint(styling_bp, url_prefix='/api/styling')
    app.register_blueprint(wardrobe_bp, url_prefix='/api/wardrobe')
    app.register_blueprint(chatbot_bp, url_prefix='/api/chatbot')
    app.register_blueprint(community_bp, url_prefix='/api/community')
    app.register_blueprint(analytics_bp, url_prefix='/api/analytics')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    
    # Serve uploaded images locally
    @app.route('/uploads/<path:filename>')
    def serve_upload(filename):
        return send_from_directory(app.config['UPLOAD_FOLDER'], filename)
        
    # Default root endpoint
    @app.route('/')
    def root():
        return {
            "name": "StyleNova AI Backend Server",
            "status": "Online",
            "version": "1.0.0"
        }
        
    # Setup Database tables and populate data
    with app.app_context():
        try:
            db.create_all()
            insert_mock_data()
            print("Database initialized and populated successfully.")
        except Exception as e:
            print(f"Error during DB initialization: {e}")
            
    return app

if __name__ == '__main__':
    app = create_app()
    app.run(host='0.0.0.0', port=5000, debug=True)
