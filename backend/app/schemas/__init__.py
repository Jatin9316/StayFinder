from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# User schemas
class UserBase(BaseModel):
    email: EmailStr
    username: str
    full_name: str
    phone: Optional[str] = None
    is_host: bool = False

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    profile_picture: Optional[str] = None

class User(UserBase):
    id: int
    profile_picture: Optional[str] = None
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Listing schemas
class ListingBase(BaseModel):
    title: str
    description: str
    location: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    price_per_night: float
    max_guests: int
    bedrooms: int
    bathrooms: int
    property_type: str
    amenities: Optional[str] = None
    images: Optional[str] = None

class ListingCreate(ListingBase):
    pass

class ListingUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    price_per_night: Optional[float] = None
    max_guests: Optional[int] = None
    bedrooms: Optional[int] = None
    bathrooms: Optional[int] = None
    property_type: Optional[str] = None
    amenities: Optional[str] = None
    images: Optional[str] = None
    is_available: Optional[bool] = None

class Listing(ListingBase):
    id: int
    host_id: int
    is_available: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    host: User

    class Config:
        from_attributes = True

# Booking schemas
class BookingBase(BaseModel):
    listing_id: int
    check_in: datetime
    check_out: datetime
    guest_count: int
    special_requests: Optional[str] = None

class BookingCreate(BookingBase):
    pass

class BookingUpdate(BaseModel):
    status: Optional[str] = None
    special_requests: Optional[str] = None

class Booking(BookingBase):
    id: int
    guest_id: int
    total_price: float
    status: str
    created_at: datetime
    updated_at: Optional[datetime] = None
    listing: Listing
    guest: User

    class Config:
        from_attributes = True

# Auth schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class UserLogin(BaseModel):
    username: str
    password: str
