/*
 ===================================================================
 * PROJECT: KireiTab
 * VERSION: v1.3.4
 * DATE: 2026-11-13
 * AUTHOR: khdxsohee
 * ===================================================================
*/

const fileInput = document.getElementById('fileInput');
const clearBtn = document.getElementById('clearBtn');
const previewRow = document.getElementById('previewRow');
const saveBtn = document.getElementById('saveBtn');
const msg = document.getElementById('msg');
const uploadZone = document.getElementById('uploadZone');
const refreshBtn = document.getElementById('refreshBtn');
const resetBtn = document.getElementById('resetBtn');

const rotateInput = document.getElementById('rotateInput');
const randomizeCheckbox = document.getElementById('randomizeCheckbox');
const blurInput = document.getElementById('blurInput');
const blurVal = document.getElementById('blurVal');
const overlayInput = document.getElementById('overlayInput');
const overlayVal = document.getElementById('overlayVal');
const showQuotesCheckbox = document.getElementById('showQuotesCheckbox');
const timeFormat24h = document.getElementById('timeFormat24h');
const timeFormat12h = document.getElementById('timeFormat12h');

const linksList = document.getElementById('linksList');
const newLinkName = document.getElementById('newLinkName');
const newLinkUrl = document.getElementById('newLinkUrl');
const addLinkBtn = document.getElementById('addLinkBtn');

const quotesEnabled = document.getElementById('quotesEnabled');
const quotesCategory = document.getElementById('quotesCategory');
const refreshQuotesBtn = document.getElementById('refreshQuotesBtn');
const autoRefreshCheckbox = document.getElementById('autoRefreshCheckbox');
const refreshInterval = document.getElementById('refreshInterval');
const clearCacheBtn = document.getElementById('clearCacheBtn');

const performanceLevel = document.getElementById('performanceLevel');
const enableAnimations = document.getElementById('enableAnimations');
const hardwareAcceleration = document.getElementById('hardwareAcceleration');
const cacheCheckbox = document.getElementById('cacheCheckbox');

const appNameInput = document.getElementById('appNameInput');
const appUrlInput = document.getElementById('appUrlInput');
const appIconInput = document.getElementById('appIconInput');
const addAppBtn = document.getElementById('addAppBtn');
const appsGrid = document.getElementById('appsGrid');

const newTodoInput = document.getElementById('newTodoInput');
const addTodoBtn = document.getElementById('addTodoBtn');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const todosList = document.getElementById('todosList');

const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const importInput = document.getElementById('importInput');

const imagesCount = document.getElementById('imagesCount');
const linksCount = document.getElementById('linksCount');
const storageUsed = document.getElementById('storageUsed');
const statusIndicator = document.getElementById('statusIndicator');
const imagesBadge = document.getElementById('imagesBadge');
const linksBadge = document.getElementById('linksBadge');
const memoryUsage = document.getElementById('memoryUsage');
const memoryText = document.getElementById('memoryText');
const lastBackup = document.getElementById('lastBackup');
const settingsVersion = document.getElementById('settingsVersion');
const totalItems = document.getElementById('totalItems');
const version = document.getElementById('version');

const navItems = document.querySelectorAll('.nav-item');
const contentSections = document.querySelectorAll('.content-section');

let quickLinks = [];
let uploadedImageIDs = [];
let appsList = [];
let todosListData = [];
let editingLinkIndex = -1;
const objectUrlMap = new Map();

// FIX: Use chrome.runtime.getURL for reliable paths
const DEFAULT_IMAGES = [
    { path: chrome.runtime.getURL('images/1.jpg'), name: 'Default 1' },
    { path: chrome.runtime.getURL('images/2.jpg'), name: 'Default 2' },
    { path: chrome.runtime.getURL('images/3.jpg'), name: 'Default 3' }
];

const DEFAULT_APPS = [
    { name: 'Gmail', url: 'https://mail.google.com', icon: '✉' },
    { name: 'Calendar', url: 'https://calendar.google.com', icon: '▦' },
    { name: 'Drive', url: 'https://drive.google.com', icon: '△' },
    { name: 'YouTube', url: 'https://youtube.com', icon: '▶' },
    { name: 'GitHub', url: 'https://github.com', icon: '⌥' },
    { name: 'Twitter', url: 'https://twitter.com', icon: '✕' }
];

// ==================== UTILITIES ====================
function showMessage(text, type = 'success', timeout = 2500) {
    msg.textContent = text;
    msg.style.display = 'block';
    if (type === 'error') msg.style.borderColor = 'var(--danger)';
    else if (type === 'warning') msg.style.borderColor = '#f59e0b';
    else msg.style.borderColor = 'var(--success)';
    msg.style.animation = 'slideUp 0.2s ease-out';
    setTimeout(() => {
        msg.style.animation = 'fadeOut 0.2s ease-out';
        setTimeout(() => { msg.style.display = 'none'; msg.textContent = ''; msg.style.animation = ''; }, 200);
    }, timeout);
}

function getFaviconUrl(url) {
    try {
        const domain = new URL(url).hostname;
        return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
    } catch (e) {
        return '';
    }
}

// ==================== INITIALIZATION ====================
function initializeDashboard() {
    navItems.forEach(item => {
        item.addEventListener('click', function (e) {
            e.preventDefault();
            const sectionId = this.getAttribute('data-section');
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            contentSections.forEach(section => {
                section.classList.remove('active');
                if (section.id === sectionId) section.classList.add('active');
            });
        });
    });

    if (uploadZone) uploadZone.addEventListener('click', () => fileInput.click());
    if (fileInput) fileInput.addEventListener('change', handleFileUpload);
    if (refreshBtn) refreshBtn.addEventListener('click', loadAll);
    if (resetBtn) resetBtn.addEventListener('click', resetToDefaults);
    if (blurInput && blurVal) blurInput.addEventListener('input', (e) => blurVal.textContent = e.target.value);
    if (overlayInput && overlayVal) overlayInput.addEventListener('input', (e) => overlayVal.textContent = parseFloat(e.target.value).toFixed(2));
    if (refreshQuotesBtn) refreshQuotesBtn.addEventListener('click', () => { showMessage('Quotes refreshed!'); chrome.runtime.sendMessage({ action: 'refreshQuotes' }); });
    if (clearCacheBtn) clearCacheBtn.addEventListener('click', async () => { await chrome.storage.local.remove(['cachedQuotes', 'lastQuoteFetch']); showMessage('Cache cleared!'); });
    if (addAppBtn && appNameInput && appUrlInput && appIconInput) addAppBtn.addEventListener('click', addApp);
    if (addTodoBtn && newTodoInput) {
        addTodoBtn.addEventListener('click', addTodo);
        newTodoInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addTodo(); });
    }
    if (clearCompletedBtn) clearCompletedBtn.addEventListener('click', clearCompletedTodos);
    if (exportBtn) exportBtn.addEventListener('click', exportSettings);
    if (importBtn && importInput) { importBtn.addEventListener('click', () => importInput.click()); importInput.addEventListener('change', importSettings); }
    if (addLinkBtn) addLinkBtn.addEventListener('click', addLink);
    if (newLinkUrl) newLinkUrl.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addLink(); } });
    if (saveBtn) saveBtn.addEventListener('click', saveAllSettings);

    if (showQuotesCheckbox) showQuotesCheckbox.addEventListener('change', () => {
        if (quotesEnabled) quotesEnabled.checked = showQuotesCheckbox.checked;
    });
    if (quotesEnabled) quotesEnabled.addEventListener('change', () => {
        if (showQuotesCheckbox) showQuotesCheckbox.checked = quotesEnabled.checked;
    });

    if (appsGrid) {
        appsGrid.addEventListener('click', (e) => {
            const appItem = e.target.closest('.app-item');
            if (!appItem) return;
            const index = parseInt(appItem.dataset.index);
            if (e.target.classList.contains('remove-btn')) {
                e.stopPropagation();
                removeApp(index);
            } else {
                window.open(appsList[index].url, '_blank');
            }
        });
    }

    if (todosList) {
        todosList.addEventListener('click', (e) => {
            if (e.target.classList.contains('todo-delete')) {
                const todoItem = e.target.closest('.todo-item');
                if (todoItem) removeTodo(todoItem.dataset.id);
            }
        });
        todosList.addEventListener('change', (e) => {
            if (e.target.classList.contains('todo-checkbox')) {
                const todoItem = e.target.closest('.todo-item');
                if (todoItem) {
                    const todo = todosListData.find(t => t.id === todoItem.dataset.id);
                    if (todo) {
                        todo.completed = e.target.checked;
                        chrome.storage.local.set({ todos: todosListData });
                    }
                }
            }
        });
    }
}

// ==================== IMAGE MANAGEMENT ====================
async function getCombinedImages() {
    const res = await new Promise(resolve => chrome.storage.local.get('uploadedImageIDs', resolve));
    const ids = res.uploadedImageIDs || [];
    uploadedImageIDs = ids;
    // FIX: Handle both string and object formats
    const uploadedPreviews = ids.map(item => {
        const id = typeof item === 'string' ? item : item.id;
        return { id: id, name: `Uploaded ${id}` };
    });
    return [...DEFAULT_IMAGES, ...uploadedPreviews];
}

async function renderPreviews(images) {
    objectUrlMap.forEach(url => URL.revokeObjectURL(url));
    objectUrlMap.clear();
    previewRow.innerHTML = '';

    if (images.length === 0) {
        previewRow.innerHTML = `<div style="grid-column:1 / -1; text-align: center; padding: 40px; color: rgba(255,255,255,0.6);">No images uploaded yet</div>`;
        return;
    }

    for (const imageObj of images) {
        const isDefault = !!imageObj.path;
        let displayUrl = '';

        if (isDefault) {
            displayUrl = imageObj.path;
        } else {
            if (objectUrlMap.has(imageObj.id)) {
                displayUrl = objectUrlMap.get(imageObj.id);
            } else {
                try {
                    const blob = await getImageBlob(imageObj.id);
                    if (blob) {
                        displayUrl = URL.createObjectURL(blob);
                        objectUrlMap.set(imageObj.id, displayUrl);
                    }
                } catch (e) {
                    console.error('Error loading preview:', e);
                    continue;
                }
            }
        }

        if (!displayUrl) continue;

        const thumbItem = document.createElement('div');
        thumbItem.className = 'thumb-item';
        thumbItem.innerHTML = `
            <img src="${displayUrl}" class="thumb-image" alt="${imageObj.name}">
            <div class="thumb-overlay">
                <div class="thumb-actions">
                    <div class="thumb-name">${imageObj.name}</div>
                    ${!isDefault ? '<button class="remove-btn" title="Remove">×</button>' : ''}
                </div>
            </div>
        `;
        if (!isDefault) thumbItem.querySelector('.remove-btn').addEventListener('click', () => removeImage(imageObj.id));
        previewRow.appendChild(thumbItem);
    }
}

async function handleFileUpload(e) {
    const files = Array.from(e.target.files).filter(f => f.type.startsWith('image/'));
    if (files.length === 0) return;

    showMessage(`Uploading ${files.length} images...`, 'info');
    uploadZone.style.pointerEvents = 'none';
    uploadZone.style.opacity = '0.7';

    let newImageItems = [];
    let failedCount = 0;

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        try {
            const arrayBuffer = await file.arrayBuffer();
            const blob = new Blob([arrayBuffer], { type: file.type });
            const id = await saveImageBlob(blob);
            newImageItems.push({ id });
            if ((i + 1) % 5 === 0) showMessage(`Processed ${i + 1} of ${files.length}...`, 'info', 1000);
        } catch (err) {
            console.error(`Failed to save ${file.name}:`, err);
            failedCount++;
        }
    }

    try {
        const res = await new Promise(resolve => chrome.storage.local.get('uploadedImageIDs', resolve));
        let currentIds = res.uploadedImageIDs || [];
        const combinedIds = currentIds.concat(newImageItems);
        await new Promise(resolve => chrome.storage.local.set({ uploadedImageIDs: combinedIds }, resolve));

        if (failedCount > 0) showMessage(`Uploaded ${newImageItems.length} (${failedCount} failed)`, 'warning', 5000);
        else showMessage(`Uploaded ${newImageItems.length} images!`);
        loadAll();
    } catch (err) {
        console.error("Storage Error:", err);
        showMessage('Error saving to storage.', 'error', 5000);
    } finally {
        uploadZone.style.pointerEvents = 'auto';
        uploadZone.style.opacity = '1';
        fileInput.value = '';
    }
}

async function removeImage(id) {
    if (!confirm('Remove this image?')) return;
    try {
        await deleteImage(id);
        const res = await new Promise(resolve => chrome.storage.local.get('uploadedImageIDs', resolve));
        let currentIds = res.uploadedImageIDs || [];
        const newIds = currentIds.filter(item => {
            const itemId = typeof item === 'string' ? item : item.id;
            return itemId !== id;
        });
        await new Promise(resolve => chrome.storage.local.set({ uploadedImageIDs: newIds }, resolve));
        showMessage('Image removed.');
        loadAll();
    } catch (e) {
        console.error('Error removing image:', e);
        showMessage('Error removing image.', 'error', 5000);
    }
}

// ==================== QUICK LINKS ====================
function renderLinks() {
    linksList.innerHTML = '';
    if (quickLinks.length === 0) {
        linksList.innerHTML = `<tr><td colspan="3" style="text-align: center; padding: 30px; color: var(--text-3);">No quick links added yet</td></tr>`;
        return;
    }

    quickLinks.forEach((link, index) => {
        const row = document.createElement('tr');
        const nameCell = document.createElement('td');
        nameCell.className = 'link-name';
        nameCell.textContent = link.name;

        const urlCell = document.createElement('td');
        urlCell.className = 'link-url';
        const flexDiv = document.createElement('div');
        flexDiv.style.display = 'flex';
        flexDiv.style.alignItems = 'center';
        flexDiv.style.gap = '8px';

        if (link.iconUrl) {
            const img = document.createElement('img');
            img.src = link.iconUrl;
            img.style.width = '16px';
            img.style.height = '16px';
            img.style.borderRadius = '3px';
            flexDiv.appendChild(img);
        }

        const linkAnchor = document.createElement('a');
        linkAnchor.href = link.url;
        linkAnchor.target = '_blank';
        linkAnchor.textContent = link.url.length > 40 ? link.url.substring(0, 40) + '...' : link.url;
        flexDiv.appendChild(linkAnchor);
        urlCell.appendChild(flexDiv);

        const actionCell = document.createElement('td');
        const actionDiv = document.createElement('div');
        actionDiv.className = 'table-actions';

        const editBtn = document.createElement('button');
        editBtn.className = 'btn-secondary';
        editBtn.textContent = 'Edit';
        editBtn.onclick = () => editQuickLink(index);

        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-btn';
        removeBtn.textContent = '×';
        removeBtn.onclick = () => removeQuickLink(index);

        actionDiv.appendChild(editBtn);
        actionDiv.appendChild(removeBtn);
        actionCell.appendChild(actionDiv);

        row.appendChild(nameCell);
        row.appendChild(urlCell);
        row.appendChild(actionCell);
        linksList.appendChild(row);
    });
}

function addLink() {
    const name = newLinkName.value.trim();
    let url = newLinkUrl.value.trim();
    if (!name || !url) { showMessage('Name and URL required', 'error'); return; }
    if (!url.startsWith('http')) url = 'https://' + url;
    try { new URL(url); } catch (e) { showMessage('Invalid URL', 'error'); return; }

    if (quickLinks.some(l => l.url === url && editingLinkIndex === -1)) {
        showMessage('Link already exists', 'warning');
        return;
    }

    const iconUrl = getFaviconUrl(url);
    if (editingLinkIndex > -1) {
        quickLinks[editingLinkIndex] = { name, url, iconUrl };
        editingLinkIndex = -1;
        addLinkBtn.textContent = "Update Link";
        showMessage('Link updated!');
    } else {
        quickLinks.push({ name, url, iconUrl });
        showMessage('Link added!');
    }

    chrome.storage.local.set({ quickLinks }, () => {
        renderLinks();
        updateStats();
        newLinkName.value = '';
        newLinkUrl.value = '';
    });
}

function removeQuickLink(index) {
    if (!confirm(`Remove "${quickLinks[index].name}"?`)) return;
    quickLinks.splice(index, 1);
    chrome.storage.local.set({ quickLinks }, () => {
        showMessage('Link removed!');
        renderLinks();
        updateStats();
    });
}

function editQuickLink(index) {
    const link = quickLinks[index];
    newLinkName.value = link.name;
    newLinkUrl.value = link.url;
    editingLinkIndex = index;
    addLinkBtn.textContent = "Update Link";
    showMessage('Edit and click Update', 'info');
}

// ==================== APPS ====================
function renderAppsGrid(apps) {
    appsGrid.innerHTML = '';
    apps.forEach((app, index) => {
        const appItem = document.createElement('div');
        appItem.className = 'app-item';
        appItem.dataset.index = index;
        appItem.innerHTML = `<div class="app-icon">${app.icon}</div><div class="app-name">${app.name}</div><button class="remove-btn">×</button>`;
        appsGrid.appendChild(appItem);
    });
}

function addApp() {
    const name = appNameInput.value.trim();
    let url = appUrlInput.value.trim();
    const icon = appIconInput.value.trim() || '⬡';
    if (!name || !url) { showMessage('Name and URL required', 'error'); return; }
    if (!url.startsWith('http')) url = 'https://' + url;
    try { new URL(url); } catch (e) { showMessage('Invalid URL', 'error'); return; }
    if (appsList.some(a => a.url === url)) { showMessage('App already exists', 'warning'); return; }
    appsList.push({ name, url, icon });
    chrome.storage.local.set({ appsSettings: { apps: appsList } }, () => {
        showMessage('App added!');
        renderAppsGrid(appsList);
        appNameInput.value = '';
        appUrlInput.value = '';
        appIconInput.value = '';
    });
}

function removeApp(index) {
    if (!confirm('Remove this app?')) return;
    appsList.splice(index, 1);
    chrome.storage.local.set({ appsSettings: { apps: appsList } }, () => {
        showMessage('App removed!');
        renderAppsGrid(appsList);
    });
}

// ==================== TODOS ====================
function renderTodos() {
    todosList.innerHTML = '';
    if (todosListData.length === 0) {
        todosList.innerHTML = `<div style="text-align: center; padding: 30px; color: var(--text-3); font-size: 13px;">No tasks yet</div>`;
        return;
    }
    todosListData.forEach(todo => {
        const todoItem = document.createElement('div');
        todoItem.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        todoItem.dataset.id = todo.id;
        todoItem.innerHTML = `<input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}><span class="todo-text">${todo.text}</span><button class="todo-delete">×</button>`;
        todosList.appendChild(todoItem);
    });
}

function addTodo() {
    const text = newTodoInput.value.trim();
    if (!text) { showMessage('Enter a task', 'error'); return; }
    const newTodo = { id: Date.now().toString(), text, completed: false, createdAt: new Date().toISOString() };
    todosListData.push(newTodo);
    chrome.storage.local.set({ todos: todosListData }, () => {
        showMessage('Task added!');
        renderTodos();
        newTodoInput.value = '';
    });
}

function removeTodo(id) {
    todosListData = todosListData.filter(todo => todo.id !== id);
    chrome.storage.local.set({ todos: todosListData }, () => {
        showMessage('Task removed!');
        renderTodos();
    });
}

function clearCompletedTodos() {
    const completedCount = todosListData.filter(t => t.completed).length;
    if (completedCount === 0) { showMessage('No completed tasks', 'info'); return; }
    if (!confirm(`Clear ${completedCount} tasks?`)) return;
    todosListData = todosListData.filter(todo => !todo.completed);
    chrome.storage.local.set({ todos: todosListData }, () => {
        showMessage('Cleared!');
        renderTodos();
    });
}

// ==================== BACKUP ====================
async function exportSettings() {
    try {
        const data = await new Promise(resolve => { chrome.storage.local.get(null, resolve); });
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `kireitab-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        if (lastBackup) lastBackup.textContent = new Date().toLocaleString();
        showMessage('Exported!');
    } catch (e) { showMessage('Export failed', 'error'); }
}

async function importSettings(e) {
    const file = e.target.files[0];
    if (!file) return;
    try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (confirm('Overwrite current settings?')) {
            await new Promise(resolve => chrome.storage.local.set(data, resolve));
            showMessage('Imported!');
            loadAll();
        }
    } catch (e) { showMessage('Invalid file', 'error'); }
    e.target.value = '';
}

// ==================== STATS ====================
async function updateStats() {
    const images = await getCombinedImages();
    if (imagesCount) imagesCount.textContent = images.length;
    if (imagesBadge) imagesBadge.textContent = images.length;
    if (linksCount) linksCount.textContent = quickLinks.length;
    if (linksBadge) linksBadge.textContent = quickLinks.length;
    try {
        const storage = await new Promise(resolve => chrome.storage.local.getBytesInUse(null, resolve));
        const mb = (storage / (1024 * 1024)).toFixed(2);
        if (storageUsed) storageUsed.textContent = `${mb}MB`;
        const memoryPercent = Math.min(parseFloat(mb) / 10 * 100, 100);
        if (memoryUsage) memoryUsage.style.width = `${memoryPercent}%`;
        if (memoryText) memoryText.textContent = `${mb}MB`;
    } catch (e) {
        if (storageUsed) storageUsed.textContent = '--';
    }
    const total = images.length + quickLinks.length + appsList.length + todosListData.length;
    if (totalItems) totalItems.textContent = `${total} items`;
}

async function loadAll() {
    try {
        const res = await new Promise(resolve => {
            chrome.storage.local.get(['settings', 'quickLinks', 'quotesSettings', 'performanceSettings', 'appsSettings', 'todos'], resolve);
        });

        if (res.settings) {
            if (rotateInput) rotateInput.value = res.settings.rotateInterval || 0;
            if (randomizeCheckbox) randomizeCheckbox.checked = !!res.settings.randomize;
            if (showQuotesCheckbox) showQuotesCheckbox.checked = res.settings.showQuotes !== false;
            if (blurInput) { blurInput.value = res.settings.blur || 0; blurVal.textContent = res.settings.blur || 0; }
            if (overlayInput) {
                const opVal = isNaN(parseFloat(res.settings.overlayOpacity)) ? 0.35 : parseFloat(res.settings.overlayOpacity);
                overlayInput.value = opVal;
                overlayVal.textContent = opVal.toFixed(2);
            }
            if (res.settings.timeFormat === '12h') { if (timeFormat12h) timeFormat12h.checked = true; }
            else { if (timeFormat24h) timeFormat24h.checked = true; }
        }

        if (res.quotesSettings) {
            if (quotesEnabled) {
                quotesEnabled.checked = res.quotesSettings.enabled !== false;
                if (showQuotesCheckbox) showQuotesCheckbox.checked = quotesEnabled.checked;
            }
            if (quotesCategory) quotesCategory.value = res.quotesSettings.category || 'anime';
            if (autoRefreshCheckbox) autoRefreshCheckbox.checked = !!res.quotesSettings.autoRefresh;
            if (refreshInterval) refreshInterval.value = res.quotesSettings.refreshInterval || 300;
        }

        if (res.performanceSettings) {
            if (performanceLevel) performanceLevel.value = res.performanceSettings.level || 'balanced';
            if (enableAnimations) enableAnimations.checked = res.performanceSettings.animations !== false;
            if (hardwareAcceleration) hardwareAcceleration.checked = !!res.performanceSettings.hardwareAcceleration;
            if (cacheCheckbox) cacheCheckbox.checked = !!res.performanceSettings.cache;
        }

        const combinedImages = await getCombinedImages();
        if (previewRow) renderPreviews(combinedImages);

        quickLinks = res.quickLinks || [
            { name: "Google", url: "https://www.google.com", iconUrl: getFaviconUrl("https://www.google.com") },
            { name: "GitHub", url: "https://github.com", iconUrl: getFaviconUrl("https://github.com") },
            { name: "YouTube", url: "https://youtube.com", iconUrl: getFaviconUrl("https://youtube.com") }
        ];
        quickLinks = quickLinks.map(link => {
            if (!link.iconUrl) return { ...link, iconUrl: getFaviconUrl(link.url) };
            return link;
        });

        if (linksList) renderLinks();
        appsList = res.appsSettings?.apps || DEFAULT_APPS;
        if (appsGrid) renderAppsGrid(appsList);
        todosListData = res.todos || [];
        if (todosList) renderTodos();
        await updateStats();
    } catch (e) {
        console.error('Error in loadAll:', e);
        showMessage('Error loading settings.', 'error', 5000);
    }
}

async function saveAllSettings() {
    try {
        const overlayVal = overlayInput ? parseFloat(overlayInput.value) : 0.35;
        const safeOverlay = isNaN(overlayVal) ? 0.35 : overlayVal;
        const showQuotes = showQuotesCheckbox ? showQuotesCheckbox.checked : true;

        const settings = {
            rotateInterval: Number(rotateInput ? rotateInput.value : 0) || 0,
            randomize: !!(randomizeCheckbox ? randomizeCheckbox.checked : true),
            showQuotes: showQuotes,
            blur: Number(blurInput ? blurInput.value : 0) || 0,
            overlayOpacity: safeOverlay,
            timeFormat: (timeFormat12h && timeFormat12h.checked) ? '12h' : '24h'
        };

        const quotesSettings = {
            enabled: quotesEnabled ? quotesEnabled.checked : showQuotes,
            category: quotesCategory ? quotesCategory.value : 'anime',
            autoRefresh: autoRefreshCheckbox ? autoRefreshCheckbox.checked : false,
            refreshInterval: refreshInterval ? Number(refreshInterval.value) : 300
        };

        const performanceSettings = {
            level: performanceLevel ? performanceLevel.value : 'balanced',
            animations: enableAnimations ? enableAnimations.checked : true,
            hardwareAcceleration: hardwareAcceleration ? hardwareAcceleration.checked : true,
            cache: cacheCheckbox ? cacheCheckbox.checked : true
        };

        await new Promise(resolve => chrome.storage.local.set({
            settings,
            quickLinks,
            quotesSettings,
            performanceSettings,
            appsSettings: { apps: appsList },
            todos: todosListData
        }, resolve));

        showMessage('Settings saved!');
        await updateStats();
    } catch (error) {
        console.error('Error saving:', error);
        showMessage('Save failed', 'error');
    }
}

async function resetToDefaults() {
    if (!confirm('Reset all settings?')) return;
    try {
        await clearAllImages();
        await new Promise(resolve => chrome.storage.local.remove(['uploadedImageIDs'], resolve));

        const defaultSettings = { rotateInterval: 0, randomize: true, showQuotes: true, blur: 0, overlayOpacity: 0.35, timeFormat: '24h' };
        const defaultQuotesSettings = { enabled: true, category: 'anime', autoRefresh: false, refreshInterval: 300 };
        const defaultPerformanceSettings = { level: 'balanced', animations: true, hardwareAcceleration: true, cache: true };
        const defaultLinks = [
            { name: "Google", url: "https://www.google.com", iconUrl: getFaviconUrl("https://www.google.com") },
            { name: "GitHub", url: "https://github.com", iconUrl: getFaviconUrl("https://github.com") },
            { name: "YouTube", url: "https://youtube.com", iconUrl: getFaviconUrl("https://youtube.com") }
        ];

        await new Promise(resolve => chrome.storage.local.set({
            settings: defaultSettings,
            quickLinks: defaultLinks,
            quotesSettings: defaultQuotesSettings,
            performanceSettings: defaultPerformanceSettings,
            appsSettings: { apps: DEFAULT_APPS },
            todos: []
        }, resolve));

        showMessage('Reset complete.');
        loadAll();
    } catch (e) {
        console.error('Error reset:', e);
        showMessage('Reset failed.', 'error', 5000);
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    try {
        const manifest = chrome.runtime.getManifest();
        if (manifest && statusIndicator) {
            statusIndicator.className = 'status-indicator status-active';
            statusIndicator.textContent = '● v' + manifest.version;
        }
        if (version) version.textContent = manifest.version;
        if (settingsVersion) settingsVersion.textContent = manifest.version;
        initializeDashboard();
        await loadAll();
        await updateStats();
    } catch (e) {
        console.error('Init error:', e);
        showMessage('Init error.', 'error', 5000);
    }
});

window.addEventListener('beforeunload', () => {
    objectUrlMap.forEach(url => URL.revokeObjectURL(url));
    objectUrlMap.clear();
});

if (clearBtn) {
    clearBtn.addEventListener('click', async () => {
        if (!confirm('Remove all uploaded images?')) return;
        try {
            await clearAllImages();
            await new Promise(resolve => chrome.storage.local.remove(['uploadedImageIDs'], resolve));
            showMessage('Images cleared.');
            loadAll();
        } catch (e) {
            console.error('Error:', e);
            showMessage('Error clearing.', 'error', 5000);
        }
    });
}