import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// import { getFunctions } from 'firebase/functions';

const firebaseConfig = {
  apiKey: "AIzaSyBRvN0435viD2A113VWjL74K19dmEvdqWw",
  authDomain: "accout-c477d.firebaseapp.com",
  projectId: "accout-c477d",
  storageBucket: "accout-c477d.firebasestorage.app",
  messagingSenderId: "724301005070",
  appId: "1:724301005070:web:2dfc984e09f4c8529e575f",
  measurementId: "G-5XZJ6YT4YL"
};


// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
// const functions = getFunctions(app);

export { app, auth, db };
