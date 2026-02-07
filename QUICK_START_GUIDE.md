# Quick Start Guide - MY STEP Tracker with Firebase

## 🚀 Your App is Running!

**Local URL**: http://localhost:3000

---

## ⚠️ CRITICAL: Apply Security Rules First!

Before testing, you MUST apply Firestore security rules:

1. Open: https://console.firebase.google.com/
2. Select project: **step-tracker-850d0**
3. Go to: **Firestore Database** → **Rules**
4. Copy rules from: `FIREBASE_SECURITY_RULES.md`
5. Click: **Publish**

**Without these rules, your database is unprotected!**

---

## 🧪 Test the App

### 1. Register a New Account
- Go to: http://localhost:3000
- You'll be redirected to `/login`
- Click "Sign Up"
- Fill in:
  - Email
  - Password (min 6 characters)
  - Weight, Height, Age, Gender
- Click "Create Account"

### 2. Or Use Google Sign-In
- Click "Sign up with Google"
- Select your Google account
- Done!

### 3. Test Features
Once logged in, test:
- ✅ Dashboard - View your stats
- ✅ Activity Hub - Log walks, runs, rides
- ✅ Food Tracker - Log meals
- ✅ Hydration - Track water intake
- ✅ Settings - Update profile, logout

### 4. Verify Data Persistence
- Add some activities
- Refresh the page
- Data should still be there!
- Check Firebase Console → Firestore Database

---

## 📁 Important Files

| File | Purpose |
|------|---------|
| `FIREBASE_INTEGRATION_COMPLETE.md` | Full documentation |
| `FIREBASE_SECURITY_RULES.md` | Security rules to apply |
| `src/config/firebase.js` | Firebase configuration |
| `src/pages/Login.js` | Login page |
| `src/pages/Register.js` | Registration page |
| `src/contexts/HealthContext.js` | Firebase integration |

---

## 🔐 Authentication Features

### Email/Password
- ✅ Registration with profile setup
- ✅ Login with validation
- ✅ Error handling
- ✅ Loading states

### Google Sign-In
- ✅ One-click registration
- ✅ One-click login
- ✅ Automatic profile creation

### Security
- ✅ Protected routes
- ✅ User-specific data access
- ✅ Firestore security rules
- ✅ Logout functionality

---

## 💾 Data Storage

### Before (localStorage)
- Data stored locally in browser
- Lost when clearing browser data
- Not accessible from other devices

### Now (Firestore)
- Data stored in cloud
- Accessible from any device
- Persistent and secure
- Real-time sync

---

## 🐛 Troubleshooting

### "Permission denied" error
→ Apply Firestore security rules (see above)

### "Popup blocked" for Google sign-in
→ Allow popups in browser settings

### Data not saving
→ Check browser console (F12) for errors
→ Verify Firestore rules are applied

### Can't login
→ Check email/password are correct
→ Check Firebase Console → Authentication → Users

---

## 📊 Check Your Data

### Firebase Console
1. Go to: https://console.firebase.google.com/
2. Select: **step-tracker-850d0**
3. Navigate to: **Firestore Database**
4. You'll see:
   - `users/{userId}` - Your profile
   - `userData/{userId}` - Your activities, food, water

### Browser DevTools
1. Press F12
2. Go to: Console tab
3. Look for Firebase logs
4. Check for errors

---

## ✅ What's Working

- ✅ User registration (email + Google)
- ✅ User login (email + Google)
- ✅ Protected routes
- ✅ Dashboard with stats
- ✅ Activity logging
- ✅ Food tracking
- ✅ Hydration tracking
- ✅ Timer
- ✅ Exercise library
- ✅ Filter engine
- ✅ Discipline alarms
- ✅ Settings with logout
- ✅ Real-time Firestore sync
- ✅ Data persistence

---

## 🎯 Next Steps

1. **Apply security rules** (if not done)
2. **Test registration** with a new account
3. **Test login** with your account
4. **Add some data** (activities, food, water)
5. **Refresh page** to verify persistence
6. **Test logout** and login again
7. **Check Firestore** in Firebase Console

---

## 📞 Need Help?

Check these files for detailed information:
- `FIREBASE_INTEGRATION_COMPLETE.md` - Complete documentation
- `FIREBASE_SECURITY_RULES.md` - Security rules

---

## 🎉 You're All Set!

Your MY STEP Tracker is now powered by Firebase with:
- Cloud authentication
- Cloud database
- Real-time sync
- Secure data access

**Start tracking your health journey!** 💪
