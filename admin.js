/* ---------------------------------------------------------------------------
   Admin layout editor
   ---------------------------------------------------------------------------
   The dashboard is public and has no visible admin entry. The editor only
   opens on the hidden /admin route (path, `#/admin` or `?admin`) after the
   password is verified against its SHA-256 digest — the plaintext password is
   never stored here. The layout is saved in localStorage and re-applied for
   every visitor of this browser.

   The editor canvas shows live cards (clones of the rendered dashboard, inert
   and stripped of ids) instead of sketches, so arrangement is judged against
   the real thing. Only positions change while editing, which keeps dragging
   off the layout path.
   --------------------------------------------------------------------------- */
(function () {
  'use strict';

  const PASSWORD_HASH = '9e74915d612ee5eb4da5b85b54765f05709e02c338f716d655b6dca15a115472';
  const LAYOUT_KEY = 'cs2023dash:layout';
  const COLUMNS = 12;
  const GAP = 12;
  const ROW = 8;
  const STEP = ROW + GAP;
  const MIN_WIDTH = 1060;

  const CARDS = [
    { id: 'hours', zh: '核心学时分布', en: 'Core hours' },
    { id: 'share', zh: '结构总览', en: 'Structure' },
    { id: 'topics', zh: '主题构成', en: 'Topics' },
    { id: 'outcomes', zh: '学习成果分布', en: 'Outcomes' },
    { id: 'scatter', zh: '领域画像', en: 'Area portrait' },
    { id: 'profile', zh: '领域结构坐标', en: 'Area structure' },
    { id: 'table', zh: '知识领域明细', en: 'Area table' }
  ];

  const GRIPS = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].map((dir) =>
    '<i class="admin-grip admin-grip--' + dir + '" data-dir="' + dir + '" aria-hidden="true"></i>'
  ).join('');

  const editor = {
    items: [],
    mins: {},
    history: [],
    views: new Map(),
    viewSizes: new Map(),
    tiles: new Map(),
    autoFill: true,
    isDefault: false,
    drag: null,
    board: null,
    wrap: null,
    stage: null,
    panel: null,
    zoom: 1,
    width: 0
  };

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const lang = () => (String(document.documentElement.lang || '').toLowerCase().indexOf('en') === 0 ? 'en' : 'zh');
  const escapeHtml = (value) => String(value).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
  const cardSelector = (id) => '.card--' + id;
  const cloneItems = (items) => items.map((item) => ({ id: item.id, x: item.x, y: item.y, w: item.w, h: item.h }));
  const cardName = (id) => {
    const card = CARDS.filter((entry) => entry.id === id)[0];
    return card ? (lang() === 'en' ? card.en : card.zh) : id;
  };

  /* ------------------------------------------------------------ geometry */

  function metrics(width) {
    const total = width || editor.width || 1200;
    const colW = (total - GAP * (COLUMNS - 1)) / COLUMNS;
    return { width: total, colW: colW, colStep: colW + GAP };
  }

  function tileBox(item) {
    const m = metrics();
    return {
      left: Math.round(item.x * m.colStep),
      top: item.y * STEP,
      width: Math.round(item.w * m.colStep - GAP),
      height: item.h * STEP - GAP
    };
  }

  function boardHeight() {
    const bottom = editor.items.reduce((max, item) => Math.max(max, item.y + item.h), 0);
    return Math.max(1, bottom * STEP - GAP);
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  }

  function minSize(item) {
    return editor.mins[item.id] || { w: 3, h: 8 };
  }

  /* ------------------------------------------------------------- storage */

  function readLayout() {
    try {
      const raw = localStorage.getItem(LAYOUT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.items) || !parsed.items.length) return null;
      const items = parsed.items
        .filter((entry) => entry && CARDS.some((card) => card.id === entry.id))
        .map((entry) => ({
          id: entry.id,
          x: clamp(Math.round(entry.x), 0, COLUMNS - 1),
          y: Math.max(0, Math.round(entry.y)),
          w: clamp(Math.round(entry.w), 1, COLUMNS),
          h: Math.max(1, Math.round(entry.h))
        }));
      items.forEach((entry) => { entry.w = Math.min(entry.w, COLUMNS - entry.x); });
      return items.length ? items : null;
    } catch (error) {
      return null;
    }
  }

  function writeLayout(items) {
    try {
      localStorage.setItem(LAYOUT_KEY, JSON.stringify({ version: 1, items: items }));
    } catch (error) { /* storage disabled — the session still previews the layout */ }
  }

  function clearLayout() {
    try { localStorage.removeItem(LAYOUT_KEY); } catch (error) { /* ignore */ }
  }

  /* ----------------------------------------------------- dashboard layout */

  function clearDashboardLayout() {
    const board = document.querySelector('.board');
    if (!board) return;
    delete board.dataset.layout;
    Array.prototype.forEach.call(board.querySelectorAll(':scope > .card'), (card) => {
      card.style.gridColumn = '';
      card.style.gridRow = '';
    });
  }

  function applyDashboardLayout(items) {
    const board = document.querySelector('.board');
    if (!board) return false;
    if (!items || window.innerWidth < MIN_WIDTH) {
      clearDashboardLayout();
      return false;
    }
    board.dataset.layout = 'custom';
    Array.prototype.forEach.call(board.querySelectorAll(':scope > .card'), (card) => {
      const id = (card.className.match(/card--([\w-]+)/) || [])[1];
      const item = items.filter((entry) => entry.id === id)[0];
      if (!item) return;
      card.style.gridColumn = (item.x + 1) + ' / span ' + item.w;
      card.style.gridRow = (item.y + 1) + ' / span ' + item.h;
    });
    return true;
  }

  function restoreSavedLayout() {
    const saved = readLayout();
    if (saved) applyDashboardLayout(saved);
    else clearDashboardLayout();
    window.dispatchEvent(new CustomEvent('cs:layout'));
  }

  /* --------------------------------------------------- default positions */

  function measureDashboardLayout() {
    const board = document.querySelector('.board');
    if (!board) return [];
    const saved = readLayout();
    clearDashboardLayout();
    void board.offsetHeight;
    const m = metrics(board.clientWidth);
    const origin = board.getBoundingClientRect();
    const rows = [];
    CARDS.forEach((card) => {
      const el = document.querySelector(cardSelector(card.id));
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const key = Math.round((rect.top - origin.top) / STEP);
      let row = rows.filter((entry) => entry.key === key)[0];
      if (!row) {
        row = { key: key, top: rect.top - origin.top, cards: [] };
        rows.push(row);
      }
      row.cards.push({ id: card.id, left: rect.left - origin.left, width: rect.width, height: rect.height });
    });
    rows.sort((a, b) => a.top - b.top);
    const items = [];
    let cursor = 0;
    rows.forEach((row) => {
      const y = Math.max(row.key, cursor);
      let h = 0;
      row.cards.forEach((entry) => {
        h = Math.max(h, Math.ceil((entry.height + GAP) / STEP));
      });
      row.cards.forEach((entry) => {
        const x = clamp(Math.round(entry.left / m.colStep), 0, COLUMNS - 1);
        const w = clamp(Math.round((entry.width + GAP) / m.colStep), 2, COLUMNS - x);
        items.push({ id: entry.id, x: x, y: y, w: w, h: h });
        editor.mins[entry.id] = { w: Math.max(2, Math.round(w * 0.6)), h: Math.max(6, Math.round(h * 0.6)) };
      });
      cursor = y + h;
    });
    if (saved) applyDashboardLayout(saved);
    return items;
  }

  /* ---------------------------------------------------------- live cards */

  function captureViews() {
    editor.views.clear();
    editor.viewSizes.clear();
    CARDS.forEach((card) => {
      const source = document.querySelector(cardSelector(card.id));
      if (!source) return;
      const rect = source.getBoundingClientRect();
      const clone = source.cloneNode(true);
      clone.removeAttribute('id');
      Array.prototype.forEach.call(clone.querySelectorAll('[id]'), (node) => node.removeAttribute('id'));
      clone.setAttribute('aria-hidden', 'true');
      clone.setAttribute('inert', '');
      clone.classList.add('admin-view-card');
      clone.style.width = rect.width + 'px';
      clone.style.height = rect.height + 'px';
      editor.views.set(card.id, clone);
      editor.viewSizes.set(card.id, { width: rect.width, height: rect.height });
    });
  }

  /* ---------------------------------------------------------------- gate */

  function sha256Hex(text) {
    return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then((buffer) =>
      Array.prototype.map.call(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, '0')).join('')
    );
  }

  function sameHash(a, b) {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let index = 0; index < a.length; index += 1) diff |= a.charCodeAt(index) ^ b.charCodeAt(index);
    return diff === 0;
  }

  function mountGate() {
    const gate = document.createElement('div');
    gate.className = 'admin-gate';
    gate.innerHTML =
      '<form class="admin-gate-card" id="adminGateForm">' +
      '<span class="admin-eyebrow">ADMIN</span>' +
      '<h2>管理员验证</h2>' +
      '<p class="admin-gate-sub">输入密码进入布局编辑器。每次进入都需要验证；这里只保存密码的 SHA-256 摘要，不保存明文。</p>' +
      '<label class="admin-field"><span>密码</span>' +
      '<input id="adminPass" type="password" autocomplete="current-password" spellcheck="false" required></label>' +
      '<p class="admin-error" id="adminError" role="alert" hidden>密码不正确，请重试。</p>' +
      '<div class="admin-gate-actions">' +
      '<button type="button" class="admin-btn" id="adminCancel">返回看板</button>' +
      '<button type="submit" class="admin-btn admin-btn--primary" id="adminSubmit">进入</button>' +
      '</div>' +
      '</form>';
    document.body.appendChild(gate);
    document.body.classList.add('is-admin');

    const form = gate.querySelector('#adminGateForm');
    const input = gate.querySelector('#adminPass');
    const error = gate.querySelector('#adminError');
    const submit = gate.querySelector('#adminSubmit');

    const dismiss = () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('is-admin');
      gate.remove();
    };
    const onKey = (event) => {
      if (event.key === 'Escape') dismiss();
    };
    document.addEventListener('keydown', onKey);
    gate.querySelector('#adminCancel').addEventListener('click', dismiss);

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!window.crypto || !window.crypto.subtle) {
        error.textContent = '当前环境不提供 Web Crypto，请通过 file:// 或 localhost 打开管理界面。';
        error.hidden = false;
        return;
      }
      const value = input.value;
      input.value = '';
      submit.disabled = true;
      sha256Hex(value)
        .then((digest) => {
          if (sameHash(digest, PASSWORD_HASH)) {
            dismiss();
            openEditor();
            return null;
          }
          return new Promise((resolve) => setTimeout(resolve, 420)).then(() => {
            error.hidden = false;
            gate.classList.remove('is-shaking');
            void gate.offsetWidth;
            gate.classList.add('is-shaking');
            input.focus();
          });
        })
        .catch(() => {
          error.textContent = '验证失败，请重试。';
          error.hidden = false;
        })
        .then(() => { submit.disabled = false; });
    });

    requestAnimationFrame(() => input.focus());
  }

  /* -------------------------------------------------------------- editor */

  function openEditor() {
    const defaults = measureDashboardLayout();
    editor.items = cloneItems(readLayout() || defaults);
    editor.history = [];
    editor.isDefault = false;

    const panel = document.createElement('div');
    panel.className = 'admin-panel';
    panel.innerHTML =
      '<div class="admin-bar">' +
      '<div class="admin-bar-title"><span class="admin-eyebrow">ADMIN</span><h2>布局编辑器</h2></div>' +
      '<div class="admin-bar-actions">' +
      '<label class="admin-toggle"><input type="checkbox" id="adminAutoFill"' + (editor.autoFill ? ' checked' : '') + '><span>自动补位</span></label>' +
      '<button type="button" class="admin-btn" id="adminUndo" disabled>撤销</button>' +
      '<button type="button" class="admin-btn" id="adminReset">重置到最初</button>' +
      '<span class="admin-zoom" role="group" aria-label="缩放">' +
      '<button type="button" class="admin-btn admin-btn--icon" data-zoom="out" aria-label="缩小">−</button>' +
      '<button type="button" class="admin-zoom-label" data-zoom="toggle" id="adminZoomLabel" title="在适应窗口与 100% 之间切换">100%</button>' +
      '<button type="button" class="admin-btn admin-btn--icon" data-zoom="in" aria-label="放大">+</button>' +
      '<button type="button" class="admin-btn" data-zoom="fit">适应</button>' +
      '</span>' +
      '<button type="button" class="admin-btn" id="adminExit">退出</button>' +
      '<button type="button" class="admin-btn admin-btn--primary" id="adminSave">保存并退出</button>' +
      '</div>' +
      '</div>' +
      '<div class="admin-stage"><div class="admin-canvas" id="adminCanvas"><div class="admin-board" id="adminBoard"></div></div></div>' +
      '<p class="admin-hint">拖动卡片移动；放大到 70% 以上后，拖动边角可以改变大小。位置吸附 12 栏网格，背后的网格线就是对齐参考。开启自动补位后，其余卡片会向上填补空位；关闭后可以留空。</p>';
    document.body.appendChild(panel);
    document.body.classList.add('is-admin');

    editor.panel = panel;
    editor.stage = panel.querySelector('.admin-stage');
    editor.wrap = panel.querySelector('#adminCanvas');
    editor.board = panel.querySelector('#adminBoard');
    editor.width = editorWidth();
    editor.board.style.width = editor.width + 'px';

    captureViews();
    buildTiles();
    bindEditor(panel);
    setZoom(fitZoom());

    document.addEventListener('keydown', onEditorKey);
    window.addEventListener('resize', onWindowResize);
  }

  function editorWidth() {
    const board = document.querySelector('.board');
    const stageWidth = editor.stage ? editor.stage.clientWidth - 48 : 1200;
    const dashboard = board ? board.clientWidth : 0;
    return Math.max(640, Math.min(stageWidth, dashboard || stageWidth));
  }

  function buildTiles() {
    if (!editor.board) return;
    editor.board.innerHTML = '';
    editor.tiles.clear();
    editor.items.forEach((item) => {
      const tile = document.createElement('div');
      tile.className = 'admin-tile';
      tile.dataset.card = item.id;
      tile.title = cardName(item.id);

      const view = document.createElement('div');
      view.className = 'admin-tile-view';
      const scale = document.createElement('div');
      scale.className = 'admin-tile-scale';
      const clone = editor.views.get(item.id);
      if (clone) scale.appendChild(clone);
      view.appendChild(scale);
      tile.appendChild(view);

      const label = document.createElement('span');
      label.className = 'admin-tile-label';
      label.innerHTML = '<span>' + escapeHtml(cardName(item.id)) + '</span><em>' + item.w + '×' + item.h + '</em>';
      tile.appendChild(label);
      tile.insertAdjacentHTML('beforeend', GRIPS);

      editor.board.appendChild(tile);
      editor.tiles.set(item.id, { tile: tile, scale: scale, label: label });
    });
    layoutTiles();
  }

  function layoutTiles() {
    if (!editor.board) return;
    const m = metrics();
    editor.board.style.setProperty('--col-step', m.colStep + 'px');
    editor.board.style.setProperty('--row-step', STEP + 'px');
    editor.items.forEach((item) => {
      const entry = editor.tiles.get(item.id);
      if (!entry) return;
      const box = tileBox(item);
      entry.tile.style.width = box.width + 'px';
      entry.tile.style.height = box.height + 'px';
      entry.tile.style.transform = 'translate(' + box.left + 'px,' + box.top + 'px)';
      const size = editor.viewSizes.get(item.id);
      if (size && size.width > 0) {
        entry.scale.style.transform = 'scale(' + (box.width / size.width).toFixed(4) + ')';
      }
      entry.label.querySelector('em').textContent = item.w + '×' + item.h;
    });
    editor.board.style.height = boardHeight() + 'px';
    setZoom(editor.zoom);
    updateToolbar();
  }

  function applyTile(item) {
    const entry = editor.tiles.get(item.id);
    if (!entry) return;
    const box = tileBox(item);
    entry.tile.style.width = box.width + 'px';
    entry.tile.style.height = box.height + 'px';
    entry.tile.style.transform = 'translate(' + box.left + 'px,' + box.top + 'px)';
    const size = editor.viewSizes.get(item.id);
    if (size && size.width > 0) {
      entry.scale.style.transform = 'scale(' + (box.width / size.width).toFixed(4) + ')';
    }
    entry.label.querySelector('em').textContent = item.w + '×' + item.h;
    editor.board.style.height = boardHeight() + 'px';
    setZoom(editor.zoom);
  }

  function setZoom(value) {
    editor.zoom = clamp(Math.round(value * 20) / 20, 0.2, 1.4);
    if (!editor.board || !editor.wrap) return;
    const m = metrics();
    editor.board.style.setProperty('--zoom', editor.zoom);
    editor.board.classList.toggle('is-zoomed-out', editor.zoom < 0.6);
    editor.board.style.transform = 'scale(' + editor.zoom + ')';
    editor.wrap.style.width = Math.round(editor.width * editor.zoom) + 'px';
    editor.wrap.style.height = Math.ceil(boardHeight() * editor.zoom) + 'px';
    editor.wrap.style.setProperty('--screen-col', (m.colStep * editor.zoom).toFixed(2) + 'px');
    editor.wrap.style.setProperty('--screen-row', (STEP * editor.zoom).toFixed(2) + 'px');
    editor.wrap.classList.toggle('is-dense', editor.zoom >= 0.5);
    if (editor.panel) editor.panel.classList.toggle('is-zoom-small', editor.zoom < 0.7);
    const label = editor.panel ? editor.panel.querySelector('#adminZoomLabel') : null;
    if (label) label.textContent = Math.round(editor.zoom * 100) + '%';
  }

  function fitZoom() {
    if (!editor.stage) return 1;
    const width = editor.stage.clientWidth - 48;
    const height = editor.stage.clientHeight - 48;
    return Math.min(width / editor.width, height / boardHeight(), 1);
  }

  function updateToolbar() {
    if (!editor.panel) return;
    const undo = editor.panel.querySelector('#adminUndo');
    if (undo) undo.disabled = editor.history.length === 0;
  }

  /* Re-renders the affected cards at their new grid size and swaps the live
     previews, so a resized card shows its real content, not a stretched clone. */
  function refreshViews(ids) {
    if (!editor.panel) return;
    if (window.innerWidth >= MIN_WIDTH) applyDashboardLayout(editor.items);
    const targets = ids && ids.length ? ids : CARDS.map((card) => card.id);
    targets.forEach((id) => {
      window.dispatchEvent(new CustomEvent('cs:render-card', { detail: { id: id } }));
    });
    captureViews();
    buildTiles();
  }

  function pushHistory() {
    editor.history.push({ items: cloneItems(editor.items), isDefault: editor.isDefault });
    if (editor.history.length > 50) editor.history.shift();
    updateToolbar();
  }

  function undo() {
    const entry = editor.history.pop();
    if (!entry) return;
    const sizesChanged = JSON.stringify(editor.items.map((item) => item.w + 'x' + item.h)) !==
      JSON.stringify(entry.items.map((item) => item.w + 'x' + item.h));
    editor.items = cloneItems(entry.items);
    editor.isDefault = entry.isDefault;
    if (sizesChanged) refreshViews();
    else layoutTiles();
  }

  function bindEditor(panel) {
    panel.querySelector('#adminAutoFill').addEventListener('change', (event) => {
      pushHistory();
      editor.autoFill = event.target.checked;
      if (editor.autoFill) {
        compactAll();
        editor.isDefault = false;
        layoutTiles();
      }
    });
    panel.querySelector('#adminUndo').addEventListener('click', undo);
    panel.querySelector('#adminReset').addEventListener('click', () => {
      pushHistory();
      editor.items = measureDashboardLayout();
      editor.isDefault = true;
      refreshViews();
    });
    panel.querySelector('#adminExit').addEventListener('click', () => closeEditor(false));
    panel.querySelector('#adminSave').addEventListener('click', saveAndExit);
    panel.querySelectorAll('[data-zoom]').forEach((button) => {
      button.addEventListener('click', () => {
        const action = button.dataset.zoom;
        if (action === 'in') setZoom(editor.zoom * 1.25);
        else if (action === 'out') setZoom(editor.zoom / 1.25);
        else if (action === 'toggle') setZoom(editor.zoom < 0.99 ? 1 : fitZoom());
        else setZoom(fitZoom());
      });
    });
    panel.addEventListener('pointerdown', onPointerDown);
    panel.addEventListener('pointermove', onPointerMove);
    panel.addEventListener('pointerup', onPointerUp);
    panel.addEventListener('pointercancel', onPointerUp);
  }

  function saveAndExit() {
    if (editor.isDefault) {
      clearLayout();
      clearDashboardLayout();
    } else {
      writeLayout(editor.items);
      applyDashboardLayout(editor.items);
    }
    window.dispatchEvent(new CustomEvent('cs:layout'));
    closeEditor(true);
  }

  function closeEditor(keepLayout) {
    if (editor.panel) editor.panel.remove();
    editor.panel = null;
    editor.board = null;
    editor.wrap = null;
    editor.stage = null;
    editor.drag = null;
    editor.tiles.clear();
    editor.views.clear();
    editor.viewSizes.clear();
    document.body.classList.remove('is-admin');
    document.removeEventListener('keydown', onEditorKey);
    window.removeEventListener('resize', onWindowResize);
    if (!keepLayout) restoreSavedLayout();
  }

  function onEditorKey(event) {
    if (event.key === 'Escape') closeEditor(false);
  }

  function onWindowResize() {
    if (!editor.board || !editor.stage) return;
    editor.width = editorWidth();
    editor.board.style.width = editor.width + 'px';
    layoutTiles();
  }

  /* ------------------------------------------------------------- gestures */

  function onPointerDown(event) {
    if (event.button !== 0) return;
    const tile = event.target.closest('.admin-tile');
    if (!tile || !editor.board.contains(tile)) return;
    const grip = event.target.closest('.admin-grip');
    const item = editor.items.filter((entry) => entry.id === tile.dataset.card)[0];
    if (!item) return;
    event.preventDefault();
    editor.drag = {
      id: item.id,
      tile: tile,
      grip: grip ? grip.dataset.dir : '',
      startX: event.clientX,
      startY: event.clientY,
      orig: { x: item.x, y: item.y, w: item.w, h: item.h },
      snapshot: cloneItems(editor.items),
      colStep: metrics().colStep * editor.zoom,
      rowStep: STEP * editor.zoom
    };
    editor.wrap.setPointerCapture(event.pointerId);
    tile.classList.add(grip ? 'is-resizing' : 'is-dragging');
    tile.classList.add('is-active');
    event.stopPropagation();
  }

  function onPointerMove(event) {
    const drag = editor.drag;
    if (!drag) return;
    const item = editor.items.filter((entry) => entry.id === drag.id)[0];
    if (!item) return;
    const gapX = Math.round((event.clientX - drag.startX) / drag.colStep);
    const gapY = Math.round((event.clientY - drag.startY) / drag.rowStep);
    const min = minSize(item);
    const next = { x: drag.orig.x, y: drag.orig.y, w: drag.orig.w, h: drag.orig.h };

    if (!drag.grip) {
      next.x = clamp(drag.orig.x + gapX, 0, COLUMNS - drag.orig.w);
      next.y = Math.max(0, drag.orig.y + gapY);
    } else {
      const dir = drag.grip;
      if (dir.indexOf('e') !== -1) next.w = clamp(drag.orig.w + gapX, min.w, COLUMNS - drag.orig.x);
      if (dir.indexOf('s') !== -1) next.h = Math.max(min.h, drag.orig.h + gapY);
      if (dir.indexOf('w') !== -1) {
        next.x = clamp(drag.orig.x + gapX, 0, drag.orig.x + drag.orig.w - min.w);
        next.w = drag.orig.w + (drag.orig.x - next.x);
      }
      if (dir.indexOf('n') !== -1) {
        next.y = clamp(drag.orig.y + gapY, 0, drag.orig.y + drag.orig.h - min.h);
        next.h = drag.orig.h + (drag.orig.y - next.y);
      }
    }

    item.x = next.x;
    item.y = next.y;
    item.w = next.w;
    item.h = next.h;
    applyTile(item);
  }

  function onPointerUp() {
    const drag = editor.drag;
    if (!drag) return;
    editor.drag = null;
    if (drag.tile) drag.tile.classList.remove('is-dragging', 'is-resizing', 'is-active');
    const changed = JSON.stringify(drag.snapshot) !== JSON.stringify(editor.items);
    if (changed) {
      editor.history.push({ items: drag.snapshot, isDefault: editor.isDefault });
      if (editor.history.length > 50) editor.history.shift();
      editor.isDefault = false;
    }
    settle(drag.id);
    if (drag.grip) refreshViews([drag.id]);
  }

  function settle(id) {
    const moved = editor.items.filter((entry) => entry.id === id)[0];
    if (!moved) return;
    editor.items.forEach((entry) => {
      if (entry.id !== id && overlaps(moved, entry)) entry.y = moved.y + moved.h;
    });
    if (editor.autoFill) compactAround(id);
    layoutTiles();
  }

  function compactAround(anchorId) {
    const anchor = editor.items.filter((entry) => entry.id === anchorId)[0];
    const placed = anchor ? [anchor] : [];
    editor.items
      .filter((entry) => entry.id !== anchorId)
      .sort((a, b) => a.y - b.y || a.x - b.x)
      .forEach((item) => {
        let y = 0;
        let guard = 0;
        while (placed.some((other) => overlaps({ id: item.id, x: item.x, y: y, w: item.w, h: item.h }, other)) && guard < 400) {
          y += 1;
          guard += 1;
        }
        item.y = y;
        placed.push(item);
      });
  }

  function compactAll() {
    const placed = [];
    editor.items
      .slice()
      .sort((a, b) => a.y - b.y || a.x - b.x)
      .forEach((item) => {
        let y = 0;
        let guard = 0;
        while (placed.some((other) => overlaps({ id: item.id, x: item.x, y: y, w: item.w, h: item.h }, other)) && guard < 400) {
          y += 1;
          guard += 1;
        }
        item.y = y;
        placed.push(item);
      });
  }

  /* ------------------------------------------------ filter-driven sizing */

  function compactItems(items) {
    const placed = [];
    items
      .slice()
      .sort((a, b) => a.y - b.y || a.x - b.x)
      .forEach((item) => {
        let y = 0;
        let guard = 0;
        while (placed.some((other) => overlaps({ id: item.id, x: item.x, y: y, w: item.w, h: item.h }, other)) && guard < 400) {
          y += 1;
          guard += 1;
        }
        item.y = y;
        placed.push(item);
      });
  }

  function measureNaturalHeights(saved) {
    const board = document.querySelector('.board');
    if (!board) return [];
    const m = metrics(board.clientWidth);
    const probe = document.createElement('div');
    probe.className = 'layout-probe';
    document.body.appendChild(probe);
    const holders = saved.map((entry) => {
      const card = document.querySelector(cardSelector(entry.id));
      if (!card) return null;
      const width = Math.max(140, entry.w * m.colStep - GAP);
      const holder = document.createElement('div');
      holder.style.width = width + 'px';
      const clone = card.cloneNode(true);
      clone.removeAttribute('style');
      clone.style.width = '100%';
      Array.prototype.forEach.call(clone.querySelectorAll('[id]'), (node) => node.removeAttribute('id'));
      holder.appendChild(clone);
      probe.appendChild(holder);
      return { id: entry.id, clone: clone };
    }).filter(Boolean);
    // One layout pass for all probes.
    const heights = holders.map((entry) => ({ id: entry.id, height: entry.clone.getBoundingClientRect().height }));
    probe.remove();
    return heights;
  }

  function refitLayout(saved) {
    const heights = measureNaturalHeights(saved);
    if (!heights.length) return;
    const items = saved.map((entry) => ({ id: entry.id, x: entry.x, y: entry.y, w: entry.w, h: entry.h }));
    heights.forEach((entry) => {
      const item = items.filter((candidate) => candidate.id === entry.id)[0];
      if (!item) return;
      item.h = clamp(Math.ceil((entry.height + GAP) / STEP), 6, 90);
    });
    compactItems(items);
    applyDashboardLayout(items);
  }

  let layoutSignature = '';

  function onRendered(event) {
    const detail = event.detail || {};
    if (detail.signature === layoutSignature) return;
    layoutSignature = detail.signature;
    if (editor.panel) return;
    const board = document.querySelector('.board');
    const saved = readLayout();
    if (!board || !saved) return;
    if (!detail.filtered) {
      applyDashboardLayout(saved);
      return;
    }
    if (board.dataset.layout !== 'custom') return;
    refitLayout(saved);
  }

  /* ----------------------------------------------------------- bootstrap */

  function isAdminRoute() {
    const path = location.pathname.replace(/\\/g, '/').replace(/\/+$/, '');
    if (/(^|\/)admin$/i.test(path)) return true;
    const hash = (location.hash || '').replace(/^#\/?/, '').toLowerCase();
    if (hash === 'admin') return true;
    return /(?:^|[?&])admin(?:=[^&]*)?(?:&|$)/.test(location.search || '');
  }

  function syncLayoutToViewport() {
    if (editor.panel) return;
    const board = document.querySelector('.board');
    if (!board) return;
    const saved = readLayout();
    if (saved && window.innerWidth >= MIN_WIDTH && !board.dataset.layout) {
      applyDashboardLayout(saved);
      window.dispatchEvent(new CustomEvent('cs:layout'));
    } else if ((!saved || window.innerWidth < MIN_WIDTH) && board.dataset.layout) {
      clearDashboardLayout();
      window.dispatchEvent(new CustomEvent('cs:layout'));
    }
  }

  function start() {
    const saved = readLayout();
    if (saved && applyDashboardLayout(saved)) {
      window.dispatchEvent(new CustomEvent('cs:layout'));
    }
    window.addEventListener('resize', syncLayoutToViewport);
    window.addEventListener('cs:rendered', onRendered);
    if (isAdminRoute()) mountGate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
