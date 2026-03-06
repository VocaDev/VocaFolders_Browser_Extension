// ─── STATE ───────────────────────────────────────────────────────────────────
let state = { folders: [], currentTab: null };
let selectedEmoji = '📁';
const EMOJIS = ['📁','🤖','💡','🎨','🎮','📚','💼','🔬','🎵','🌍','🛒','🏠','⚡','🔗','🌟','💻','📰','🎯','🚀','❤️'];

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  await loadState();
  await loadCurrentTab();
  renderEmojiPicker();
  renderAll();
  bindEvents();
});

async function loadState() {
  return new Promise(resolve => {
    chrome.storage.local.get(['linkvault'], (res) => {
      if (res.linkvault) state = res.linkvault;
      resolve();
    });
  });
}

async function saveState() {
  return new Promise(resolve => {
    chrome.storage.local.set({ linkvault: state }, resolve);
  });
}

async function loadCurrentTab() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    state.currentTab = { title: tab.title || 'Untitled', url: tab.url || '', favIconUrl: tab.favIconUrl || '' };
    document.getElementById('pageTitle').textContent = tab.title || 'Untitled';
    document.getElementById('pageUrl').textContent = tab.url || '';
    if (tab.favIconUrl) {
      const fav = document.getElementById('pageFavicon');
      fav.innerHTML = `<img src="${tab.favIconUrl}" onerror="this.parentElement.textContent='🌐'">`;
    }
  } catch (e) {
    document.getElementById('pageTitle').textContent = 'No page loaded';
    document.getElementById('pageUrl').textContent = '';
  }
}

// ─── RENDER ───────────────────────────────────────────────────────────────────
function renderAll() {
  renderFolderSelect();
  renderFolderList();
  renderRecentList();
}

function renderFolderSelect() {
  const sel = document.getElementById('folderSelect');
  const current = sel.value;
  sel.innerHTML = '<option value="">— Select a folder —</option>';
  state.folders.forEach(f => {
    const opt = document.createElement('option');
    opt.value = f.id;
    opt.textContent = `${f.emoji} ${f.name}`;
    sel.appendChild(opt);
  });
  if (current) sel.value = current;
}

function renderFolderList(filter = '') {
  const container = document.getElementById('folderList');
  if (!state.folders.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📭</div>
        <div class="empty-state-text">No folders yet</div>
        <div class="empty-state-sub">Create a folder to start organizing your links</div>
      </div>`;
    return;
  }

  const lf = filter.toLowerCase();
  container.innerHTML = '';
  state.folders.forEach(folder => {
    const filteredLinks = folder.links.filter(l =>
      !lf || l.title.toLowerCase().includes(lf) || l.url.toLowerCase().includes(lf)
    );
    if (filter && !filteredLinks.length && !folder.name.toLowerCase().includes(lf)) return;

    const links = filter ? filteredLinks : folder.links;
    const card = document.createElement('div');
    card.className = `folder-card${folder.open ? ' open' : ''}`;
    card.dataset.id = folder.id;

    card.innerHTML = `
      <div class="folder-header">
        <span class="folder-icon">${folder.emoji}</span>
        <span class="folder-name">${escHtml(folder.name)}</span>
        <span class="folder-count">${folder.links.length}</span>
        <button class="folder-menu-btn" data-folder="${folder.id}" title="Delete folder">🗑</button>
        <span class="folder-chevron">›</span>
      </div>
      <div class="folder-links">
        ${links.length ? links.map(link => renderLinkItem(link, folder.id)).join('') : 
          '<div class="empty-state" style="padding:14px"><div class="empty-state-sub">No links yet</div></div>'}
      </div>`;

    card.querySelector('.folder-header').addEventListener('click', (e) => {
      if (e.target.classList.contains('folder-menu-btn')) return;
      toggleFolder(folder.id);
    });
    card.querySelector('.folder-menu-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      deleteFolder(folder.id);
    });
    card.querySelectorAll('.link-action-btn.open').forEach(btn => {
      btn.addEventListener('click', () => chrome.tabs.create({ url: btn.dataset.url }));
    });
    card.querySelectorAll('.link-action-btn.delete').forEach(btn => {
      btn.addEventListener('click', () => deleteLink(folder.id, btn.dataset.link));
    });

    container.appendChild(card);
  });
}

function renderLinkItem(link, folderId) {
  const favicon = link.favIconUrl
    ? `<img src="${link.favIconUrl}" onerror="this.outerHTML='🔗'">`
    : '🔗';
  return `
    <div class="link-item">
      <div class="link-favicon">${favicon}</div>
      <div class="link-info">
        <div class="link-title">${escHtml(link.title)}</div>
        <div class="link-url">${escHtml(link.url)}</div>
      </div>
      <div class="link-actions">
        <button class="link-action-btn open" data-url="${escHtml(link.url)}" title="Open">↗</button>
        <button class="link-action-btn delete" data-link="${link.id}" title="Remove">✕</button>
      </div>
    </div>`;
}

function renderRecentList() {
  const container = document.getElementById('recentList');
  const recent = [];
  state.folders.forEach(f => f.links.forEach(l => recent.push({ ...l, folderName: f.name, folderEmoji: f.emoji })));
  recent.sort((a, b) => b.savedAt - a.savedAt);
  const top = recent.slice(0, 5);

  if (!top.length) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-sub">No saved links yet</div></div>`;
    return;
  }

  container.innerHTML = `<div class="folder-card open" style="border-color:var(--border)">
    <div class="folder-links" style="display:flex">
      ${top.map(l => `
        <div class="link-item">
          <div class="link-favicon">${l.favIconUrl ? `<img src="${l.favIconUrl}" onerror="this.outerHTML='🔗'">` : '🔗'}</div>
          <div class="link-info">
            <div class="link-title">${escHtml(l.title)}</div>
            <div class="link-url" style="color:var(--accent);opacity:0.7">${l.folderEmoji} ${escHtml(l.folderName)}</div>
          </div>
          <div class="link-actions">
            <button class="link-action-btn open" data-url="${escHtml(l.url)}" title="Open">↗</button>
          </div>
        </div>`).join('')}
    </div>
  </div>`;

  container.querySelectorAll('.link-action-btn.open').forEach(btn => {
    btn.addEventListener('click', () => chrome.tabs.create({ url: btn.dataset.url }));
  });
}

function renderEmojiPicker() {
  const row = document.getElementById('emojiRow');
  row.innerHTML = EMOJIS.map(e =>
    `<button class="emoji-opt${e === selectedEmoji ? ' selected' : ''}" data-emoji="${e}">${e}</button>`
  ).join('');
  row.querySelectorAll('.emoji-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedEmoji = btn.dataset.emoji;
      row.querySelectorAll('.emoji-opt').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
    });
  });
}

// ─── ACTIONS ─────────────────────────────────────────────────────────────────
function toggleFolder(id) {
  const folder = state.folders.find(f => f.id === id);
  if (folder) {
    folder.open = !folder.open;
    saveState();
    renderFolderList(document.getElementById('searchBar').value);
  }
}

async function deleteFolder(id) {
  const folder = state.folders.find(f => f.id === id);
  if (!folder) return;
  if (!confirm(`Delete folder "${folder.name}" and all its links?`)) return;
  state.folders = state.folders.filter(f => f.id !== id);
  await saveState();
  renderAll();
  showToast('Folder deleted');
}

async function deleteLink(folderId, linkId) {
  const folder = state.folders.find(f => f.id === folderId);
  if (!folder) return;
  folder.links = folder.links.filter(l => l.id !== linkId);
  await saveState();
  renderAll();
  showToast('Link removed');
}

async function saveCurrentPage() {
  const folderId = document.getElementById('folderSelect').value;
  if (!folderId) { showToast('⚠ Pick a folder first'); return; }
  if (!state.currentTab?.url) { showToast('⚠ No page to save'); return; }

  const folder = state.folders.find(f => f.id === folderId);
  if (!folder) return;

  const alreadyExists = folder.links.some(l => l.url === state.currentTab.url);
  if (alreadyExists) { showToast('Already saved here!'); return; }

  folder.links.unshift({
    id: Date.now().toString(),
    title: state.currentTab.title,
    url: state.currentTab.url,
    favIconUrl: state.currentTab.favIconUrl || '',
    savedAt: Date.now()
  });
  await saveState();
  renderAll();
  showToast(`✓ Saved to ${folder.emoji} ${folder.name}`);
}

async function createFolder() {
  const name = document.getElementById('folderNameInput').value.trim();
  if (!name) { document.getElementById('folderNameInput').focus(); return; }

  state.folders.push({
    id: Date.now().toString(),
    name,
    emoji: selectedEmoji,
    links: [],
    open: false
  });
  await saveState();
  closeModal();
  renderAll();
  showToast(`✓ Created ${selectedEmoji} ${name}`);
  // Switch to folders tab
  setTab('folders');
}

// ─── UI HELPERS ───────────────────────────────────────────────────────────────
function setTab(tab) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${tab}`));
}

function openModal() {
  selectedEmoji = '📁';
  renderEmojiPicker();
  document.getElementById('folderNameInput').value = '';
  document.getElementById('folderModal').classList.add('open');
  setTimeout(() => document.getElementById('folderNameInput').focus(), 100);
}

function closeModal() {
  document.getElementById('folderModal').classList.remove('open');
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2000);
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ─── EVENTS ───────────────────────────────────────────────────────────────────
function bindEvents() {
  // Tabs
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => setTab(tab.dataset.tab));
  });

  // Save button
  document.getElementById('saveBtn').addEventListener('click', saveCurrentPage);

  // New folder buttons
  document.getElementById('newFolderBtnTop').addEventListener('click', openModal);
  document.getElementById('newFolderBtn2').addEventListener('click', openModal);

  // Modal
  document.getElementById('modalCancel').addEventListener('click', closeModal);
  document.getElementById('modalConfirm').addEventListener('click', createFolder);
  document.getElementById('folderNameInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') createFolder();
    if (e.key === 'Escape') closeModal();
  });
  document.getElementById('folderModal').addEventListener('click', e => {
    if (e.target === document.getElementById('folderModal')) closeModal();
  });

  // Search
  document.getElementById('searchToggle').addEventListener('click', () => {
    setTab('folders');
    setTimeout(() => document.getElementById('searchBar').focus(), 50);
  });
  document.getElementById('searchBar').addEventListener('input', e => {
    renderFolderList(e.target.value);
  });
}
