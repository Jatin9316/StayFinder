import React from 'react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';

const render = (status) => {
  switch (status) {
    case Status.LOADING:
      return <div className="p-4 bg-blue-100 rounded">Loading Google Maps...</div>;
    case Status.FAILURE:
      return (
        <div className="p-4 bg-red-100 rounded text-red-700">
          <h3 className="font-bold">❌ Google Maps Failed to Load</h3>
          <p className="text-sm mt-1">Check console for detailed error messages</p>
        </div>
      );
    case Status.SUCCESS:
      return (
        <div className="p-4 bg-green-100 rounded text-green-700">
          <h3 className="font-bold">✅ Google Maps Loaded Successfully!</h3>
        </div>
      );
    default:
      return null;
  }
};

const SimpleMap = () => {
  const mapRef = React.useRef(null);

  React.useEffect(() => {
    if (mapRef.current && window.google) {
      new window.google.maps.Map(mapRef.current, {
        center: { lat: 40.7128, lng: -74.0060 },
        zoom: 10,
      });
    }
  }, []);

  return <div ref={mapRef} style={{ height: '300px', width: '100%' }} />;
};

const GoogleMapsTest = () => {
  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-4">Google Maps API Test</h2>
      
      <div className="mb-4">
        <h3 className="font-semibold mb-2">API Configuration:</h3>
        <div className="bg-gray-100 p-3 rounded text-sm">
          <p><strong>API Key:</strong> {process.env.REACT_APP_GOOGLE_MAPS_API_KEY ? '✅ Present' : '❌ Missing'}</p>
          <p><strong>Key Length:</strong> {process.env.REACT_APP_GOOGLE_MAPS_API_KEY?.length || 0} characters</p>
        </div>
      </div>

      <div className="border rounded-lg overflow-hidden">
        <Wrapper
          apiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY}
          render={render}
          libraries={['places']}
        >
          <SimpleMap />
        </Wrapper>
      </div>

      <div className="mt-4 text-sm text-gray-600">
        <p><strong>Instructions:</strong></p>
        <ol className="list-decimal list-inside mt-1 space-y-1">
          <li>If you see a red error box, check the browser console</li>
          <li>If billing error: Enable billing in Google Cloud Console</li>
          <li>If restriction error: Temporarily remove API key restrictions</li>
          <li>Green box = Success! Maps are working correctly</li>
        </ol>
      </div>
    </div>
  );
};

export default GoogleMapsTest;
