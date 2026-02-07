# Debug Instructions - Login Issue

## The Problem
After logging in, you're stuck on the login page and not redirected to the dashboard.

## What I Fixed
1. ✅ Added `PublicRoute` component to redirect authenticated users away from login/register
2. ✅ Added better error handling in HealthContext
3. ✅ Added console logs to track authentication flow
4. ✅ Added fallback for missing Firestore documents

## How to Debug

### Step 1: Open Browser Console
1. Open your app: http://localhost:3000
2. Press **F12** to open Developer Tools
3. Go to the **Console** tab
4. Keep it open while testing

### Step 2: Try to Login
1. Enter your email and password
2. Click "Sign In"
3. Watch the console for these messages:

**Expected Console Output:**
```
🔥 Firebase Auth Listener initialized
✅ User logged in successfully: your-email@example.com
✅ User authenticated: your-email@example.com
📄 User profile loaded from Firestore
📊 User data loaded from Firestore
```

### Step 3: Check What You See

#### Scenario A: You see "User profile document not found"
**Problem**: The user was created in Firebase Auth but not in Firestore

**Solution**: 
1. Try registering a NEW account instead of logging in
2. Or manually create the Firestore documents (see below)

#### Scenario B: You see "Permission denied"
**Problem**: Firestore security rules not applied

**Solution**:
1. Go to Firebase Console
2. Apply the security rules from `FIREBASE_SECURITY_RULES.md`

#### Scenario C: You see authentication success but no redirect
**Problem**: React state not updating

**Solution**: Check if `isAuthenticated` is true in React DevTools

#### Scenario D: You see "Invalid email or password"
**Problem**: Wrong credentials or user doesn't exist

**Solution**: Try registering a new account first

---

## Quick Test: Register New Account

Instead of logging in, try registering a NEW account:

1. Go to: http://localhost:3000/register
2. Fill in the form:
   - Email: test@example.com
   - Password: test123
   - Weight: 70
   - Height: 175
   - Age: 25
   - Gender: Male
3. Click "Create Account"
4. Watch the console

**Expected behavior**: 
- Registration creates Firestore documents
- You should be automatically logged in
- You should see the dashboard

---

## Check Firebase Console

### Check Authentication
1. Go to: https://console.firebase.google.com/
2. Select: **step-tracker-850d0**
3. Click: **Authentication** → **Users**
4. Do you see your user listed?

### Check Firestore
1. In Firebase Console
2. Click: **Firestore Database**
3. Look for these collections:
   - `users` → Should have a document with your user ID
   - `userData` → Should have a document with your user ID

**If these don't exist**: That's the problem! The registration didn't create them.

---

## Manual Fix: Create Firestore Documents

If you have a user in Authentication but no Firestore documents:

### Option 1: Register Again
1. Logout (if logged in)
2. Register with a NEW email
3. This should create the documents properly

### Option 2: Use Google Sign-In
1. Go to login page
2. Click "Sign in with Google"
3. This creates documents automatically

---

## Check React State

### Using React DevTools
1. Install React DevTools extension (if not installed)
2. Open DevTools → **Components** tab
3. Find `HealthProvider` component
4. Check the state:
   - `user.isAuthenticated` should be `true`
   - `user.email` should be your email

---

## Common Issues & Solutions

### Issue 1: "Cannot read properties of undefined"
**Cause**: Firestore documents missing
**Fix**: Register a new account or use Google sign-in

### Issue 2: "Permission denied"
**Cause**: Security rules not applied
**Fix**: Apply rules from `FIREBASE_SECURITY_RULES.md`

### Issue 3: Stuck on login page
**Cause**: Auth state not updating
**Fix**: Check console logs, verify Firestore documents exist

### Issue 4: "Invalid credential"
**Cause**: Wrong email/password
**Fix**: Try registering first, then login

---

## Test Checklist

Try these in order:

- [ ] Open browser console (F12)
- [ ] Clear browser cache (Ctrl+Shift+Delete)
- [ ] Refresh the page (Ctrl+R)
- [ ] Try registering a NEW account (not logging in)
- [ ] Check console for error messages
- [ ] Check Firebase Console → Authentication
- [ ] Check Firebase Console → Firestore Database
- [ ] Verify security rules are applied
- [ ] Try Google sign-in instead

---

## What to Tell Me

After trying the above, tell me:

1. **What do you see in the console?** (copy the messages)
2. **Did you apply the Firestore security rules?** (yes/no)
3. **Are you trying to LOGIN or REGISTER?** 
4. **Do you see your user in Firebase Console → Authentication?**
5. **Do you see documents in Firebase Console → Firestore?**

This will help me identify the exact issue! 🔍
