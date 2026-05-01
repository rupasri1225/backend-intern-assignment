/**
 * app.js — Frontend logic for Task Manager
 * Handles: Login, Register, Dashboard (task CRUD), Logout
 *
 * API_BASE: In production, set window.API_BASE via a config or use the
 * deployed backend URL directly. For local dev, relative path works fine
 * when served from the same origin as the backend.
 */

// Use the deployed backend URL in production, relative path for local dev.
// When deploying to Vercel/Netlify, replace the string below with your
// Render backend URL, e.g. 'https://your-app.onrender.com/api/v1'
const API_BASE = window.BACKEND_URL
  ? window.BACKEND_URL + '/api/v1'
  : '/api/v1';

// ── Helpers ──────────────────────────────────────────────────────────────────

function showMessage(text, type) {
  const el = document.getElementById('message');
  if (!el) return;
  el.textContent = text;
  el.className = `message message--${type}`;
  if (type === 'success') setTimeout(() => { el.textContent = ''; el.className = 'message'; }, 3000);
}

function getToken() {
  return localStorage.getItem('token');
}

function authHeaders() {
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` };
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// ── Login Page ────────────────────────────────────────────────────────────────

function initLogin() {
  const form = document.getElementById('login-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    const password = form.password.value;

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (res.ok && data.token) {
        localStorage.setItem('token', data.token);
        window.location.href = 'dashboard.html';
      } else {
        showMessage(data.message || 'Login failed.', 'error');
      }
    } catch {
      showMessage('Unable to connect to the server.', 'error');
    }
  });
}

// ── Register Page ─────────────────────────────────────────────────────────────

function initRegister() {
  const form = document.getElementById('register-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value;

    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();

      if (res.ok) {
        showMessage('Account created! Redirecting to login…', 'success');
        setTimeout(() => { window.location.href = 'login.html'; }, 1500);
      } else {
        showMessage(data.message || 'Registration failed.', 'error');
      }
    } catch {
      showMessage('Unable to connect to the server.', 'error');
    }
  });
}

// ── Dashboard Page ────────────────────────────────────────────────────────────

let editingTaskId = null;

function renderTasks(tasks) {
  const container = document.getElementById('task-list');
  if (!container) return;
  container.innerHTML = '';

  if (!tasks || tasks.length === 0) {
    container.innerHTML = '<p class="task-list--empty">No tasks yet. Create one above!</p>';
    return;
  }

  const badgeClass = { pending: 'badge--pending', 'in-progress': 'badge--in-progress', done: 'badge--done' };

  tasks.forEach((task) => {
    const card = document.createElement('article');
    card.className = 'task-card';
    card.dataset.id = task._id;

    const title = escapeHtml(task.title);
    const desc = task.description ? escapeHtml(task.description) : '';
    const status = task.status || 'pending';

    card.innerHTML = `
      <div class="task-card__header"><h3 class="task-card__title">${title}</h3></div>
      ${desc ? `<p class="task-card__description">${desc}</p>` : ''}
      <div class="task-card__footer">
        <span class="badge ${badgeClass[status] || 'badge--pending'}">${escapeHtml(status)}</span>
        <div class="task-card__actions">
          <button class="btn btn--outline btn--sm edit-btn" data-id="${task._id}">Edit</button>
          <button class="btn btn--danger btn--sm delete-btn" data-id="${task._id}">Delete</button>
        </div>
      </div>`;

    container.appendChild(card);
  });

  container.querySelectorAll('.edit-btn').forEach((btn) =>
    btn.addEventListener('click', () => handleEdit(btn.dataset.id))
  );
  container.querySelectorAll('.delete-btn').forEach((btn) =>
    btn.addEventListener('click', () => handleDelete(btn.dataset.id))
  );
}

async function loadTasks() {
  try {
    const res = await fetch(`${API_BASE}/tasks`, { headers: authHeaders() });
    if (res.status === 401) { localStorage.removeItem('token'); window.location.href = 'login.html'; return; }
    const data = await res.json();
    renderTasks(data.data || []);
  } catch {
    showMessage('Failed to load tasks.', 'error');
  }
}

function handleEdit(id) {
  const card = document.querySelector(`.task-card[data-id="${id}"]`);
  if (!card) return;

  document.getElementById('task-title').value = card.querySelector('.task-card__title')?.textContent || '';
  document.getElementById('task-description').value = card.querySelector('.task-card__description')?.textContent || '';
  const status = card.querySelector('.badge')?.textContent.trim() || 'pending';
  document.getElementById('task-status').value = status;

  editingTaskId = id;
  document.getElementById('task-submit-btn').textContent = 'Update Task';
  document.getElementById('task-cancel-btn').hidden = false;
  document.getElementById('form-heading').textContent = 'Edit Task';
  document.getElementById('task-form').scrollIntoView({ behavior: 'smooth' });
}

async function handleDelete(id) {
  if (!confirm('Delete this task?')) return;
  try {
    const res = await fetch(`${API_BASE}/tasks/${id}`, { method: 'DELETE', headers: authHeaders() });
    const data = await res.json();
    if (res.ok) { showMessage('Task deleted.', 'success'); loadTasks(); }
    else showMessage(data.message || 'Failed to delete.', 'error');
  } catch {
    showMessage('Failed to delete task.', 'error');
  }
}

function resetForm() {
  document.getElementById('task-form').reset();
  editingTaskId = null;
  document.getElementById('task-submit-btn').textContent = 'Add Task';
  document.getElementById('task-cancel-btn').hidden = true;
  document.getElementById('form-heading').textContent = 'New Task';
}

function initDashboard() {
  if (!document.getElementById('task-form')) return;

  // Guard: redirect if not logged in
  if (!getToken()) { window.location.href = 'login.html'; return; }

  loadTasks();

  document.getElementById('task-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('task-title').value.trim();
    const description = document.getElementById('task-description').value.trim();
    const status = document.getElementById('task-status').value;

    if (!title) { showMessage('Title is required.', 'error'); return; }

    const payload = { title, description, status };
    const url = editingTaskId ? `${API_BASE}/tasks/${editingTaskId}` : `${API_BASE}/tasks`;
    const method = editingTaskId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(payload) });
      const data = await res.json();
      if (res.ok) {
        showMessage(editingTaskId ? 'Task updated successfully.' : 'Task created successfully.', 'success');
        resetForm();
        loadTasks();
      } else {
        showMessage(data.message || 'Failed to save task.', 'error');
      }
    } catch {
      showMessage('Failed to save task.', 'error');
    }
  });

  document.getElementById('task-cancel-btn').addEventListener('click', resetForm);

  document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = 'login.html';
  });
}

// ── Bootstrap ─────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initLogin();
  initRegister();
  initDashboard();
});
