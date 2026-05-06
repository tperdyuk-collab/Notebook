const STORAGE_KEY = 'modern-notebook-state-v1';

const starterState = {
  activeNotebookId: 'work',
  selectedNoteId: 'n-1',
  filter: 'all',
  query: '',
  notebooks: [
    {
      id: 'work',
      title: 'Geschäft',
      emoji: '💼',
      color: '#7c3aed',
      description: 'Meetings, Aufgaben und Projektideen.'
    },
    {
      id: 'private',
      title: 'Privat',
      emoji: '🏡',
      color: '#06b6d4',
      description: 'Alltag, Familie und schnelle Gedanken.'
    },
    {
      id: 'ideas',
      title: 'Ideen',
      emoji: '✨',
      color: '#22c55e',
      description: 'App-Ideen, Wunschlisten und Inspiration.'
    }
  ],
  notes: [
    {
      id: 'n-1',
      notebookId: 'work',
      title: 'Montagsplanung',
      body: '• Wochenziele festlegen\n• Offene Entscheidungen klären\n• Kurze Follow-ups direkt erfassen',
      tags: ['planung', 'meeting'],
      favorite: true,
      updatedAt: '2026-05-06T09:30:00.000Z'
    },
    {
      id: 'n-2',
      notebookId: 'private',
      title: 'Einkauf & Erledigungen',
      body: 'Schnelle Liste für unterwegs. Wichtig: App soll am iPhone genauso übersichtlich sein wie am PC.',
      tags: ['liste'],
      favorite: false,
      updatedAt: '2026-05-05T18:45:00.000Z'
    },
    {
      id: 'n-3',
      notebookId: 'ideas',
      title: 'Notebook App Ziele',
      body: 'Darkmode, sehr schneller Notizbuchwechsel, alles auf einen Blick und kein überladenes Menü.',
      tags: ['app', 'design'],
      favorite: true,
      updatedAt: '2026-05-04T14:15:00.000Z'
    }
  ]
};

const loadState = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : starterState;
  } catch {
    return starterState;
  }
};

let state = loadState();

const persist = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
const uid = (prefix) => `${prefix}-${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`;
const byUpdated = (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt);
const activeNotebook = () => state.notebooks.find((book) => book.id === state.activeNotebookId) ?? state.notebooks[0];
const selectedNote = () => state.notes.find((note) => note.id === state.selectedNoteId);
const notebookNotes = (notebookId = state.activeNotebookId) => state.notes.filter((note) => note.notebookId === notebookId).sort(byUpdated);
const formatDate = (iso) => new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));

const escapeHtml = (value = '') => value
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;');

const matchesQuery = (note) => {
  const query = state.query.trim().toLowerCase();
  if (!query) return true;
  return [note.title, note.body, ...note.tags].join(' ').toLowerCase().includes(query);
};

const visibleNotes = () => notebookNotes()
  .filter((note) => state.filter === 'favorites' ? note.favorite : true)
  .filter(matchesQuery);

const render = () => {
  const book = activeNotebook();
  if (!state.selectedNoteId || !selectedNote() || selectedNote()?.notebookId !== book.id) {
    state.selectedNoteId = visibleNotes()[0]?.id ?? notebookNotes()[0]?.id ?? null;
  }
  const note = selectedNote();
  const allTags = [...new Set(state.notes.flatMap((item) => item.tags))].slice(0, 8);
  const totalFavorites = state.notes.filter((item) => item.favorite).length;

  document.querySelector('#app').innerHTML = `
    <main class="shell">
      <aside class="sidebar" aria-label="Notizbücher">
        <div class="brand">
          <div class="brand-mark">N</div>
          <div>
            <p>Eigene App</p>
            <h1>Notebook</h1>
          </div>
        </div>

        <button class="primary-action" data-action="new-note">+ Neue Notiz</button>

        <section class="panel compact">
          <div class="section-title">
            <span>Notizbücher</span>
            <button class="ghost" data-action="new-book" aria-label="Neues Notizbuch">+</button>
          </div>
          <div class="notebook-list">
            ${state.notebooks.map((item) => `
              <button class="notebook ${item.id === book.id ? 'active' : ''}" data-book-id="${item.id}" style="--accent:${item.color}">
                <span class="book-emoji">${item.emoji}</span>
                <span>
                  <strong>${escapeHtml(item.title)}</strong>
                  <small>${notebookNotes(item.id).length} Notizen</small>
                </span>
              </button>
            `).join('')}
          </div>
        </section>

        <section class="panel compact sync-panel">
          <span class="sync-dot"></span>
          <div>
            <strong>Geräteübergreifend bereit</strong>
            <small>Installierbare PWA. Export/Import funktioniert ohne zusätzlichen Account.</small>
          </div>
        </section>

        <section class="panel compact">
          <div class="section-title"><span>Mitnehmen</span></div>
          <div class="sync-actions">
            <button class="secondary-action" data-action="export-data">Export</button>
            <button class="secondary-action" data-action="import-data">Import</button>
            <input class="visually-hidden" type="file" accept="application/json" data-input="import-file" />
          </div>
        </section>
      </aside>

      <section class="content">
        <header class="topbar">
          <div>
            <p class="eyebrow">${book.emoji} ${escapeHtml(book.title)}</p>
            <h2>${escapeHtml(book.description)}</h2>
          </div>
          <label class="search">
            <span>⌕</span>
            <input type="search" placeholder="Notizen, Tags, Inhalte suchen …" value="${escapeHtml(state.query)}" data-input="search" />
          </label>
        </header>

        <section class="overview" aria-label="Überblick">
          <article class="stat-card gradient">
            <span>Aktuelles Notizbuch</span>
            <strong>${notebookNotes().length}</strong>
            <small>Notizen insgesamt</small>
          </article>
          <article class="stat-card">
            <span>Favoriten</span>
            <strong>${totalFavorites}</strong>
            <small>Schnell erreichbar</small>
          </article>
          <article class="stat-card wide">
            <span>Tags</span>
            <div class="tag-row">${allTags.map((tag) => `<em>#${escapeHtml(tag)}</em>`).join('') || '<small>Noch keine Tags</small>'}</div>
          </article>
        </section>

        <div class="workspace">
          <section class="notes-column panel">
            <div class="section-title sticky-title">
              <span>Alles auf einen Blick</span>
              <div class="segmented">
                <button class="${state.filter === 'all' ? 'active' : ''}" data-filter="all">Alle</button>
                <button class="${state.filter === 'favorites' ? 'active' : ''}" data-filter="favorites">★</button>
              </div>
            </div>
            <div class="note-list">
              ${visibleNotes().map((item) => `
                <button class="note-card ${item.id === state.selectedNoteId ? 'active' : ''}" data-note-id="${item.id}">
                  <span class="note-meta">${item.favorite ? '★ ' : ''}${formatDate(item.updatedAt)}</span>
                  <strong>${escapeHtml(item.title || 'Ohne Titel')}</strong>
                  <p>${escapeHtml(item.body).slice(0, 120)}</p>
                  <span class="tags">${item.tags.map((tag) => `<em>#${escapeHtml(tag)}</em>`).join('')}</span>
                </button>
              `).join('') || '<p class="empty">Keine passende Notiz gefunden.</p>'}
            </div>
          </section>

          <section class="editor panel">
            ${note ? `
              <div class="editor-header">
                <div>
                  <span class="note-meta">Zuletzt geändert: ${formatDate(note.updatedAt)}</span>
                  <input class="title-input" data-input="title" value="${escapeHtml(note.title)}" aria-label="Notiztitel" />
                </div>
                <div class="editor-actions">
                  <button class="icon-button ${note.favorite ? 'active' : ''}" data-action="toggle-favorite" aria-label="Favorit umschalten">★</button>
                  <button class="icon-button danger" data-action="delete-note" aria-label="Notiz löschen">⌫</button>
                </div>
              </div>
              <textarea data-input="body" aria-label="Notizinhalt" placeholder="Schreib deine Gedanken, Aufgaben oder Ideen …">${escapeHtml(note.body)}</textarea>
              <label class="tag-input">
                Tags
                <input data-input="tags" value="${escapeHtml(note.tags.join(', '))}" placeholder="planung, idee, privat" />
              </label>
            ` : `
              <div class="empty-state">
                <strong>Noch keine Notiz</strong>
                <p>Erstelle eine neue Notiz, um loszulegen.</p>
                <button class="primary-action" data-action="new-note">+ Neue Notiz</button>
              </div>
            `}
          </section>
        </div>
      </section>
    </main>
  `;
};

const updateSelectedNote = (changes) => {
  const note = selectedNote();
  if (!note) return;
  state.notes = state.notes.map((item) => item.id === note.id ? { ...item, ...changes, updatedAt: new Date().toISOString() } : item);
  persist();
};

const createNote = () => {
  const book = activeNotebook();
  const note = {
    id: uid('note'),
    notebookId: book.id,
    title: 'Neue Notiz',
    body: '',
    tags: [],
    favorite: false,
    updatedAt: new Date().toISOString()
  };
  state.notes = [note, ...state.notes];
  state.selectedNoteId = note.id;
  state.filter = 'all';
  persist();
  render();
};

const createNotebook = () => {
  const title = prompt('Name des neuen Notizbuchs?');
  if (!title?.trim()) return;
  const book = {
    id: uid('book'),
    title: title.trim(),
    emoji: '📘',
    color: ['#7c3aed', '#06b6d4', '#22c55e', '#f97316'][state.notebooks.length % 4],
    description: 'Dein neues Notizbuch.'
  };
  state.notebooks = [...state.notebooks, book];
  state.activeNotebookId = book.id;
  state.selectedNoteId = null;
  persist();
  render();
};

const deleteNote = () => {
  const note = selectedNote();
  if (!note || !confirm('Diese Notiz löschen?')) return;
  state.notes = state.notes.filter((item) => item.id !== note.id);
  state.selectedNoteId = notebookNotes()[0]?.id ?? null;
  persist();
  render();
};

const exportData = () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `notebook-backup-${new Date().toISOString().slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
};

const importData = async (file) => {
  if (!file) return;
  const imported = JSON.parse(await file.text());
  if (!Array.isArray(imported.notebooks) || !Array.isArray(imported.notes)) {
    alert('Die Datei sieht nicht wie ein Notebook-Backup aus.');
    return;
  }
  state = { ...starterState, ...imported };
  persist();
  render();
};

document.addEventListener('click', (event) => {
  const target = event.target.closest('button');
  if (!target) return;

  if (target.dataset.bookId) {
    state.activeNotebookId = target.dataset.bookId;
    state.selectedNoteId = notebookNotes(target.dataset.bookId)[0]?.id ?? null;
    state.filter = 'all';
    persist();
    render();
  }

  if (target.dataset.noteId) {
    state.selectedNoteId = target.dataset.noteId;
    persist();
    render();
  }

  if (target.dataset.filter) {
    state.filter = target.dataset.filter;
    state.selectedNoteId = visibleNotes()[0]?.id ?? null;
    persist();
    render();
  }

  if (target.dataset.action === 'new-note') createNote();
  if (target.dataset.action === 'new-book') createNotebook();
  if (target.dataset.action === 'export-data') exportData();
  if (target.dataset.action === 'import-data') document.querySelector('[data-input="import-file"]')?.click();
  if (target.dataset.action === 'toggle-favorite') {
    const note = selectedNote();
    updateSelectedNote({ favorite: !note.favorite });
    render();
  }
  if (target.dataset.action === 'delete-note') deleteNote();
});

document.addEventListener('input', (event) => {
  const input = event.target;
  if (input.dataset.input === 'search') {
    state.query = input.value;
    render();
    return;
  }
  if (input.dataset.input === 'title') updateSelectedNote({ title: input.value });
  if (input.dataset.input === 'body') updateSelectedNote({ body: input.value });
  if (input.dataset.input === 'tags') {
    updateSelectedNote({ tags: input.value.split(',').map((tag) => tag.trim()).filter(Boolean) });
  }
  if (input.dataset.input === 'import-file') {
    importData(input.files?.[0]).catch(() => alert('Import fehlgeschlagen. Bitte prüfe die JSON-Datei.'));
  }
});

render();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js');
  });
}
