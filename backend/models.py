from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
import json

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    role = db.Column(db.String(20), default='user') # 'user' or 'admin'
    is_verified = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Profile Profile Fields
    profile_picture = db.Column(db.String(256), nullable=True)
    age = db.Column(db.Integer, nullable=True)
    gender = db.Column(db.String(20), nullable=True)
    skin_type = db.Column(db.String(50), nullable=True) # dry, oily, combination, sensitive, normal
    skin_concern = db.Column(db.String(100), nullable=True) # acne, dark_circles, aging, etc.
    style_preference = db.Column(db.String(100), nullable=True) # casual, formal, college, party
    student_budget = db.Column(db.Boolean, default=False)
    
    # Relationships
    skin_analyses = db.relationship('SkinAnalysis', backref='user', lazy=True, cascade="all, delete-orphan")
    routines = db.relationship('SkincareRoutine', backref='user', lazy=True, cascade="all, delete-orphan")
    wardrobe_items = db.relationship('WardrobeItem', backref='user', lazy=True, cascade="all, delete-orphan")
    wellness_logs = db.relationship('WellnessLog', backref='user', lazy=True, cascade="all, delete-orphan")
    confidence_logs = db.relationship('ConfidenceLog', backref='user', lazy=True, cascade="all, delete-orphan")
    glowup_plans = db.relationship('GlowUpPlan', backref='user', lazy=True, cascade="all, delete-orphan")
    user_challenges = db.relationship('UserChallenge', backref='user', lazy=True, cascade="all, delete-orphan")
    badges = db.relationship('UserBadge', backref='user', lazy=True, cascade="all, delete-orphan")
    posts = db.relationship('Post', backref='user', lazy=True, cascade="all, delete-orphan")
    comments = db.relationship('Comment', backref='user', lazy=True, cascade="all, delete-orphan")
    saved_posts = db.relationship('SavedPost', backref='user', lazy=True, cascade="all, delete-orphan")
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
        
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
        
    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'role': self.role,
            'is_verified': self.is_verified,
            'profile_picture': self.profile_picture,
            'age': self.age,
            'gender': self.gender,
            'skin_type': self.skin_type,
            'skin_concern': self.skin_concern,
            'style_preference': self.style_preference,
            'student_budget': self.student_budget,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class SkinAnalysis(db.Model):
    __tablename__ = 'skin_analyses'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    image_path = db.Column(db.String(256), nullable=False)
    
    # Analysis outputs
    skin_health_score = db.Column(db.Integer, default=70)
    acne_severity = db.Column(db.String(20), default='None') # None, Mild, Moderate, Severe
    pimples_count = db.Column(db.Integer, default=0)
    dark_circle_severity = db.Column(db.String(20), default='None') # None, Mild, Moderate, Severe
    pigmentation_level = db.Column(db.String(20), default='None') # None, Mild, Moderate, Severe
    oily_index = db.Column(db.Integer, default=50) # 0-100
    dry_index = db.Column(db.Integer, default=50) # 0-100
    texture_grade = db.Column(db.String(20), default='Good') # Smooth, Rough, Normal, Good
    
    # Skin Tone & Undertone
    skin_tone = db.Column(db.String(50), nullable=True) # Fair, Medium, Olive, Deep, etc.
    undertone = db.Column(db.String(50), nullable=True) # Warm, Cool, Neutral
    
    # Recommendations (Stored as JSON Text)
    color_palette = db.Column(db.Text, nullable=True) # Outfit, makeup, hair, jewelry compatible colors
    recommendations_json = db.Column(db.Text, nullable=True)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def get_recommendations(self):
        try:
            return json.loads(self.recommendations_json) if self.recommendations_json else {}
        except Exception:
            return {}
            
    def set_recommendations(self, data):
        self.recommendations_json = json.dumps(data)
        
    def get_color_palette(self):
        try:
            return json.loads(self.color_palette) if self.color_palette else {}
        except Exception:
            return {}
            
    def set_color_palette(self, data):
        self.color_palette = json.dumps(data)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'image_path': self.image_path,
            'skin_health_score': self.skin_health_score,
            'acne_severity': self.acne_severity,
            'pimples_count': self.pimples_count,
            'dark_circle_severity': self.dark_circle_severity,
            'pigmentation_level': self.pigmentation_level,
            'oily_index': self.oily_index,
            'dry_index': self.dry_index,
            'texture_grade': self.texture_grade,
            'skin_tone': self.skin_tone,
            'undertone': self.undertone,
            'color_palette': self.get_color_palette(),
            'recommendations': self.get_recommendations(),
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class SkincareRoutine(db.Model):
    __tablename__ = 'skincare_routines'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    time_of_day = db.Column(db.String(20), nullable=False) # 'morning' or 'night'
    step_number = db.Column(db.Integer, nullable=False)
    step_name = db.Column(db.String(100), nullable=False)
    product_category = db.Column(db.String(100), nullable=False) # Cleanser, Toner, Serum, Moisturizer, Sunscreen, etc.
    instructions = db.Column(db.Text, nullable=True)
    is_active = db.Column(db.Boolean, default=True)
    
    logs = db.relationship('RoutineLog', backref='routine', lazy=True, cascade="all, delete-orphan")
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'time_of_day': self.time_of_day,
            'step_number': self.step_number,
            'step_name': self.step_name,
            'product_category': self.product_category,
            'instructions': self.instructions,
            'is_active': self.is_active
        }

class RoutineLog(db.Model):
    __tablename__ = 'routine_logs'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    routine_id = db.Column(db.Integer, db.ForeignKey('skincare_routines.id', ondelete='CASCADE'), nullable=False)
    log_date = db.Column(db.Date, nullable=False, default=datetime.utcnow().date)
    is_completed = db.Column(db.Boolean, default=True)
    logged_at = db.Column(db.DateTime, default=datetime.utcnow)

class WardrobeItem(db.Model):
    __tablename__ = 'wardrobe_items'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    image_path = db.Column(db.String(256), nullable=False)
    category = db.Column(db.String(50), nullable=False) # Tops, Bottoms, Outerwear, Footwear, Accessories, Dresses
    subcategory = db.Column(db.String(50), nullable=True) # T-Shirt, Jeans, Jacket, Sneakers, etc.
    color = db.Column(db.String(50), nullable=True)
    style_score = db.Column(db.Integer, default=75) # Calculated AI Style/Outfit score
    feedback = db.Column(db.Text, nullable=True)
    is_favorite = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'image_path': self.image_path,
            'category': self.category,
            'subcategory': self.subcategory,
            'color': self.color,
            'style_score': self.style_score,
            'feedback': self.feedback,
            'is_favorite': self.is_favorite,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class WellnessLog(db.Model):
    __tablename__ = 'wellness_logs'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    log_date = db.Column(db.Date, nullable=False, default=datetime.utcnow().date)
    water_intake_ml = db.Column(db.Integer, default=0)
    sleep_hours = db.Column(db.Float, default=0.0)
    stress_level = db.Column(db.Integer, default=5) # 1-10
    wellness_score = db.Column(db.Integer, default=70) # Calculated out of 100
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def calculate_score(self):
        # Basic scoring algorithm:
        # Water: up to 2500ml gets 35 points
        # Sleep: 7-9 hours gets 35 points
        # Stress: low stress (1-3) gets 30 points
        score = 0
        score += min(35, int((self.water_intake_ml / 2500.0) * 35))
        if 7.0 <= self.sleep_hours <= 9.0:
            score += 35
        elif 5.0 <= self.sleep_hours < 7.0 or 9.0 < self.sleep_hours <= 10.0:
            score += 20
        else:
            score += 10
            
        score += max(0, 30 - (self.stress_level - 1) * 3)
        self.wellness_score = min(100, max(0, score))
        return self.wellness_score

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'log_date': self.log_date.isoformat() if self.log_date else None,
            'water_intake_ml': self.water_intake_ml,
            'sleep_hours': self.sleep_hours,
            'stress_level': self.stress_level,
            'wellness_score': self.wellness_score
        }

class ConfidenceLog(db.Model):
    __tablename__ = 'confidence_logs'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    log_date = db.Column(db.Date, nullable=False, default=datetime.utcnow().date)
    confidence_score = db.Column(db.Integer, default=75) # 0-100
    skincare_consistency = db.Column(db.Integer, default=50) # Percent completed
    wellness_score = db.Column(db.Integer, default=70)
    outfit_score = db.Column(db.Integer, default=75)
    community_engagement = db.Column(db.Integer, default=50)
    wellness_habits = db.Column(db.Integer, default=50)
    tips_json = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def get_tips(self):
        try:
            return json.loads(self.tips_json) if self.tips_json else []
        except Exception:
            return []
            
    def set_tips(self, data):
        self.tips_json = json.dumps(data)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'log_date': self.log_date.isoformat() if self.log_date else None,
            'confidence_score': self.confidence_score,
            'skincare_consistency': self.skincare_consistency,
            'wellness_score': self.wellness_score,
            'outfit_score': self.outfit_score,
            'community_engagement': self.community_engagement,
            'wellness_habits': self.wellness_habits,
            'tips': self.get_tips()
        }

class GlowUpPlan(db.Model):
    __tablename__ = 'glowup_plans'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    plan_type = db.Column(db.String(20), nullable=False) # '7-day', '30-day', '90-day'
    start_date = db.Column(db.Date, default=datetime.utcnow().date)
    progress = db.Column(db.Integer, default=0) # 0-100 percent
    is_active = db.Column(db.Boolean, default=True)
    
    tasks = db.relationship('GlowUpTask', backref='plan', lazy=True, cascade="all, delete-orphan")
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'plan_type': self.plan_type,
            'start_date': self.start_date.isoformat() if self.start_date else None,
            'progress': self.progress,
            'is_active': self.is_active,
            'tasks': [task.to_dict() for task in self.tasks]
        }

class GlowUpTask(db.Model):
    __tablename__ = 'glowup_tasks'
    
    id = db.Column(db.Integer, primary_key=True)
    plan_id = db.Column(db.Integer, db.ForeignKey('glowup_plans.id', ondelete='CASCADE'), nullable=False)
    day_number = db.Column(db.Integer, nullable=False)
    task_description = db.Column(db.String(256), nullable=False)
    is_completed = db.Column(db.Boolean, default=False)
    completed_at = db.Column(db.DateTime, nullable=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'plan_id': self.plan_id,
            'day_number': self.day_number,
            'task_description': self.task_description,
            'is_completed': self.is_completed,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None
        }

class Challenge(db.Model):
    __tablename__ = 'challenges'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(50), nullable=False) # beauty, fashion, self-care
    points = db.Column(db.Integer, default=50)
    duration_days = db.Column(db.Integer, default=1)
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'category': self.category,
            'points': self.points,
            'duration_days': self.duration_days
        }

class UserChallenge(db.Model):
    __tablename__ = 'user_challenges'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    challenge_id = db.Column(db.Integer, db.ForeignKey('challenges.id', ondelete='CASCADE'), nullable=False)
    start_date = db.Column(db.Date, default=datetime.utcnow().date)
    streak_count = db.Column(db.Integer, default=0)
    is_completed = db.Column(db.Boolean, default=False)
    last_logged_date = db.Column(db.Date, nullable=True)
    
    challenge = db.relationship('Challenge')
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'challenge_id': self.challenge_id,
            'start_date': self.start_date.isoformat() if self.start_date else None,
            'streak_count': self.streak_count,
            'is_completed': self.is_completed,
            'last_logged_date': self.last_logged_date.isoformat() if self.last_logged_date else None,
            'challenge_details': self.challenge.to_dict() if self.challenge else None
        }

class UserBadge(db.Model):
    __tablename__ = 'user_badges'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    badge_name = db.Column(db.String(100), nullable=False)
    badge_description = db.Column(db.String(256), nullable=True)
    unlocked_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'badge_name': self.badge_name,
            'badge_description': self.badge_description,
            'unlocked_at': self.unlocked_at.isoformat() if self.unlocked_at else None
        }

class Post(db.Model):
    __tablename__ = 'posts'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    image_path = db.Column(db.String(256), nullable=True)
    category = db.Column(db.String(50), default='General') # Beauty, Fashion, Skincare, Wellness, General
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    likes = db.relationship('Like', backref='post', lazy=True, cascade="all, delete-orphan")
    comments = db.relationship('Comment', backref='post', lazy=True, cascade="all, delete-orphan")
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'username': self.user.username if self.user else 'Anonymous',
            'user_avatar': self.user.profile_picture if self.user else None,
            'title': self.title,
            'content': self.content,
            'image_path': self.image_path,
            'category': self.category,
            'likes_count': len(self.likes),
            'comments_count': len(self.comments),
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Like(db.Model):
    __tablename__ = 'likes'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    post_id = db.Column(db.Integer, db.ForeignKey('posts.id', ondelete='CASCADE'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Comment(db.Model):
    __tablename__ = 'comments'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    post_id = db.Column(db.Integer, db.ForeignKey('posts.id', ondelete='CASCADE'), nullable=False)
    content = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'username': self.user.username if self.user else 'Anonymous',
            'user_avatar': self.user.profile_picture if self.user else None,
            'post_id': self.post_id,
            'content': self.content,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class SavedPost(db.Model):
    __tablename__ = 'saved_posts'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    post_id = db.Column(db.Integer, db.ForeignKey('posts.id', ondelete='CASCADE'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    post = db.relationship('Post')
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'post_id': self.post_id,
            'post_details': self.post.to_dict() if self.post else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Follow(db.Model):
    __tablename__ = 'follows'
    
    id = db.Column(db.Integer, primary_key=True)
    follower_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    followed_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Product(db.Model):
    __tablename__ = 'products'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    brand = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(50), nullable=False) # skincare, makeup, wellness
    subcategory = db.Column(db.String(50), nullable=True) # Cleanser, Moisturizer, Lipstick, Foundation
    skin_concern = db.Column(db.String(100), nullable=True)
    skin_type = db.Column(db.String(100), nullable=True)
    undertone_compatibility = db.Column(db.String(50), default='All')
    price_range = db.Column(db.String(20), default='Medium') # Student, Medium, Luxury
    price = db.Column(db.Float, default=15.0)
    description = db.Column(db.Text, nullable=True)
    rating = db.Column(db.Float, default=4.5)
    image_url = db.Column(db.String(256), nullable=True)
    purchase_url = db.Column(db.String(256), default='https://example.com/shop')
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'brand': self.brand,
            'category': self.category,
            'subcategory': self.subcategory,
            'skin_concern': self.skin_concern,
            'skin_type': self.skin_type,
            'undertone_compatibility': self.undertone_compatibility,
            'price_range': self.price_range,
            'price': self.price,
            'description': self.description,
            'rating': self.rating,
            'image_url': self.image_url,
            'purchase_url': self.purchase_url
        }

class LearningModule(db.Model):
    __tablename__ = 'learning_modules'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    type = db.Column(db.String(20), default='blog') # tutorial, blog, career
    duration_mins = db.Column(db.Integer, default=5)
    difficulty = db.Column(db.String(20), default='Beginner') # Beginner, Intermediate, Expert
    category = db.Column(db.String(50), default='Skincare') # Skincare, Makeup, Fashion, Wellness, Career Branding
    image_url = db.Column(db.String(256), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'content': self.content,
            'type': self.type,
            'duration_mins': self.duration_mins,
            'difficulty': self.difficulty,
            'category': self.category,
            'image_url': self.image_url,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class UserLearningProgress(db.Model):
    __tablename__ = 'user_learning_progress'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    module_id = db.Column(db.Integer, db.ForeignKey('learning_modules.id', ondelete='CASCADE'), nullable=False)
    completed_at = db.Column(db.DateTime, default=datetime.utcnow)
