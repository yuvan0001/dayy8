import React from 'react';
import { GoogleMap, LoadScript, Polyline, Marker } from '@react-google-maps/api';
import { GOOGLE_MAPS_API_KEY, mapConfig, activityColors } from '../../config/maps';

const StaticRouteMap = ({ route, activityType = 'walk', height = '300px' }) => {
  if (!route || route.length === 0) {
    return (
      <div 
        className="bg-gray-100 rounded-lg flex items-center justify-center"
        style={{ height }}
      >
        <p className="text-gray-500">No route data available</p>
      </div>
    );
  }

  // Calculate center of route
  const center = route.length > 0 
    ? route[Math.floor(route.length / 2)]
    : mapConfig.defaultCenter;

  const containerStyle = {
    width: '100%',
    height: height
  };

  return (
    <div className="rounded-lg overflow-hidden border-2 border-gray-200">
      <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={center}
          zoom={14}
          options={{
            ...mapConfig.options,
            disableDefaultUI: true,
            zoomControl: true
          }}
        >
          {/* Draw route */}
          <Polyline
            path={route}
            options={{
              strokeColor: activityColors[activityType],
              strokeOpacity: 0.8,
              strokeWeight: 4
            }}
          />

          {/* Start marker */}
          <Marker
            position={route[0]}
            icon={{
              path: window.google?.maps?.SymbolPath?.CIRCLE,
              scale: 6,
              fillColor: '#10b981',
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2
            }}
          />

          {/* End marker */}
          <Marker
            position={route[route.length - 1]}
            icon={{
              path: window.google?.maps?.SymbolPath?.CIRCLE,
              scale: 6,
              fillColor: '#ef4444',
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2
            }}
          />
        </GoogleMap>
      </LoadScript>
    </div>
  );
};

export default StaticRouteMap;
