import json
from sqlalchemy.orm import Session
from app.database import SessionLocal, engine
from app.models import User, Listing, Base
from app.auth import get_password_hash

# Create tables
Base.metadata.create_all(bind=engine)

def create_seed_data():
    db: Session = SessionLocal()
    
    try:
        # Create sample users
        users_data = [
            {
                "email": "john@example.com",
                "username": "john_doe",
                "full_name": "John Doe",
                "phone": "+1234567890",
                "password": "password123",
                "is_host": True
            },
            {
                "email": "jane@example.com", 
                "username": "jane_smith",
                "full_name": "Jane Smith",
                "phone": "+1987654321",
                "password": "password123",
                "is_host": True
            },
            {
                "email": "alice@example.com",
                "username": "alice_wonder",
                "full_name": "Alice Wonder",
                "phone": "+1122334455",
                "password": "password123",
                "is_host": False
            }
        ]
        
        users = []
        for user_data in users_data:
            # Check if user already exists
            existing_user = db.query(User).filter(User.email == user_data["email"]).first()
            if not existing_user:
                user = User(
                    email=user_data["email"],
                    username=user_data["username"],
                    full_name=user_data["full_name"],
                    phone=user_data["phone"],
                    hashed_password=get_password_hash(user_data["password"]),
                    is_host=user_data["is_host"]
                )
                db.add(user)
                users.append(user)
            else:
                users.append(existing_user)
        
        db.commit()
        
        # Create sample listings
        listings_data = [
            {
                "title": "Cozy Downtown Apartment",
                "description": "A beautiful and cozy apartment in the heart of downtown. Perfect for couples or solo travelers. Walking distance to restaurants, shops, and attractions.",
                "location": "New York, NY",
                "latitude": 40.7128,
                "longitude": -74.0060,
                "price_per_night": 120.0,
                "max_guests": 2,
                "bedrooms": 1,
                "bathrooms": 1,
                "property_type": "apartment",
                "amenities": json.dumps(["WiFi", "Kitchen", "Air conditioning", "Heating", "TV"]),
                "images": json.dumps([
                    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
                    "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800"
                ]),
                "host_id": 1
            },
            {
                "title": "Luxury Villa with Pool",
                "description": "Stunning luxury villa with private pool and garden. Perfect for families or groups looking for a premium experience with all modern amenities.",
                "location": "Los Angeles, CA",
                "latitude": 34.0522,
                "longitude": -118.2437,
                "price_per_night": 350.0,
                "max_guests": 8,
                "bedrooms": 4,
                "bathrooms": 3,
                "property_type": "villa",
                "amenities": json.dumps(["WiFi", "Pool", "Kitchen", "Air conditioning", "Parking", "Garden", "BBQ"]),
                "images": json.dumps([
                    "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800",
                    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800"
                ]),
                "host_id": 1
            },
            {
                "title": "Charming Beach House",
                "description": "Wake up to ocean views in this charming beach house. Just steps from the sand with a deck perfect for morning coffee and sunset watching.",
                "location": "Miami, FL",
                "latitude": 25.7617,
                "longitude": -80.1918,
                "price_per_night": 220.0,
                "max_guests": 6,
                "bedrooms": 3,
                "bathrooms": 2,
                "property_type": "house",
                "amenities": json.dumps(["WiFi", "Beach access", "Kitchen", "Air conditioning", "Deck", "Parking"]),
                "images": json.dumps([
                    "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800",
                    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800"
                ]),
                "host_id": 2
            },
            {
                "title": "Modern Studio in Tech District",
                "description": "Sleek modern studio in the heart of the tech district. Perfect for business travelers with high-speed internet and a productive workspace.",
                "location": "San Francisco, CA",
                "latitude": 37.7749,
                "longitude": -122.4194,
                "price_per_night": 95.0,
                "max_guests": 2,
                "bedrooms": 1,
                "bathrooms": 1,
                "property_type": "studio",
                "amenities": json.dumps(["WiFi", "Workspace", "Kitchen", "Air conditioning", "TV", "Coffee machine"]),
                "images": json.dumps([
                    "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800",
                    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800"
                ]),
                "host_id": 2
            },
            {
                "title": "Rustic Mountain Cabin",
                "description": "Escape to nature in this cozy mountain cabin. Perfect for hiking enthusiasts and those seeking a peaceful retreat in the wilderness.",
                "location": "Denver, CO",
                "latitude": 39.7392,
                "longitude": -104.9903,
                "price_per_night": 180.0,
                "max_guests": 4,
                "bedrooms": 2,
                "bathrooms": 1,
                "property_type": "cabin",
                "amenities": json.dumps(["WiFi", "Fireplace", "Kitchen", "Heating", "Hiking trails", "Mountain view"]),
                "images": json.dumps([
                    "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800",
                    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800"
                ]),
                "host_id": 1
            }
        ]
        
        for listing_data in listings_data:
            # Check if listing already exists
            existing_listing = db.query(Listing).filter(
                Listing.title == listing_data["title"]
            ).first()
            if not existing_listing:
                listing = Listing(**listing_data)
                db.add(listing)
        
        db.commit()
        print("Seed data created successfully!")
        
    except Exception as e:
        print(f"Error creating seed data: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_seed_data()
