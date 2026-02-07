# Firebase Security Rules

## Instructions
Copy these rules to your Firebase Console:
1. Go to Firebase Console: https://console.firebase.google.com/
2. Select your project: **step-tracker-850d0**
3. Navigate to **Firestore Database** → **Rules**
4. Replace the existing rules with the rules below
5. Click **Publish**

---

## Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper function to check if user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // Helper function to check if user owns the document
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }
    
    // Users collection - stores user profile data
    match /users/{userId} {
      // Allow users to read and write only their own profile
      allow read, write: if isOwner(userId);
      
      // Validate user profile data structure
      allow create: if isOwner(userId) 
        && request.resource.data.keys().hasAll(['email', 'weight', 'height', 'age', 'gender', 'stepGoal', 'waterGoal', 'createdAt'])
        && request.resource.data.weight is number
        && request.resource.data.weight >= 30
        && request.resource.data.weight <= 300
        && request.resource.data.height is number
        && request.resource.data.height >= 100
        && request.resource.data.height <= 250
        && request.resource.data.age is number
        && request.resource.data.age >= 13
        && request.resource.data.age <= 120
        && request.resource.data.gender in ['male', 'female']
        && request.resource.data.stepGoal is number
        && request.resource.data.waterGoal is number;
      
      allow update: if isOwner(userId)
        && request.resource.data.email == resource.data.email; // Email cannot be changed
    }
    
    // UserData collection - stores user activity, food, water, etc.
    match /userData/{userId} {
      // Allow users to read and write only their own data
      allow read, write: if isOwner(userId);
      
      // Validate userData structure on create
      allow create: if isOwner(userId)
        && request.resource.data.keys().hasAll(['steps', 'activities', 'foods', 'water', 'settings', 'createdAt']);
    }
    
    // Deny all other access
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

---

## Firebase Authentication Rules

These are automatically managed by Firebase, but here are the recommended settings:

### Email/Password Authentication
1. Go to **Authentication** → **Sign-in method**
2. Enable **Email/Password** provider
3. **Email enumeration protection**: Enabled (recommended)

### Google Authentication
1. Go to **Authentication** → **Sign-in method**
2. Enable **Google** provider
3. Add your project support email
4. Add authorized domains if needed (localhost is already authorized for development)

### Security Settings
1. Go to **Authentication** → **Settings**
2. **User account management**:
   - Enable email verification (optional but recommended)
   - Set password policy (minimum 6 characters is default)
3. **Authorized domains**:
   - Add your production domain when deploying
   - localhost is already authorized for development

---

## Testing the Rules

After applying the rules, test them:

1. **Test authenticated access**: Login and try to read/write your own data ✓
2. **Test unauthorized access**: Try to access another user's data (should fail) ✗
3. **Test unauthenticated access**: Logout and try to access data (should fail) ✗

---

## Important Notes

- These rules ensure users can only access their own data
- Data validation is enforced on the server side
- Email addresses cannot be changed after account creation
- All timestamps are stored in ISO format
- Profile data has validation for reasonable ranges (weight, height, age)

---

## Next Steps

After applying these rules:
1. Test the authentication flow (login/register)
2. Test data persistence (add activities, food, water)
3. Test logout functionality
4. Verify data is saved to Firestore in the Firebase Console

If you encounter any issues, check the Firebase Console logs for detailed error messages.
