// js/firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.13.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.13.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDTuxe3jzRQtMP8EPPKhmkQVB8mg9qOfj8",
  authDomain: "data-vendor-8c53c.firebaseapp.com",
  projectId: "data-vendor-8c53c",
  storageBucket: "data-vendor-8c53c.firebasestorage.app",
  messagingSenderId: "152351418999",
  appId: "1:152351418999:web:75aab5ed1ca256a89d7472"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);