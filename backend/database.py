from models import db, User, Product, Challenge, LearningModule, Post, Comment, Like
import os

def insert_mock_data():
    # 1. Create default admin if not exists
    admin = User.query.filter_by(email="admin@stylenova.ai").first()
    if not admin:
        admin = User(username="admin", email="admin@stylenova.ai", role="admin", is_verified=True)
        admin.set_password("admin123")
        db.session.add(admin)
        print("Created admin user admin@stylenova.ai / admin123")
        
    # Create a normal user for initial community posts
    demo_user = User.query.filter_by(email="bella@stylenova.ai").first()
    if not demo_user:
        demo_user = User(
            username="BellaGlows", 
            email="bella@stylenova.ai", 
            role="user", 
            is_verified=True, 
            skin_type="Combination",
            skin_concern="acne",
            style_preference="college"
        )
        demo_user.set_password("user123")
        db.session.add(demo_user)
        print("Created user bella@stylenova.ai / user123")
        
    db.session.commit()
    
    # 2. Insert Products if empty
    if Product.query.count() == 0:
        products = [
            Product(
                name="Gentle Hydrating Cleanser", brand="CeraVe", category="skincare", subcategory="Cleanser",
                skin_concern="dryness", skin_type="Dry, Sensitive", undertone_compatibility="All",
                price_range="Student", price=14.50, description="Non-foaming cleanser that restores skin barrier.",
                image_url="https://images.unsplash.com/photo-1556228720-195a672e8a03?w=150"
            ),
            Product(
                name="Niacinamide 10% + Zinc 1%", brand="The Ordinary", category="skincare", subcategory="Serum",
                skin_concern="acne, pores", skin_type="Oily, Combination", undertone_compatibility="All",
                price_range="Student", price=7.90, description="Reduces spots, congestion and balances sebum production.",
                image_url="https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=150"
            ),
            Product(
                name="Matte Longwear Foundation", brand="Fenty Beauty", category="makeup", subcategory="Foundation",
                skin_concern="coverage", skin_type="Normal, Oily", undertone_compatibility="Warm",
                price_range="Luxury", price=40.00, description="Shade-matching warm tone liquid foundation with matte finish.",
                image_url="https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=150"
            ),
            Product(
                name="Hydrating Dewy Lipstick - Pink Tint", brand="Clinique", category="makeup", subcategory="Lipstick",
                skin_concern="hydration", skin_type="All", undertone_compatibility="Cool",
                price_range="Medium", price=24.00, description="Cool tone pink lipstick giving moist finish.",
                image_url="https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=150"
            ),
            Product(
                name="Premium Hair Color - Chocolate Brown", brand="L'Oreal Professional", category="makeup", subcategory="Hair Color",
                skin_concern="shine", skin_type="All", undertone_compatibility="Neutral",
                price_range="Medium", price=18.50, description="Rich deep brown shade compatible with neural undertones.",
                image_url="https://images.unsplash.com/photo-1562322140-8baeececf3df?w=150"
            )
        ]
        for p in products:
            db.session.add(p)
        print("Mock products inserted")
        
    # 3. Insert Challenges if empty
    if Challenge.query.count() == 0:
        challenges = [
            Challenge(title="Daily Hydration Hero", description="Log 2500ml water intake today.", category="self-care", points=50, duration_days=1),
            Challenge(title="Night Skincare Warrior", description="Complete your night skincare routine before midnight.", category="beauty", points=40, duration_days=1),
            Challenge(title="Student Budget Stylist", description="Upload an outfit combination created under $50.", category="fashion", points=60, duration_days=1),
            Challenge(title="Weekly Workout Routine", description="Track 30 minutes of physical activity or walking 5 days in a row.", category="self-care", points=100, duration_days=5)
        ]
        for c in challenges:
            db.session.add(c)
        print("Mock challenges inserted")
        
    # 4. Insert Learning Modules
    if LearningModule.query.count() == 0:
        modules = [
            LearningModule(
                title="Understanding Your Skin Tone vs Undertone",
                content="Knowing your skin undertone (Cool, Warm, Neutral) helps you choose perfect foundation shades, hair dye, makeup, and even clothing colors. Warm undertones look stunning in golds, rusts, and peaches. Cool undertones pop in silvers, royal blues, and magenta. Neutral undertones are highly versatile.",
                type="blog", duration_mins=4, difficulty="Beginner", category="Skincare",
                image_url="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=300"
            ),
            LearningModule(
                title="Placement Drive Appearance Strategy",
                content="For placement interviews, first impressions are critical. 1. Dress in well-fitted, ironed neutral colors (Navy Blue, Dark Grey, White). 2. Keep accessories minimal (analog watch and matching leather belt). 3. Ensure clean nails and styled hair. Complete the Grooming Preparation checklist in the Fashion Stylist coach to finalize details.",
                type="career", duration_mins=6, difficulty="Beginner", category="Career Branding",
                image_url="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=300"
            ),
            LearningModule(
                title="7-Day Routine for Glowy Hydrated Skin",
                content="Hydrated skin looks plumper and shows fewer blemishes. Learn the proper order of product layers: Cleanser (wash), Toner (dampen), Hyaluronic Acid (bind water), Moisturizer (seal), and Sunscreen (protect). Combine this with 2.5L daily water and 7.5 hours of sleep.",
                type="tutorial", duration_mins=5, difficulty="Intermediate", category="Skincare",
                image_url="https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=300"
            )
        ]
        for m in modules:
            db.session.add(m)
        print("Mock learning modules inserted")
        
    # 5. Insert Community Posts
    if Post.query.count() == 0 and demo_user:
        post1 = Post(
            user_id=demo_user.id,
            title="My 7-Day Glow-Up Journey Results! ✨",
            content="Hey everyone! Just finished my first 7-day skincare and hydration plan on StyleNova AI. My skin health score went from 68 to 78! The daily task list was so helpful for keeping me consistent. Highly recommend logging water daily!",
            category="Beauty",
            image_path="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=350"
        )
        db.session.add(post1)
        db.session.commit()
        
        # Add comment
        comment = Comment(user_id=admin.id, post_id=post1.id, content="Congratulations on the progress, Bella! Consistency is the secret sauce. Keep glowing! 🌟")
        db.session.add(comment)
        
        # Add like
        like = Like(user_id=admin.id, post_id=post1.id)
        db.session.add(like)
        print("Mock community posts inserted")
        
    db.session.commit()
