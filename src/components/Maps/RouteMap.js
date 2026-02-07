import React, { useState, useCallback, useRef } from 'react';
import { GoogleMap, LoadScript, Polyline, Marker } from '@react-google-maps/api';
import { GOOGLE_MAPS_API_KEY, mapConfig, activityColors } from '../../config/maps';
import { MapPin, Navigation, Trash2 } from 'lucide-react';

const RouteMap = ({ activityType = 'walk', onRouteComplete, initialRoute = [] }) => {
  const [route, setRoute] = useState(initialRoute);
  const [isTracking, setIsTracking] = useState(false);
  const [distance, setDistance] = useState(0);
  const mapRef = useRef(null);

  // Calculate distance between two points (Haversine formula)
  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Calculate total route distance
  const calculateTotalDistance = (routePoints) => {
    let total = 0;
    for (let i = 1; i < routePoints.length; i++) {
      total += calculateDistance(
        routePoints[i - 1].lat,
        routePoints[i - 1].lng,
        routePoints[i].lat,
        routePoints[i].lng
      );
    }
    return total;
  };

  // Start tracking route
  const startTracking = () => {
    setIsTracking(true);
    setRoute([]);
    setDistance(0);

    // Get user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newPoint = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setRoute([newPoint]);
          
          // Center map on user location
          if (mapRef.current) {
            mapRef.current.panTo(newPoint);
          }
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Please enable location services to track your route.');
        }
      );

      // Watch position for continuous tracking
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const newPoint = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          
          setRoute((prevRoute) => {
            const updatedRoute = [...prevRoute, newPoint];
            setDistance(calculateTotalDistance(updatedRoute));
            return updatedRoute;
          });
        },
        (error) => {
          console.error('Error tracking location:', error);
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0
        }
      );

      // Store watchId to stop tracking later
      window.geoWatchId = watchId;
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  };

  // Stop tracking route
  const stopTracking = () => {
    setIsTracking(false);
    
    // Stop watching position
    if (window.geoWatchId) {
      navigator.geolocation.clearWatch(window.geoWatchId);
      window.geoWatchId = null;
    }

    // Return route data to parent component
    if (onRouteComplete && route.length > 0) {
      onRouteComplete({
        route: route,
        distance: distance,
        activityType: activityType
      });
    }
  };

  // Clear route
  const clearRoute = () => {
    setRoute([]);
    setDistance(0);
    setIsTracking(false);
    
    if (window.geoWatchId) {
      navigator.geolocation.clearWatch(window.geoWatchId);
      window.geoWatchId = null;
    }
  };

  // Handle map click to add manual points
  const handleMapClick = useCallback((event) => {
    if (!isTracking) {
      const newPoint = {
        lat: event.latLng.lat(),
        lng: event.latLng.lng()
      };
      
      setRoute((prevRoute) => {
        const updatedRoute = [...prevRoute, newPoint];
        setDistance(calculateTotalDistance(updatedRoute));
        return updatedRoute;
      });
    }
  }, [isTracking]);

  const onLoad = useCallback((map) => {
    mapRef.current = map;
  }, []);

  return (
    <div className="space-y-4">
      {/* Map Container */}
      <div className="relative rounded-lg overflow-hidden border-2 border-gray-200">
        <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
          <GoogleMap
            mapContainerStyle={mapConfig.mapContainerStyle}
            center={route.length > 0 ? route[route.length - 1] : mapConfig.defaultCenter}
            zoom={mapConfig.defaultZoom}
            options={mapConfig.options}
            onClick={handleMapClick}
            onLoad={onLoad}
          >
            {/* Draw route polyline */}
            {route.length > 1 && (
              <Polyline
                path={route}
                options={{
                  strokeColor: activityColors[activityType],
                  strokeOpacity: 0.8,
                  strokeWeight: 4
                }}
              />
            )}

            {/* Start marker */}
            {route.length > 0 && (
              <Marker
                position={route[0]}
                icon={{
                  path: window.google?.maps?.SymbolPath?.CIRCLE,
                  scale: 8,
                  fillColor: '#10b981',
                  fillOpacity: 1,
                  strokeColor: '#ffffff',
                  strokeWeight: 2
                }}
                title="Start"
              />
            )}

            {/* End marker */}
            {route.length > 1 && (
              <Marker
                position={route[route.length - 1]}
                icon={{
                  path: window.google?.maps?.SymbolPath?.CIRCLE,
                  scale: 8,
                  fillColor: '#ef4444',
                  fillOpacity: 1,
                  strokeColor: '#ffffff',
                  strokeWeight: 2
                }}
                title="Current Position"
              />
            )}
          </GoogleMap>
        </LoadScript>

        {/* Distance overlay */}
        {distance > 0 && (
          <div className="absolute top-4 right-4 bg-white px-4 py-2 rounded-lg shadow-lg">
            <div className="text-sm text-gray-600">Distance</div>
            <div className="text-2xl font-bold text-primary-600">
              {distance.toFixed(2)} km
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        {!isTracking ? (
          <button
            onClick={startTracking}
            className="btn-primary flex items-center flex-1"
          >
            <Navigation className="w-5 h-5 mr-2" />
            Start Tracking
          </button>
        ) : (
          <button
            onClick={stopTracking}
            className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors flex items-center flex-1"
          >
            <MapPin className="w-5 h-5 mr-2" />
            Stop Tracking
          </button>
        )}

        {route.length > 0 && (
          <button
            onClick={clearRoute}
            className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors flex items-center"
          >
            <Trash2 className="w-5 h-5 mr-2" />
            Clear
          </button>
        )}
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-medium text-blue-800 mb-2">How to use:</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Click "Start Tracking" to track your route in real-time</li>
          <li>• Or click on the map to manually add route points</li>
          <li>• Distance is calculated automatically</li>
          <li>• Click "Stop Tracking" when finished</li>
        </ul>
      </div>
    </div>
  );
};

export default RouteMap;
