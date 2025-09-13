from app.database import SessionLocal
from app.models import Listing

def check_listings():
    db = SessionLocal()
    try:
        listings = db.query(Listing).all()
        print(f'Found {len(listings)} listings')
        for listing in listings[:3]:
            print(f'- {listing.title}: lat={listing.latitude}, lng={listing.longitude}')
    finally:
        db.close()

if __name__ == "__main__":
    check_listings()
