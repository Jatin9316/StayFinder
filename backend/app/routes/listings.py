from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
import json

from app.database import get_db
from app.models import User, Listing
from app.schemas import (
    Listing as ListingSchema, 
    ListingCreate, 
    ListingUpdate
)
from app.auth import get_current_active_user

router = APIRouter()

@router.get("/", response_model=List[ListingSchema])
def read_listings(
    skip: int = 0,
    limit: int = 100,
    location: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None),
    max_price: Optional[float] = Query(None),
    property_type: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    # Start with base query for available listings
    query = db.query(Listing).filter(Listing.is_available == True)
    
    # Apply filters only if they have valid values
    if location and location.strip():
        query = query.filter(Listing.location.ilike(f"%{location.strip()}%"))
    if min_price is not None and min_price > 0:
        query = query.filter(Listing.price_per_night >= min_price)
    if max_price is not None and max_price > 0:
        query = query.filter(Listing.price_per_night <= max_price)
    if property_type and property_type.strip():
        query = query.filter(Listing.property_type == property_type.strip())
    
    # Apply pagination
    listings = query.offset(skip).limit(limit).all()
    return listings

@router.get("/{listing_id}", response_model=ListingSchema)
def read_listing(listing_id: int, db: Session = Depends(get_db)):
    listing = db.query(Listing).filter(Listing.id == listing_id).first()
    if listing is None:
        raise HTTPException(status_code=404, detail="Listing not found")
    return listing

@router.post("/", response_model=ListingSchema)
def create_listing(
    listing: ListingCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    # Convert user to host if not already
    if not current_user.is_host:
        current_user.is_host = True
        db.commit()
    
    db_listing = Listing(
        **listing.dict(),
        host_id=current_user.id
    )
    db.add(db_listing)
    db.commit()
    db.refresh(db_listing)
    return db_listing

@router.put("/{listing_id}", response_model=ListingSchema)
def update_listing(
    listing_id: int,
    listing_update: ListingUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    listing = db.query(Listing).filter(Listing.id == listing_id).first()
    if listing is None:
        raise HTTPException(status_code=404, detail="Listing not found")
    
    if listing.host_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update this listing")
    
    for field, value in listing_update.dict(exclude_unset=True).items():
        setattr(listing, field, value)
    
    db.commit()
    db.refresh(listing)
    return listing

@router.delete("/{listing_id}")
def delete_listing(
    listing_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    listing = db.query(Listing).filter(Listing.id == listing_id).first()
    if listing is None:
        raise HTTPException(status_code=404, detail="Listing not found")
    
    if listing.host_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this listing")
    
    db.delete(listing)
    db.commit()
    return {"message": "Listing deleted successfully"}

@router.get("/host/my-listings", response_model=List[ListingSchema])
def read_my_listings(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    listings = db.query(Listing).filter(Listing.host_id == current_user.id).all()
    return listings
