import React, { useRef, useState } from 'react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';
import { MapPin, ExternalLink } from 'lucide-react';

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

const Map = ({ center, zoom, title, showMarker = true }) => {
  const ref = useRef(null);
  const [map, setMap] = useState(null);

  React.useEffect(() => {
    if (ref.current && !map) {
      const newMap = new window.google.maps.Map(ref.current, {
        center,
        zoom,
        mapTypeControl: true,
        streetViewControl: true,
        fullscreenControl: true,
      });
      setMap(newMap);

      // Add marker if showMarker is true
      if (showMarker) {
        new window.google.maps.Marker({
          position: center,
          map: newMap,
          title: title || 'Property Location',
        });
      }
    }
  }, [ref, map, center, zoom, title, showMarker]);

  return <div ref={ref} className="w-full h-64 rounded-lg" />;
};

const MapDisplay = ({ 
  latitude, 
  longitude, 
  title, 
  address,
  height = 'h-64',
  showDirectionsButton = true,
  className = '' 
}) => {
  if (!latitude || !longitude) {
    return (
      <div className={`${height} flex items-center justify-center bg-gray-100 rounded-lg ${className}`}>
        <div className="text-center text-gray-500">
          <MapPin className="h-8 w-8 mx-auto mb-2" />
          <p>Location not available</p>
        </div>
      </div>
    );
  }

  const center = { lat: parseFloat(latitude), lng: parseFloat(longitude) };
  
  const openInGoogleMaps = () => {
    const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
    window.open(url, '_blank');
  };

  const getDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
    window.open(url, '_blank');
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Map Container */}
      <div className="relative">        <Wrapper 
          apiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY || 'demo-key'} 
          render={render}
          libraries={['places']}
        >
          <div className={height}>
            <Map
              center={center}
              zoom={15}
              title={title}
              showMarker={true}
            />
          </div>
        </Wrapper>
      </div>

      {/* Address and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {address && (
          <div className="flex items-start text-gray-600">
            <MapPin className="h-4 w-4 mt-0.5 mr-2 flex-shrink-0" />
            <span className="text-sm">{address}</span>
          </div>
        )}
        
        {showDirectionsButton && (
          <div className="flex space-x-2">
            <button
              onClick={openInGoogleMaps}
              className="btn-outline text-xs flex items-center"
              title="View in Google Maps"
            >
              <ExternalLink className="h-3 w-3 mr-1" />
              View Map
            </button>
            <button
              onClick={getDirections}
              className="btn-primary text-xs flex items-center"
              title="Get Directions"
            >
              <MapPin className="h-3 w-3 mr-1" />
              Directions
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MapDisplay;
