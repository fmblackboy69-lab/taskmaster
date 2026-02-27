import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyAbPbRfypjQhT2BriYHJh4heSdNsHZcusE",
    authDomain: "earnmaster-1f0ec.firebaseapp.com",
    projectId: "earnmaster-1f0ec",
    storageBucket: "earnmaster-1f0ec.firebasestorage.app",
    messagingSenderId: "403391584723",
    appId: "1:403391584723:web:6de5dab06b6df9f6a3b726",
    measurementId: "G-R1JH7HLF03"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
