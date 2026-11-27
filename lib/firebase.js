import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA36fCzzRmOb5Wb1XfJtKjHVRFk0r68H3Q",
  authDomain: "jahirsmart-dc7a5.firebaseapp.com",
  projectId: "jahirsmart-dc7a5",
  storageBucket: "jahirsmart-dc7a5.firebasestorage.app",
  messagingSenderId: "797187967648",
  appId: "1:797187967648:web:030b030fb5a5ea8febd7c5",
  measurementId: "G-FDGSWWFT30"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);