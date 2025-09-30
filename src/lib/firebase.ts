// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDrYNAnwRZN8u_fVYFC2FaNVh47W24Q-eo",
  authDomain: "studio-7725200603-c026e.firebaseapp.com",
  projectId: "studio-7725200603-c026e",
  storageBucket: "studio-7725200603-c026e.appspot.com",
  messagingSenderId: "561104971537",
  appId: "1:561104971537:web:8bbf63f308c32beb784eb0"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
