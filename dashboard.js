// js/dashboard.js
import { auth, db } from "./firebase.js";
import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  collection,
  query,
  where,
  getDocs,
  onSnapshot,
  orderBy,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// UI selectors on user.html (your user.html uses userEmail, emailDisplay, createdAt, orderTable, logoutBtn)
const userEmailEl = document.getElementById("userEmail");
const emailDisplay = document.getElementById("emailDisplay");
const createdAt = document.getElementById("createdAt");
const logoutBtn = document.getElementById("logoutBtn");
const orderTable = document.getElementById("orderTable");

// protect page and load data
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "index.html";
    return;
  }
  userEmailEl.textContent = user.email;
  emailDisplay.textContent = user.email;

  // load createdAt if present in users collection
  try {
    const usersSnap = await getDocs(query(collection(db, "users"), where("email", "==", user.email)));
    if (!usersSnap.empty) {
      const d = usersSnap.docs[0].data();
      createdAt.textContent = d.createdAt ? new Date(d.createdAt).toLocaleString() : "-";
    } else {
      createdAt.textContent = "-";
    }
  } catch (e) {
    console.error(e);
    createdAt.textContent = "-";
  }

  // load user purchases in real-time
  const pq = query(collection(db, "purchases"), where("user", "==", user.email), orderBy("time","desc"));
  onSnapshot(pq, snap => {
    orderTable.innerHTML = "";
    if (snap.empty) {
      orderTable.innerHTML = `<tr><td colspan="4">No orders found.</td></tr>`;
      return;
    }
    snap.forEach(docSnap => {
      const d = docSnap.data();
      const date = d.time?.toDate ? d.time.toDate().toLocaleString() : "-";
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${date}</td><td>${d.network} ${d.bundle}GB</td><td>GHS ${Number(d.price).toFixed(2)}</td><td>${d.status||"Completed"}</td>`;
      orderTable.appendChild(tr);
    });
  });
});

// logout
logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "index.html";
});