

const VALID_EMAIL = 'sidi@test.com';
const VALID_PASS  = '1234';
const LS_TASKS    = 'nt_tasks';
const LS_SESSION  = 'nt_session';

let tasks  = [];
let filter = 'all';


function $(id) { return document.getElementById(id); }

function saveTasks() {
  localStorage.setItem(LS_TASKS, JSON.stringify(tasks));
}

function loadTasks() {
  try { tasks = JSON.parse(localStorage.getItem(LS_TASKS)) || []; }
  catch { tasks = []; }
}

function today() {
  return new Date().toISOString().split('T')[0];
}

function formatDate(str) {
  if (!str) return '';
  const d = new Date(str + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

function dateClass(str) {
  if (!str) return '';
  const t = today();
  if (str < t) return 'overdue';
  const diff = (new Date(str) - new Date(t)) / 86400000;
  if (diff <= 2) return 'soon';
  return '';
}

function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function updateClock() {
  const now  = new Date();
  const time = now.toLocaleTimeString('fr-FR', {
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
  $('clock').textContent = time;
}

setInterval(updateClock, 1000);
updateClock();


function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  $(id).classList.add('active');
}


function doLogin() {
  const email = $('input-email').value.trim();
  const pass  = $('input-password').value;
  const err   = $('login-error');

  if (email === VALID_EMAIL && pass === VALID_PASS) {
    err.style.display = 'none';
    localStorage.setItem(LS_SESSION, '1');
    showApp();
  } else {
    err.style.display = 'block';
    $('input-password').value = '';
    $('input-password').focus();
  }
}

function doLogout() {
  localStorage.removeItem(LS_SESSION);
  showPage('page-login');
  $('input-email').value    = '';
  $('input-password').value = '';
}

function showApp() {
  const now   = new Date();
  const hour  = now.getHours();
  const greet = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir';

  $('welcome-msg').textContent  = greet + ', Admin ! 👋';
  $('welcome-date').textContent = now.toLocaleDateString('fr-FR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  renderTasks();
  showPage('page-app');
}


function addTask() {
  const name = $('new-task-name').value.trim();
  if (!name) { $('new-task-name').focus(); return; }

  tasks.push({
    id:   Date.now(),
    name: name,
    done: false,
    date: $('new-task-date').value
  });

  saveTasks();
  $('new-task-name').value = '';
  $('new-task-date').value = '';
  renderTasks();
  $('new-task-name').focus();
}

function toggleTask(id) {
  const t = tasks.find(t => t.id === id);
  if (t) t.done = !t.done;
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}

function setFilter(f, btn) {
  filter = f;
  document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderTasks();
}

function renderTasks() {

  const total   = tasks.length;
  const done    = tasks.filter(t => t.done).length;
  const pending = total - done;

  $('stat-total').textContent   = total;
  $('stat-done').textContent    = done;
  $('stat-pending').textContent = pending;

  
  const list = $('task-list');
  let visible = tasks;
  if (filter === 'done')    visible = tasks.filter(t => t.done);
  if (filter === 'pending') visible = tasks.filter(t => !t.done);

  
  if (!visible.length) {
    const msgs = {
      all:     ['Aucune tâche pour l\'instant',  'Commencez par en ajouter une ci-dessus !'],
      pending: ['Aucune tâche en cours',          'Toutes vos tâches sont terminées 🎉'],
      done:    ['Aucune tâche terminée',          'Marquez des tâches comme terminées pour les voir ici.']
    };
    const [title, sub] = msgs[filter];
    list.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24">
          <rect x="3" y="3" width="18" height="18" rx="3"/>
          <path d="M9 12l2 2 4-4"/>
        </svg>
        <p>${title}</p>
        <span>${sub}</span>
      </div>`;
    return;
  }

  
  list.innerHTML = visible.map(t => {
    const dc = dateClass(t.date);
    const dtHtml = t.date
      ? `<div class="task-date ${dc}">
           <svg viewBox="0 0 24 24">
             <rect x="3" y="4" width="18" height="18" rx="2"/>
             <line x1="16" y1="2" x2="16" y2="6"/>
             <line x1="8"  y1="2" x2="8"  y2="6"/>
             <line x1="3"  y1="10" x2="21" y2="10"/>
           </svg>
           ${dc === 'overdue' ? 'En retard · ' : ''}${formatDate(t.date)}
         </div>`
      : '';

    return `
      <div class="task-item ${t.done ? 'done' : ''}" id="task-${t.id}">
        <div class="task-checkbox" onclick="toggleTask(${t.id})">
          <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <div class="task-content">
          <div class="task-name">${escHtml(t.name)}</div>
          ${dtHtml}
        </div>
        <button class="task-delete" onclick="deleteTask(${t.id})" title="Supprimer">
          <svg viewBox="0 0 24 24">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
            <path d="M10 11v6M14 11v6"/>
            <path d="M9 6V4h6v2"/>
          </svg>
        </button>
      </div>`;
  }).join('');
}

document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && $('page-login').classList.contains('active')) {
    doLogin();
  }
});


loadTasks();
if (localStorage.getItem(LS_SESSION)) {
  showApp();
}
