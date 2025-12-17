import { initializeApp, FirebaseApp, FirebaseOptions } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';

// Your Firebase configuration (same as web version)
const firebaseConfig: FirebaseOptions = {
  apiKey: "AIzaSyASf5SbEmA_lrgc01ejdhdxXwiX6qSPmF0",
  authDomain: "global-shooting-league.firebaseapp.com",
  projectId: "global-shooting-league",
  storageBucket: "global-shooting-league.firebasestorage.app",
  messagingSenderId: "73570927401",
  appId: "1:73570927401:web:75e2e5d54e51f961bf2d38",
  measurementId: "G-VYWBD7KDWN"
};

// Initialize Firebase
let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let storage: FirebaseStorage;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
} catch (error) {
  console.error("Firebase initialization error:", error);
}

export { app, auth, db, storage };