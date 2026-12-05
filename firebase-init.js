import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore, initializeFirestore, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyB2ydYGT-P6CepQIgsgZiBnmn0gLp8sQWc",
  authDomain: "neuromedit.firebaseapp.com",
  projectId: "neuromedit",
  storageBucket: "neuromedit.firebasestorage.app",
  messagingSenderId: "117112465445",
  appId: "1:117112465445:web:f440b328a89855b6f077cc",
  measurementId: "G-RSECJXYD9L"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
// iPhone, iPad e Safari (dez 2026): utilizadores de iPhone não conseguiam abrir a Comunidade.
// No Safari, a ligação contínua do Firestore (WebChannel) falha muitas vezes e o SDK dá
// "unavailable" / "client is offline". Nesses navegadores usa-se long polling, a forma mais
// compatível. Nos outros (Chrome, Edge, Firefox no computador e no Android) nada muda.
const ua = navigator.userAgent || "";
const ehIOS = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const ehSafari = /safari/i.test(ua) && !/chrome|chromium|crios|fxios|edg|android/i.test(ua);
let db;
try {
  db = ehIOS || ehSafari ? initializeFirestore(app, { experimentalForceLongPolling: true }) : getFirestore(app);
} catch (e) {
  db = getFirestore(app);
}

export { auth, db, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, doc, getDoc, setDoc };
