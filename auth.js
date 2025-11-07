import { auth } from "./firebase.js";
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword 
} from "https://www.gstatic.com/firebasejs/10.13.1/firebase-auth.js";

const loginBtn = document.getElementById("loginBtn");
const signupBtn = document.getElementById("signupBtn");
const msg = document.getElementById("message");

if (loginBtn) {
  loginBtn.addEventListener("click", async () => {
    const email = document.getElementById("email").value;
    const pass = document.getElementById("password").value;
    try {
      await signInWithEmailAndPassword(auth, email, pass);
      msg.style.color = "green";
      msg.textContent = "Login successful!";
      if (email === "admin@datavendor.com") {
        window.location.href = "admin.html";
      } else {
        window.location.href = "user.html";
      }
    } catch (e) {
      msg.textContent = e.message;
    }
  });
}

if (signupBtn) {
  signupBtn.addEventListener("click", async () => {
    const email = document.getElementById("signupEmail").value;
    const pass = document.getElementById("signupPassword").value;
    try {
      await createUserWithEmailAndPassword(auth, email, pass);
      msg.style.color = "green";
      msg.textContent = "Account created! Redirecting...";
      setTimeout(() => (window.location.href = "user.html"), 1200);
    } catch (e) {
      msg.textContent = e.message;
    }
  });
}