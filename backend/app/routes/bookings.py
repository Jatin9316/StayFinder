from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.database import get_db
from app.models import User, Listing, Booking
from app.schemas import (
    Booking as BookingSchema, 
    BookingCreate, 
    BookingUpdate
)
from app.auth import get_current_active_user

router = APIRouter()

def calculate_total_price(listing: Listing, check_in: datetime, check_out: datetime) -> float:
    days = (check_out - check_in).days
    return days * listing.price_per_night

@router.get("/", response_model=List[BookingSchema])
def read_my_bookings(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    bookings = db.query(Booking).filter(Booking.guest_id == current_user.id).all()
    return bookings

@router.get("/{booking_id}", response_model=BookingSchema)
def read_booking(
    booking_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if booking is None:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    # Check if user is the guest or the host of the listing
    if booking.guest_id != current_user.id and booking.listing.host_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to view this booking")
    
    return booking

@router.post("/", response_model=BookingSchema)
def create_booking(
    booking: BookingCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    # Get the listing
    listing = db.query(Listing).filter(Listing.id == booking.listing_id).first()
    if listing is None:
        raise HTTPException(status_code=404, detail="Listing not found")
    
    if not listing.is_available:
        raise HTTPException(status_code=400, detail="Listing is not available")
    
    if listing.host_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot book your own listing")
    
    if booking.guest_count > listing.max_guests:
        raise HTTPException(status_code=400, detail="Too many guests for this listing")
    
    if booking.check_out <= booking.check_in:
        raise HTTPException(status_code=400, detail="Check-out must be after check-in")
    
    # Check for conflicting bookings
    conflicting_booking = db.query(Booking).filter(
        Booking.listing_id == booking.listing_id,
        Booking.status.in_(["pending", "confirmed"]),
        Booking.check_in < booking.check_out,
        Booking.check_out > booking.check_in
    ).first()
    
    if conflicting_booking:
        raise HTTPException(status_code=400, detail="Listing is already booked for those dates")
      # Calculate total price
    total_price = calculate_total_price(listing, booking.check_in, booking.check_out)
    
    db_booking = Booking(
        listing_id=booking.listing_id,
        guest_id=current_user.id,
        check_in=booking.check_in,
        check_out=booking.check_out,
        guest_count=booking.guest_count,
        special_requests=booking.special_requests,
        total_price=total_price,
        status="confirmed"  # Auto-confirm since payment is not integrated
    )
    
    db.add(db_booking)
    db.commit()
    db.refresh(db_booking)
    return db_booking

@router.put("/{booking_id}", response_model=BookingSchema)
def update_booking(
    booking_id: int,
    booking_update: BookingUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if booking is None:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    # Only guest can update special requests, only host can update status
    if booking_update.status and booking.listing.host_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only host can update booking status")
    
    if booking_update.special_requests and booking.guest_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only guest can update special requests")
    
    for field, value in booking_update.dict(exclude_unset=True).items():
        setattr(booking, field, value)
    
    db.commit()
    db.refresh(booking)
    return booking

@router.get("/host/my-bookings", response_model=List[BookingSchema])
def read_host_bookings(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    if not current_user.is_host:
        raise HTTPException(status_code=403, detail="User is not a host")
    
    bookings = db.query(Booking).join(Listing).filter(Listing.host_id == current_user.id).all()
    return bookings
