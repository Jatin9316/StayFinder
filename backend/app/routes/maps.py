import os
import requests
from fastapi import APIRouter, HTTPException, Query
from typing import Dict, Any

router = APIRouter()

GOOGLE_MAPS_API_KEY = os.getenv("GOOGLE_MAPS_API_KEY")

@router.get("/geocode")
async def geocode_address(address: str = Query(..., description="Address to geocode")):
    """
    Geocode an address to get latitude and longitude coordinates
    """
    if not GOOGLE_MAPS_API_KEY:
        raise HTTPException(status_code=500, detail="Google Maps API key not configured")
    
    try:
        url = "https://maps.googleapis.com/maps/api/geocode/json"
        params = {
            "address": address,
            "key": GOOGLE_MAPS_API_KEY
        }
        
        response = requests.get(url, params=params)
        response.raise_for_status()
        
        data = response.json()
        
        if data["status"] != "OK":
            raise HTTPException(status_code=400, detail=f"Geocoding failed: {data.get('status')}")
        
        if not data.get("results"):
            raise HTTPException(status_code=404, detail="No results found for the given address")
        
        result = data["results"][0]
        location = result["geometry"]["location"]
        
        return {
            "latitude": location["lat"],
            "longitude": location["lng"],
            "formatted_address": result["formatted_address"],
            "place_id": result["place_id"]
        }
        
    except requests.RequestException as e:
        raise HTTPException(status_code=500, detail=f"Failed to geocode address: {str(e)}")

@router.get("/reverse-geocode")
async def reverse_geocode(
    lat: float = Query(..., description="Latitude"),
    lng: float = Query(..., description="Longitude")
):
    """
    Reverse geocode coordinates to get address information
    """
    if not GOOGLE_MAPS_API_KEY:
        raise HTTPException(status_code=500, detail="Google Maps API key not configured")
    
    try:
        url = "https://maps.googleapis.com/maps/api/geocode/json"
        params = {
            "latlng": f"{lat},{lng}",
            "key": GOOGLE_MAPS_API_KEY
        }
        
        response = requests.get(url, params=params)
        response.raise_for_status()
        
        data = response.json()
        
        if data["status"] != "OK":
            raise HTTPException(status_code=400, detail=f"Reverse geocoding failed: {data.get('status')}")
        
        if not data.get("results"):
            raise HTTPException(status_code=404, detail="No results found for the given coordinates")
        
        result = data["results"][0]
        
        return {
            "formatted_address": result["formatted_address"],
            "place_id": result["place_id"],
            "address_components": result["address_components"]
        }
        
    except requests.RequestException as e:
        raise HTTPException(status_code=500, detail=f"Failed to reverse geocode coordinates: {str(e)}")
