// Google Maps Configuration

// IMPORTANT: Replace this with your actual Google Maps API Key
// Get your API key from: https://console.cloud.google.com/google/maps-apis
export const GOOGLE_MAPS_API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY_HERE';

// Map default settings
export const mapConfig = {
  defaultCenter: {
    lat: 40.7128, // New York City (default)
    lng: -74.0060
  },
  defaultZoom: 13,
  mapContainerStyle: {
    width: '100%',
    height: '400px'
  },
  options: {
    disableDefaultUI: false,
    zoomControl: true,
    streetViewControl: false,
    mapTypeControl: true,
    fullscreenControl: true
  }
};

// Activity colors for route display
export const activityColors = {
  walk: '#10b981', // green
  run: '#3b82f6',  // blue
  ride: '#f59e0b'  // orange
};
