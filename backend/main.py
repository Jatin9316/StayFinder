from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
import os
from dotenv import load_dotenv

from app.routes import auth, listings, bookings, users, maps
from app.database import engine, Base

# Load environment variables
load_dotenv()

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="StayFinder API",
    description="A full-stack web app similar to Airbnb for property listings and bookings",
    version="1.0.0"
)

# CORS middleware
allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000")
if allowed_origins == "*":
    origins = ["*"]
else:
    origins = allowed_origins.split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom exception handlers
@app.exception_handler(404)
async def not_found_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=404,
        content={
            "error": "Not Found",
            "message": f"The requested endpoint '{request.url.path}' was not found",
            "status_code": 404,
            "available_endpoints": [
                "/",
                "/healthcheck", 
                "/health",
                "/docs",
                "/api/auth/*",
                "/api/users/*",
                "/api/listings/*",
                "/api/bookings/*",
                "/api/maps/*"
            ]
        }
    )

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=422,
        content={
            "error": "Validation Error",
            "message": "Request validation failed",
            "details": exc.errors(),
            "status_code": 422
        }
    )

@app.exception_handler(500)
async def internal_server_error_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal Server Error",
            "message": "An unexpected error occurred",
            "status_code": 500
        }
    )

# Static files for uploaded images
os.makedirs("static/images", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["authentication"])
app.include_router(users.router, prefix="/api/users", tags=["users"])
app.include_router(listings.router, prefix="/api/listings", tags=["listings"])
app.include_router(bookings.router, prefix="/api/bookings", tags=["bookings"])
app.include_router(maps.router, prefix="/api/maps", tags=["maps"])

@app.get("/")
async def root():
    return {"message": "Welcome to StayFinder API"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.get("/healthcheck")
async def healthcheck():
    return {
        "status": "healthy",
        "message": "StayFinder API is running",
        "version": "1.0.0"
    }

@app.get("/api")
async def api_info():
    return {
        "message": "StayFinder API",
        "version": "1.0.0",
        "endpoints": {
            "authentication": "/api/auth/",
            "users": "/api/users/", 
            "listings": "/api/listings/",
            "bookings": "/api/bookings/",
            "maps": "/api/maps/",
            "documentation": "/docs",
            "health": "/healthcheck"
        }
    }

# Removed catch-all route to prevent conflicts with API routers

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
