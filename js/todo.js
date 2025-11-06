import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-app.js';
import {
  getFirestore, collection, addDoc, onSnapshot, doc, updateDoc, deleteDoc,
  query, orderBy, getDocs, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyBPHauBwkQDoC3-ucBwy3-7hiWCi04S8FQ",
  authDomain: "todoquiz-96739.firebaseapp.com",
  projectId: "todoquiz-96739",
  storageBucket: "todoquiz-96739.firebasestorage.app",
  messagingSenderId: "21861090865",
  appId: "1:21861090865:web:89d1b983f8727d96253710",
  measurementId: "G-DQMDS15PR2"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const form = document.getElementById('addTaskForm');
const input = document.getElementById('taskInput');
const list = document.getElementById('taskList');
const clearAllBtn = document.getElementById('clearAll');

let editId = null;

function escapeHtml(unsafe){ return unsafe.replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m])); }

const tasksColl = collection(db, 'tasks');
const q = query(tasksColl, orderBy('createdAt', 'desc'));

onSnapshot(q, snapshot => {
  list.innerHTML = '';
  if (snapshot.empty) {
    list.innerHTML = '<div class="text-muted">No tasks yet</div>';
    return;
  }
  snapshot.forEach(docSnap => {
    const t = docSnap.data();
    const id = docSnap.id;
    const item = document.createElement('div');
    item.className = 'task-item';
    item.innerHTML = `
      <div class="d-flex align-items-center gap-3">
        <div class="form-check">
          <input class="form-check-input task-complete" type="checkbox" data-id="${id}" ${t.done? 'checked': ''} />
        </div>
        <div class="task-text ${t.done? 'text-decoration-line-through text-muted':''}">${escapeHtml(t.text)}</div>
      </div>
      <div class="d-flex align-items-center">
        <button class="btn btn-sm btn-outline-primary edit-btn me-2" data-id="${id}" title="Edit"><i class="bi bi-pencil"></i></button>
        <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${id}" title="Delete"><i class="bi bi-trash"></i></button>
      </div>
    `;
    list.appendChild(item);
  });
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const v = input.value.trim();
  if (!v) return;
  if (editId) {
    const d = doc(db, 'tasks', editId);
    await updateDoc(d, { text: v });
    editId = null;
    form.querySelector('button[type=submit]').textContent = 'Add Task';
  } else {
    await addDoc(tasksColl, { text: v, done: false, createdAt: serverTimestamp() });
  }
  input.value = '';
});

list.addEventListener('click', async (e) => {
  const del = e.target.closest('.delete-btn');
  const edt = e.target.closest('.edit-btn');
  const chk = e.target.closest('.task-complete');

  if (del) {
    const id = del.dataset.id;
    if (!confirm('Delete this task?')) return;
    await deleteDoc(doc(db, 'tasks', id));
    return;
  }
  if (edt) {
    const id = edt.dataset.id;
    const snap = await (await getDocs(query(collection(db, 'tasks')))).docs.find(d => d.id === id);
    if (snap) {
      const data = (await doc(db, 'tasks', id).get)?.data?.() || null;
    }
    // fetch current text via a fresh read:
    const docRef = doc(db, 'tasks', id);
    const docSnap = await docRef.get?.() ?? null;
    // But to keep compatibility with Firestore v9 modular and browsers where doc.get() isn't available,
    // just prompt user via snapshot above. Simpler: getDocs and find:
    const all = await getDocs(query(collection(db, 'tasks')));
    const found = all.docs.find(d => d.id === id);
    if (found) {
      input.value = found.data().text;
      editId = id;
      form.querySelector('button[type=submit]').textContent = 'Save Edit';
      input.focus();
    }
    return;
  }
  if (chk) {
    const id = chk.dataset.id;
    await updateDoc(doc(db, 'tasks', id), { done: chk.checked });
  }
});

clearAllBtn.addEventListener('click', async () => {
  if (!confirm('Delete ALL tasks?')) return;
  const snapshot = await getDocs(tasksColl);
  const deletes = snapshot.docs.map(d => deleteDoc(doc(db, 'tasks', d.id)));
  await Promise.all(deletes);
});
