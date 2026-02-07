// Firebase Configuration
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDOLRzvcB_cSRu7REKRdXBSkNWfCJ19W5I",
  authDomain: "step-tracker-850d0.firebaseapp.com",
  projectId: "step-tracker-850d0",
  storageBucket: "step-tracker-850d0.firebasestorage.app",
  messagingSenderId: "227967698097",
  appId: "1:227967698097:web:a109f81f4f987c1a044e90",
  measurementId: "G-MZRFSMKNGP"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Initialize Analytics (optional)
let analytics = null;
if (typeof window !== 'undefined') {
  analytics = getAnalytics(app);
}

export { analytics };
export default app;