import React, { useEffect } from 'react';

const GoogleMapsDebugger = () => {
  useEffect(() => {
    console.log('=== Google Maps Debug Info ===');
    console.log('API Key from env:', process.env.REACT_APP_GOOGLE_MAPS_API_KEY);
    console.log('API Key length:', process.env.REACT_APP_GOOGLE_MAPS_API_KEY?.length);
    console.log('Environment variables:', {
      NODE_ENV: process.env.NODE_ENV,
      REACT_APP_API_BASE_URL: process.env.REACT_APP_API_BASE_URL
    });

    // Test if Google Maps API is loading
    const testGoogleMaps = () => {
      if (window.google && window.google.maps) {
        console.log('✅ Google Maps API is loaded successfully');
        console.log('Available Google Maps services:', Object.keys(window.google.maps));
      } else {
        console.log('❌ Google Maps API is not loaded');
      }
    };

    // Test immediately and after a delay
    testGoogleMaps();
    setTimeout(testGoogleMaps, 3000);
  }, []);

  return (
    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg mb-4">
      <h3 className="font-semibold text-blue-800">Google Maps Debug Panel</h3>
      <p className="text-sm text-blue-600 mt-1">Check browser console for debug information</p>
      <div className="mt-2 text-xs text-blue-700">
        <p>API Key: {process.env.REACT_APP_GOOGLE_MAPS_API_KEY ? '✅ Present' : '❌ Missing'}</p>
        <p>Key Length: {process.env.REACT_APP_GOOGLE_MAPS_API_KEY?.length || 0} characters</p>
      </div>
    </div>
  );
};

export default GoogleMapsDebugger;
