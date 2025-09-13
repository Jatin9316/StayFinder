import React, { useState, useCallback, useRef } from 'react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';
import { MapPin, Search } from 'lucide-react';
import toast from 'react-hot-toast';

const render = (status) => {
  switch (status) {
    case Status.LOADING:
      return <div className="h-64 flex items-center justify-center bg-gray-100 rounded-lg">Loading map...</div>;
    case Status.FAILURE:
      return (
        <div className="h-64 flex items-center justify-center bg-red-100 rounded-lg text-red-600">
          <div className="text-center">
            <p className="font-semibold">Error loading Google Maps</p>
            <p className="text-sm mt-1">Please check:</p>
            <ul className="text-xs mt-2 text-left">
              <li>• API key is valid</li>
              <li>• Maps JavaScript API is enabled</li>
              <li>• Domain is allowed in API restrictions</li>
            </ul>
          </div>
        </div>
      );
    default:
      return null;
  }
};

const Map = ({ center, zoom, onMapClick, marker }) => {
  const ref = useRef(null);
  const [map, setMap] = useState(null);
  const mapMarkerRef = useRef(null);
  const onMapClickRef = useRef(onMapClick);

  // Keep the callback ref updated
  React.useEffect(() => {
    onMapClickRef.current = onMapClick;
  }, [onMapClick]);
  // Create map once
  React.useEffect(() => {
    if (ref.current && !map) {
      const newMap = new window.google.maps.Map(ref.current, {
        center,
        zoom,
      });
      setMap(newMap);

      // Add click listener with stable reference
      newMap.addListener('click', (e) => {
        onMapClickRef.current({
          lat: e.latLng.lat(),
          lng: e.latLng.lng()
        });
      });
    }
  }, [map, center, zoom]); // Include map dependency  // Update marker when marker prop changes
  React.useEffect(() => {
    if (!map) return;

    // Remove existing marker
    if (mapMarkerRef.current) {
      mapMarkerRef.current.setMap(null);
      mapMarkerRef.current = null;
    }

    // Add new marker if marker position is provided
    if (marker) {
      const newMarker = new window.google.maps.Marker({
        position: marker,
        map: map,
        draggable: true,
      });

      // Add drag listener with stable reference
      newMarker.addListener('dragend', (e) => {
        onMapClickRef.current({
          lat: e.latLng.lat(),
          lng: e.latLng.lng()
        });
      });

      mapMarkerRef.current = newMarker;
    }
  }, [map, marker]);

  // Cleanup marker on unmount
  React.useEffect(() => {
    return () => {
      if (mapMarkerRef.current) {
        mapMarkerRef.current.setMap(null);
      }
    };
  }, []);

  return <div ref={ref} className="w-full h-64 rounded-lg" />;
};

const MapLocationPicker = ({ onLocationSelect, initialLocation = null, className = '' }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [center, setCenter] = useState(
    initialLocation || { lat: 40.7128, lng: -74.0060 } // Default to NYC
  );
  const [marker, setMarker] = useState(initialLocation);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualCoords, setManualCoords] = useState({ lat: '', lng: '' });
  const geocodeLocation = useCallback(async (location) => {
    if (!window.google) return '';
    
    const geocoder = new window.google.maps.Geocoder();
    try {
      const response = await new Promise((resolve, reject) => {
        geocoder.geocode({ location }, (results, status) => {
          if (status === 'OK') {
            resolve(results);
          } else {
            reject({ status, message: `Reverse geocoding failed: ${status}` });
          }
        });
      });
      
      if (response && response[0]) {
        setSelectedAddress(response[0].formatted_address);
        return response[0].formatted_address;
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      // For reverse geocoding, we'll fail silently and just not show an address
      // since the coordinates are still valid
    }
    return '';
  }, []);  const searchLocation = useCallback(async () => {
    // Temporarily disable geocoding to avoid billing issues
    toast.error('Search feature is temporarily disabled. Please use the manual coordinates option or click on the map to select a location.');
    return;
    
    /* Original geocoding code - uncomment when you have proper API setup
    if (!searchQuery.trim() || !window.google) return;

    const geocoder = new window.google.maps.Geocoder();
    try {
      const response = await new Promise((resolve, reject) => {
        geocoder.geocode({ address: searchQuery }, (results, status) => {
          if (status === 'OK') {
            resolve(results);
          } else {
            reject({ status, message: `Geocoding failed: ${status}` });
          }
        });
      });

      if (response && response[0]) {
        const location = response[0].geometry.location;
        const coords = {
          lat: location.lat(),
          lng: location.lng()
        };
        
        setCenter(coords);
        setMarker(coords);
        setSelectedAddress(response[0].formatted_address);
        
        if (onLocationSelect) {
          onLocationSelect({
            ...coords,
            address: response[0].formatted_address
          });
        }
      }
    } catch (error) {
      console.error('Search error:', error);
        // Show user-friendly error message
      if (error.status === 'REQUEST_DENIED') {
        toast.error('Geocoding service is not available. Please check if the Geocoding API is enabled in your Google Cloud Console.');
      } else if (error.status === 'ZERO_RESULTS') {
        toast.error('No results found for this location. Please try a different search term.');
      } else if (error.status === 'OVER_QUERY_LIMIT') {
        toast.error('Too many requests. Please try again later.');
      } else {
        toast.error('Unable to search for location. Please try again.');
      }
    }
    */
  }, []);

  const handleMapClick = useCallback(async (location) => {
    setMarker(location);
    const address = await geocodeLocation(location);
    
    if (onLocationSelect) {
      onLocationSelect({
        ...location,
        address
      });
    }
  }, [onLocationSelect, geocodeLocation]);  // Manual coordinate input handler
  const handleManualCoords = () => {
    const lat = parseFloat(manualCoords.lat);
    const lng = parseFloat(manualCoords.lng);
      if (isNaN(lat) || isNaN(lng)) {
      toast.error('Please enter valid latitude and longitude numbers.');
      return;
    }
    
    if (lat < -90 || lat > 90) {
      toast.error('Latitude must be between -90 and 90.');
      return;
    }
    
    if (lng < -180 || lng > 180) {
      toast.error('Longitude must be between -180 and 180.');
      return;
    }
    
    const coords = { lat, lng };
    setCenter(coords);
    setMarker(coords);
    
    if (onLocationSelect) {
      onLocationSelect({
        ...coords,
        address: `${lat}, ${lng}` // Use coordinates as address if geocoding fails
      });
    }
    
    // Try to get address (optional)
    geocodeLocation(coords);
  };

  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      searchLocation();
    }
  };

  // Get user's current location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const coords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCenter(coords);
          setMarker(coords);
          const address = await geocodeLocation(coords);
          
          if (onLocationSelect) {
            onLocationSelect({
              ...coords,
              address
            });
          }
        },
        (error) => {
          console.error('Geolocation error:', error);
        }
      );
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Search Input */}
      <div className="flex space-x-2">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Search for a location..."
            className="input-field pr-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleSearchKeyPress}
          />
          <button
            type="button"
            onClick={searchLocation}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>        <button
          type="button"
          onClick={getCurrentLocation}
          className="btn-outline flex items-center"
          title="Use current location"
        >
          <MapPin className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setShowManualInput(!showManualInput)}
          className="btn-outline text-xs"
          title="Enter coordinates manually"
        >          Coords
        </button>
      </div>

      {/* Manual Coordinate Input */}
      {showManualInput && (
        <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 mb-3">Enter Coordinates Manually</h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Latitude</label>
              <input
                type="number"
                step="any"
                placeholder="40.7128"
                className="input-field text-sm"
                value={manualCoords.lat}
                onChange={(e) => setManualCoords(prev => ({ ...prev, lat: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Longitude</label>
              <input
                type="number"
                step="any"
                placeholder="-74.0060"
                className="input-field text-sm"
                value={manualCoords.lng}
                onChange={(e) => setManualCoords(prev => ({ ...prev, lng: e.target.value }))}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={handleManualCoords}
            className="btn-primary text-sm mt-3 w-full"
          >
            Set Location
          </button>
        </div>
      )}

      {/* Selected Address Display */}
      {selectedAddress && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-800">
            <MapPin className="h-4 w-4 inline mr-1" />
            Selected: {selectedAddress}
          </p>
        </div>
      )}      {/* Map */}
      <Wrapper 
        apiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY || 'demo-key'} 
        render={render}
        libraries={['places']}
      >
        <Map
          center={center}
          zoom={13}
          onMapClick={handleMapClick}
          marker={marker}
        />
      </Wrapper>      <p className="text-xs text-gray-500">
        Click on the map or search to select a location. You can also drag the marker to fine-tune the position, 
        or use the "Coords" button to enter latitude/longitude manually if search is unavailable.
      </p>
    </div>
  );
};

export default MapLocationPicker;
