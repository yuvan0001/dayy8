# Google Maps API Setup Guide

## 🗺️ What Was Added

### New Features:
1. **Route Tracking** - Track your walk/run/ride routes with GPS
2. **Real-time Distance Calculation** - Automatic distance measurement
3. **Interactive Maps** - Click to add route points manually
4. **Route Visualization** - See your routes with color-coded paths
5. **Start/End Markers** - Clear visual indicators

### New Files Created:
- `src/config/maps.js` - Maps configuration
- `src/components/Maps/RouteMap.js` - Interactive route tracking
- `src/components/Maps/StaticRouteMap.js` - Display saved routes
- Updated: `src/pages/ActivityHub.js` - Added map integration

---

## 🔑 Get Your Google Maps API Key

### Step 1: Go to Google Cloud Console
Open: **https://console.cloud.google.com/**

### Step 2: Create a New Project (or select existing)
1. Click the project dropdown at the top
2. Click "New Project"
3. Name it: **"MY STEP Tracker"**
4. Click "Create"

### Step 3: Enable Google Maps JavaScript API
1. Go to: **APIs & Services** → **Library**
2. Search for: **"Maps JavaScript API"**
3. Click on it
4. Click **"Enable"**

### Step 4: Create API Key
1. Go to: **APIs & Services** → **Credentials**
2. Click **"Create Credentials"** → **"API Key"**
3. Copy the API key (it looks like: `AIzaSyD...`)

### Step 5: Restrict Your API Key (Important for Security)
1. Click on your API key to edit it
2. Under **"API restrictions"**:
   - Select "Restrict key"
   - Check: **Maps JavaScript API**
3. Under **"Application restrictions"**:
   - Select "HTTP referrers (web sites)"
   - Add: `http://localhost:3000/*` (for development)
   - Add your production domain later
4. Click **"Save"**

---

## 🔧 Configure Your App

### Step 1: Add Your API Key
Open the file: **`src/config/maps.js`**

Replace this line:
```javascript
export const GOOGLE_MAPS_API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY_HERE';
```

With your actual API key:
```javascript
export const GOOGLE_MAPS_API_KEY = 'AIzaSyD...your-actual-key...';
```

### Step 2: Save the File
That's it! The app will now use your API key.

---

## 🧪 Test the Maps Feature

### Step 1: Open Activity Hub
1. Go to: http://localhost:3000
2. Login to your account
3. Click **"Activity Hub"** in the sidebar

### Step 2: Start Tracking
1. Select activity type (Walk/Run/Ride)
2. Click the **blue map icon** next to Distance field
3. Click **"Start Tracking"**
4. Allow location access when prompted
5. Move around (or simulate movement)
6. Click **"Stop Tracking"** when done

### Step 3: Manual Route
Alternatively:
1. Click the map icon
2. Click on the map to add route points manually
3. Distance is calculated automatically

---

## 🎨 How It Works

### Route Tracking Features:

**Real-time GPS Tracking:**
- Uses browser's Geolocation API
- Tracks your position continuously
- Updates route in real-time
- Calculates distance using Haversine formula

**Manual Route Creation:**
- Click on map to add points
- Great for planning routes
- Distance calculated automatically

**Visual Indicators:**
- 🟢 Green marker = Start point
- 🔴 Red marker = Current/End point
- Colored line = Your route path
  - Green = Walk
  - Blue = Run
  - Orange = Ride

---

## 📊 Data Storage

Routes are saved with your activities:
```javascript
{
  type: 'run',
  duration: 30,
  distance: 5.2,
  route: [
    { lat: 40.7128, lng: -74.0060 },
    { lat: 40.7138, lng: -74.0070 },
    // ... more points
  ]
}
```

---

## 💰 Pricing (Important!)

### Google Maps API Pricing:
- **Free tier**: $200 credit per month
- **Maps JavaScript API**: $7 per 1,000 loads
- **With $200 credit**: ~28,000 map loads per month FREE

### For Personal Use:
- You'll likely stay within the free tier
- Set up billing alerts in Google Cloud Console
- Monitor usage regularly

### Set Up Billing Alert:
1. Go to Google Cloud Console
2. Click **"Billing"** → **"Budgets & alerts"**
3. Create a budget alert for $10 or $50
4. You'll get email notifications

---

## 🔒 Security Best Practices

### 1. Restrict Your API Key
✅ Already covered in setup above

### 2. Use Environment Variables (Production)
For production deployment:
```javascript
// .env file
REACT_APP_GOOGLE_MAPS_API_KEY=your_api_key_here

// In maps.js
export const GOOGLE_MAPS_API_KEY = process.env.REACT_APP_GOOGLE_MAPS_API_KEY;
```

### 3. Monitor Usage
- Check Google Cloud Console regularly
- Set up billing alerts
- Review API usage reports

---

## 🚀 Advanced Features (Optional)

### Add More Map Features:

**1. Elevation Data:**
- Show elevation gain/loss
- Requires: Elevation API

**2. Places Search:**
- Find nearby parks, gyms
- Requires: Places API

**3. Directions:**
- Get turn-by-turn directions
- Requires: Directions API

**4. Street View:**
- View route in street view
- Requires: Street View API

Let me know if you want to add any of these!

---

## 🐛 Troubleshooting

### Issue 1: "This page can't load Google Maps correctly"
**Cause**: Invalid or missing API key
**Fix**: 
1. Check your API key in `src/config/maps.js`
2. Verify Maps JavaScript API is enabled
3. Check API key restrictions

### Issue 2: "Geolocation error"
**Cause**: Location permission denied
**Fix**: 
1. Allow location access in browser
2. Check browser settings
3. Use HTTPS in production (required for geolocation)

### Issue 3: Map not showing
**Cause**: API key not configured
**Fix**: 
1. Add your API key to `src/config/maps.js`
2. Restart the development server

### Issue 4: "RefererNotAllowedMapError"
**Cause**: API key restrictions too strict
**Fix**: 
1. Add `http://localhost:3000/*` to allowed referrers
2. Check API key restrictions in Google Cloud Console

---

## ✅ Checklist

Before using maps:
- [ ] Created Google Cloud project
- [ ] Enabled Maps JavaScript API
- [ ] Created API key
- [ ] Restricted API key (security)
- [ ] Added API key to `src/config/maps.js`
- [ ] Set up billing alerts
- [ ] Tested in Activity Hub
- [ ] Allowed location access in browser

---

## 📱 Mobile Considerations

### GPS Accuracy:
- Mobile devices have better GPS accuracy
- Desktop browsers use IP-based location (less accurate)
- For best results, test on mobile device

### Battery Usage:
- Continuous GPS tracking uses battery
- Stop tracking when not needed
- Consider adding battery-saving mode

---

## 🎯 Next Steps

1. **Get your Google Maps API key** (see steps above)
2. **Add it to** `src/config/maps.js`
3. **Test the feature** in Activity Hub
4. **Track your first route!** 🏃‍♂️

---

## 💡 Tips

- Test with short walks first
- Check distance accuracy
- Try both GPS tracking and manual points
- Routes are saved with your activities
- View past routes in activity history

---

Need help? Let me know if you encounter any issues! 🗺️
