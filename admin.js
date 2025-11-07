// js/admin.js
import { auth, db } from "./firebase.js";
import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  collection,
  doc,
  setDoc,
  addDoc,
  getDocs,
  onSnapshot,
  deleteDoc,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// UI elements
const adminEmailEl = document.getElementById("adminEmail");
const logoutBtn = document.getElementById("logoutBtn");

const bundleForm = document.getElementById("bundleForm");
const bundleNetwork = document.getElementById("bundleNetwork");
const bundleSize = document.getElementById("bundleSize");
const bundlePrice = document.getElementById("bundlePrice");
const bundleImage = document.getElementById("bundleImage");
const saveBundleBtn = document.getElementById("saveBundleBtn");
const clearBundleBtn = document.getElementById("clearBundleBtn");
const bundlesTable = document.getElementById("bundlesTable");
const imgPreview = document.getElementById("imgPreview");

const usersTable = document.getElementById("usersTable");
const purchasesTable = document.getElementById("purchasesTable");
const statBundles = document.getElementById("statBundles");
const statPurchases = document.getElementById("statPurchases");
const statRevenue = document.getElementById("statRevenue");

let editingBundleId = null;

// Protect admin page and ensure role = admin
onAuthStateChanged(auth, async user => {
  if (!user) {
    alert("You must log in first.");
    window.location.href = "index.html";
    return;
  }

  // check user's role in Firestore
  try {
    const uq = await getDocs(collection(db, "users"));
    // find the current user doc
    let isAdmin = false;
    uq.forEach(d => {
      if (d.id === user.uid && d.data().role === "admin") isAdmin = true;
    });
    if (!isAdmin) {
      alert("Access denied. Admins only.");
      window.location.href = "user.html";
      return;
    }
  } catch (e) {
    console.error(e);
  }

  adminEmailEl.textContent = user.email;

  // start real-time listeners
  startBundlesListener();
  startUsersListener();
  startPurchasesListener();
});

// logout
logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "index.html";
});

// image preview
bundleImage.addEventListener("input", () => {
  imgPreview.src = bundleImage.value || "";
});

// helpers
function renderBundlesList(items) {
  bundlesTable.innerHTML = "";
  if (!items.length) {
    bundlesTable.innerHTML = `<tr><td colspan="4" class="small">No bundles yet</td></tr>`;
    return;
  }
  items.forEach(doc => {
    const d = doc.data();
    const id = doc.id;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${d.network}</td>
      <td>${d.bundle} GB</td>
      <td>GHS ${Number(d.price).toFixed(2)}</td>
      <td class="actions">
        <button class="actions edit" data-id="${id}">Edit</button>
        <button class="actions del" data-id="${id}">Delete</button>
      </td>
    `;
    bundlesTable.appendChild(tr);
  });

  // bind buttons
  bundlesTable.querySelectorAll(".edit").forEach(b=>{
    b.addEventListener("click", async ()=> {
      const id = b.dataset.id;
      const docRef = doc(db, "bundles", id);
      const snap = await (await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js")).getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data();
        editingBundleId = id;
        bundleNetwork.value = data.network;
        bundleSize.value = data.bundle;
        bundlePrice.value = data.price;
        bundleImage.value = data.image || "";
        imgPreview.src = data.image || "";
        saveBundleBtn.textContent = "Update Bundle";
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  });

  bundlesTable.querySelectorAll(".del").forEach(b=>{
    b.addEventListener("click", async ()=> {
      const id = b.dataset.id;
      if (!confirm("Delete bundle?")) return;
      await deleteDoc(doc(db, "bundles", id));
    });
  });
}

function renderUsersList(items) {
  usersTable.innerHTML = "";
  if (!items.length) {
    usersTable.innerHTML = `<tr><td colspan="4" class="small">No users found</td></tr>`;
    return;
  }
  items.forEach(docSnap=>{
    const d = docSnap.data();
    const id = docSnap.id;
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${d.email||"-"}</td><td>${d.role||"user"}</td><td>${id}</td>
      <td>
        <button class="del-user" data-id="${id}">Delete</button>
      </td>`;
    usersTable.appendChild(tr);
  });

  usersTable.querySelectorAll(".del-user").forEach(btn=>{
    btn.addEventListener("click", async ()=>{
      const id = btn.dataset.id;
      if (!confirm("Delete user record from Firestore? This does not delete authentication account.")) return;
      await deleteDoc(doc(db, "users", id));
    });
  });
}

function renderPurchasesList(items) {
  purchasesTable.innerHTML = "";
  if (!items.length) {
    purchasesTable.innerHTML = `<tr><td colspan="6" class="small">No purchases</td></tr>`;
    statPurchases.innerText = "0";
    statRevenue.innerText = "0.00";
    return;
  }
  let revenue = 0;
  items.forEach(docSnap=>{
    const d = docSnap.data();
    const id = docSnap.id;
    revenue += Number(d.price || 0);
    const date = d.time?.toDate ? d.time.toDate().toLocaleString() : "-";
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${d.user||"-"}</td>
      <td>${d.network||"-"}</td>
      <td>${d.bundle||"-"}GB</td>
      <td>GHS ${Number(d.price||0).toFixed(2)}</td>
      <td>${date}</td>
      <td><button class="del-purchase" data-id="${id}">Delete</button></td>`;
    purchasesTable.appendChild(tr);
  });

  purchasesTable.querySelectorAll(".del-purchase").forEach(btn=>{
    btn.addEventListener("click", async ()=>{
      const id = btn.dataset.id;
      if (!confirm("Delete purchase record?")) return;
      await deleteDoc(doc(db, "purchases", id));
    });
  });

  statPurchases.innerText = items.length;
  statRevenue.innerText = revenue.toFixed(2);
}

// start listeners
function startBundlesListener() {
  const q = query(collection(db, "bundles"), orderBy("network"));
  onSnapshot(q, snap => {
    const items = [];
    snap.forEach(d=>items.push(d));
    statBundles.innerText = items.length;
    renderBundlesList(items);
  });
}

function startUsersListener() {
  const q = query(collection(db, "users"));
  onSnapshot(q, snap => {
    const items = [];
    snap.forEach(d=>items.push(d));
    renderUsersList(items);
  });
}

function startPurchasesListener() {
  const q = query(collection(db, "purchases"), orderBy("time","desc"));
  onSnapshot(q, snap => {
    const items = [];
    snap.forEach(d=>items.push(d));
    renderPurchasesList(items);
  });
}

// Add / Update bundle
saveBundleBtn.addEventListener("click", async () => {
  const network = bundleNetwork.value.trim();
  const size = Number(bundleSize.value);
  const price = Number(bundlePrice.value);
  const image = bundleImage.value.trim() || "";

  if (!network || !size || !price) { alert("Fill network, bundle size and price"); return; }

  if (editingBundleId) {
    // update
    await setDoc(doc(db, "bundles", editingBundleId), {
      network, bundle: size, price, image
    }, { merge: true });
    editingBundleId = null;
    saveBundleBtn.textContent = "Add / Save Bundle";
  } else {
    // create new doc with auto id
    await addDoc(collection(db, "bundles"), { network, bundle: size, price, image });
  }
  bundleForm.reset();
  imgPreview.src = "";
});

// clear
clearBundleBtn.addEventListener("click", ()=> {
  editingBundleId = null;
  bundleForm.reset();
  imgPreview.src = "";
});