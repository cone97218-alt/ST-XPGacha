import { host, doc, notify, stopBubble, onCleanup, runtimeAbort } from '../host.js';
import {
  initStore, getCategories, getTagsByCategory, getActiveTags, drawRandomTags,
  getSelected, isSelected, toggleSelected, addSelected, removeSelected, clearSelected,
  getActiveCat, setActiveCat, getDrawCount, setDrawCount,
  addCustomCategory, deleteCategory, addCustomTag, deleteTag, exportCurrentLibrary,
} from '../store.js';
import { reloadNow } from '../hot-reload.js';
import { ICONS } from './icons.js';
import { PANEL_CSS } from './styles.js';
import { openConfirmDialog, openAddCategoryDialog, openAddTagDialog } from './modal-dialogs.js';

let rootEl = null;
let modalEl = null;
let styleEl = null;
let isOpen = false;
let isEditing = false;
let searchQuery = '';
let drawnTags = [];
let activeNoteTag = null;

// DOM refs
let countBadgeEl, numInputEl, searchInputEl, searchClearEl, tabsEl;
let drawStripEl, drawListEl, gridEl, noteBarEl, selectedWrapEl, editBtnEl;

function ensureStyle() {
  if (styleEl && styleEl.isConnected) return;
  styleEl = doc.createElement('style');
  styleEl.id = 'st-xpgacha-style';
  styleEl.textContent = PANEL_CSS;
  doc.head.appendChild(styleEl);
  onCleanup(() => { try { styleEl?.remove(); } catch {} });
}

function makeIconBtn(svg, title, cls = '') {
  const btn = doc.createElement('button');
  btn.type = 'button';
  btn.className = `xpg-icon-btn ${cls}`.trim();
  btn.innerHTML = svg;
  btn.title = title;
  btn.setAttribute('aria-label', title);
  return btn;
}

function showNote(tag) {
  activeNoteTag = tag;
  if (!noteBarEl) return;
  if (!tag) {
    noteBarEl.classList.remove('is-visible');
    noteBarEl.innerHTML = '';
    return;
  }
  const parts = [];
  if (tag.d) parts.push(tag.d);
  if (tag.j && tag.j !== tag.z) parts.push(`日: ${tag.j}`);
  if (tag.e && tag.e !== tag.z) parts.push(`英: ${tag.e}`);
  if (!parts.length) {
    noteBarEl.classList.remove('is-visible');
    noteBarEl.innerHTML = '';
    return;
  }
  noteBarEl.innerHTML = '';
  const titleSpan = doc.createElement('span');
  titleSpan.className = 'xpg-note-title';
  titleSpan.textContent = tag.z;
  const textNode = doc.createTextNode(parts.join(' · '));
  noteBarEl.append(titleSpan, textNode);
  noteBarEl.classList.add('is-visible');
}

function renderTabs() {
  const cats = getCategories();
  const active = getActiveCat();
  tabsEl.innerHTML = '';

  cats.forEach((c) => {
    const tab = doc.createElement('button');
    tab.type = 'button';
    tab.className = `xpg-tab ${c === active && !searchQuery ? 'is-active' : ''}`.trim();
    const label = doc.createElement('span');
    label.textContent = c;
    tab.appendChild(label);

    const del = doc.createElement('span');
    del.className = 'xpg-tab-del';
    del.textContent = '×';
    del.title = '删除分类';
    del.addEventListener('click', async (e) => {
      e.stopPropagation();
      const ok = await openConfirmDialog(modalEl, {
        title: '删除分类',
        message: `确定删除「${c}」分类及其下词条吗？`,
        danger: true,
      });
      if (!ok) return;
      deleteCategory(c);
      renderAll();
    });
    tab.appendChild(del);

    tab.addEventListener('click', () => {
      setActiveCat(c);
      if (searchQuery) {
        searchQuery = '';
        searchInputEl.value = '';
        searchClearEl.classList.remove('is-visible');
      }
      renderTabs();
      renderGrid();
    });
    tabsEl.appendChild(tab);
  });

  const addTab = doc.createElement('button');
  addTab.type = 'button';
  addTab.className = 'xpg-tab xpg-tab-add';
  addTab.innerHTML = ICONS.plus;
  addTab.title = '新增分类';
  addTab.addEventListener('click', async () => {
    const name = await openAddCategoryDialog(modalEl);
    if (!name) return;
    addCustomCategory(name);
    renderAll();
  });
  tabsEl.appendChild(addTab);
}

function renderDrawStrip() {
  drawListEl.innerHTML = '';
  if (!drawnTags.length) {
    drawStripEl.classList.remove('is-visible');
    return;
  }
  drawStripEl.classList.add('is-visible');
  drawnTags.forEach((tag) => {
    const chip = doc.createElement('button');
    chip.type = 'button';
    chip.className = `xpg-tag is-drawn ${isSelected(tag) ? 'is-selected' : ''}`.trim();
    chip.textContent = tag.z;
    if (tag.d || tag.j || tag.e) {
      const dot = doc.createElement('span');
      dot.className = 'xpg-tag-dot';
      chip.appendChild(dot);
    }
    chip.addEventListener('click', () => {
      showNote(tag);
      toggleSelected(tag);
      renderDrawStrip();
      renderGrid();
      renderSelected();
    });
    drawListEl.appendChild(chip);
  });
}

function renderGrid() {
  const q = searchQuery.trim().toLowerCase();
  const list = q
    ? getActiveTags().filter((t) =>
        t.z.toLowerCase().includes(q) ||
        t.j.toLowerCase().includes(q) ||
        t.e.toLowerCase().includes(q) ||
        t.d.toLowerCase().includes(q)
      )
    : getTagsByCategory(getActiveCat());

  countBadgeEl.textContent = `${getActiveTags().length}`;
  gridEl.innerHTML = '';

  if (isEditing) {
    const addPill = doc.createElement('button');
    addPill.type = 'button';
    addPill.className = 'xpg-tag xpg-tag-add';
    addPill.innerHTML = `${ICONS.plus}<span>新增词条</span>`;
    addPill.addEventListener('click', async () => {
      const res = await openAddTagDialog(modalEl, getCategories(), getActiveCat());
      if (!res) return;
      addCustomTag(res);
      setActiveCat(res.c);
      renderAll();
      notify('success', `已添加「${res.z}」`);
    });
    gridEl.appendChild(addPill);
  }

  if (!list.length) {
    const empty = doc.createElement('div');
    empty.className = 'xpg-empty';
    empty.textContent = q ? '没有匹配的词条' : '当前分类暂无词条';
    gridEl.appendChild(empty);
    return;
  }

  const frag = doc.createDocumentFragment();
  list.forEach((tag) => {
    const btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = `xpg-tag ${isSelected(tag) ? 'is-selected' : ''}`.trim();

    const txt = doc.createElement('span');
    txt.textContent = tag.z;
    btn.appendChild(txt);

    if (tag.d || tag.j || tag.e) {
      const dot = doc.createElement('span');
      dot.className = 'xpg-tag-dot';
      btn.appendChild(dot);
    }

    const del = doc.createElement('span');
    del.className = 'xpg-tag-del';
    del.textContent = '×';
    del.title = '删除词条';
    del.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteTag(tag);
      drawnTags = drawnTags.filter((d) => !(d.c === tag.c && d.z === tag.z));
      if (activeNoteTag && activeNoteTag.z === tag.z) showNote(null);
      renderAll();
    });
    btn.appendChild(del);

    btn.addEventListener('click', () => {
      showNote(tag);
      toggleSelected(tag);
      btn.classList.toggle('is-selected', isSelected(tag));
      renderDrawStrip();
      renderSelected();
    });
    frag.appendChild(btn);
  });
  gridEl.appendChild(frag);
}

function renderSelected() {
  const sel = getSelected();
  selectedWrapEl.innerHTML = '';
  if (!sel.length) {
    const empty = doc.createElement('span');
    empty.className = 'xpg-selected-empty';
    empty.textContent = '点击上方标签加入备选框';
    selectedWrapEl.appendChild(empty);
    return;
  }
  sel.forEach((tag, idx) => {
    const chip = doc.createElement('button');
    chip.type = 'button';
    chip.className = 'xpg-sel-chip';
    const label = doc.createElement('span');
    label.textContent = tag.z;
    const x = doc.createElement('span');
    x.className = 'xpg-sel-x';
    x.textContent = '×';
    chip.append(label, x);
    chip.addEventListener('click', () => {
      removeSelected(idx);
      renderDrawStrip();
      renderGrid();
      renderSelected();
    });
    selectedWrapEl.appendChild(chip);
  });
}

function renderAll() {
  renderTabs();
  renderDrawStrip();
  renderGrid();
  renderSelected();
}

function buildPanel() {
  if (rootEl && rootEl.isConnected) return;
  ensureStyle();

  rootEl = doc.createElement('div');
  rootEl.id = 'st-xpgacha-root';
  stopBubble(rootEl);

  modalEl = doc.createElement('div');
  modalEl.className = 'xpg-modal';
  stopBubble(modalEl);

  // Header
  const header = doc.createElement('div');
  header.className = 'xpg-header';

  const titleWrap = doc.createElement('div');
  titleWrap.className = 'xpg-title-wrap';
  const title = doc.createElement('span');
  title.className = 'xpg-title';
  title.textContent = '灵感词库';
  countBadgeEl = doc.createElement('span');
  countBadgeEl.className = 'xpg-count-badge';
  titleWrap.append(title, countBadgeEl);

  const toolbar = doc.createElement('div');
  toolbar.className = 'xpg-toolbar';

  numInputEl = doc.createElement('input');
  numInputEl.type = 'number';
  numInputEl.inputMode = 'numeric';
  numInputEl.min = '1';
  numInputEl.max = '20';
  numInputEl.className = 'xpg-num-input';
  numInputEl.title = '每次抽取数量';
  numInputEl.value = String(getDrawCount());
  numInputEl.addEventListener('change', () => {
    setDrawCount(numInputEl.value);
    numInputEl.value = String(getDrawCount());
  });

  const btnDiceAll = makeIconBtn(ICONS.diceAll, '全库随机抽');
  btnDiceAll.addEventListener('click', () => {
    drawnTags = drawRandomTags(null, getDrawCount());
    renderDrawStrip();
  });

  const btnDiceOne = makeIconBtn(ICONS.diceOne, '当前分类随机抽');
  btnDiceOne.addEventListener('click', () => {
    drawnTags = drawRandomTags(getActiveCat(), getDrawCount());
    renderDrawStrip();
  });

  editBtnEl = makeIconBtn(ICONS.edit, '编辑词库（新增/删除）');
  editBtnEl.addEventListener('click', () => {
    isEditing = !isEditing;
    editBtnEl.classList.toggle('is-active', isEditing);
    modalEl.classList.toggle('is-editing', isEditing);
    renderGrid();
  });

  const btnExport = makeIconBtn(ICONS.export, '导出当前词库 (JSON)');
  btnExport.addEventListener('click', () => exportCurrentLibrary());

  const btnRefresh = makeIconBtn(ICONS.refresh, '检查热更新');
  btnRefresh.addEventListener('click', () => reloadNow(true));

  const btnClose = makeIconBtn(ICONS.close, '关闭');
  btnClose.addEventListener('click', () => closePanel());

  toolbar.append(numInputEl, btnDiceAll, btnDiceOne, editBtnEl, btnExport, btnRefresh, btnClose);
  header.append(titleWrap, toolbar);

  // Controls (Search + Tabs)
  const controls = doc.createElement('div');
  controls.className = 'xpg-controls';

  const searchWrap = doc.createElement('div');
  searchWrap.className = 'xpg-search-wrap';
  const sIcon = doc.createElement('span');
  sIcon.className = 'xpg-search-icon';
  sIcon.innerHTML = ICONS.search;
  searchInputEl = doc.createElement('input');
  searchInputEl.className = 'xpg-search-input';
  searchInputEl.placeholder = '搜索中文 / 日文 / 英文 / 释义...';
  searchClearEl = doc.createElement('button');
  searchClearEl.type = 'button';
  searchClearEl.className = 'xpg-search-clear';
  searchClearEl.innerHTML = ICONS.close;
  searchClearEl.addEventListener('click', () => {
    searchQuery = '';
    searchInputEl.value = '';
    searchClearEl.classList.remove('is-visible');
    renderTabs();
    renderGrid();
  });
  searchInputEl.addEventListener('input', () => {
    searchQuery = searchInputEl.value;
    searchClearEl.classList.toggle('is-visible', !!searchQuery.trim());
    renderTabs();
    renderGrid();
  });
  searchWrap.append(sIcon, searchInputEl, searchClearEl);

  tabsEl = doc.createElement('div');
  tabsEl.className = 'xpg-tabs';
  controls.append(searchWrap, tabsEl);

  // Draw Strip
  drawStripEl = doc.createElement('div');
  drawStripEl.className = 'xpg-draw-strip';
  drawListEl = doc.createElement('div');
  drawListEl.className = 'xpg-draw-list';
  const dismissDrawBtn = makeIconBtn(ICONS.close, '收起抽选区');
  dismissDrawBtn.style.width = '28px';
  dismissDrawBtn.style.height = '28px';
  dismissDrawBtn.addEventListener('click', () => {
    drawnTags = [];
    renderDrawStrip();
  });
  drawStripEl.append(drawListEl, dismissDrawBtn);

  // Body (Tag Grid)
  const body = doc.createElement('div');
  body.className = 'xpg-body';
  gridEl = doc.createElement('div');
  gridEl.className = 'xpg-tag-grid';
  body.appendChild(gridEl);

  // Note Bar
  noteBarEl = doc.createElement('div');
  noteBarEl.className = 'xpg-note-bar';

  // Footer (Selected Tray + Output Icon Buttons)
  const footer = doc.createElement('div');
  footer.className = 'xpg-footer';
  selectedWrapEl = doc.createElement('div');
  selectedWrapEl.className = 'xpg-selected-wrap';

  const footerActions = doc.createElement('div');
  footerActions.className = 'xpg-footer-actions';

  const btnClear = makeIconBtn(ICONS.trash, '清空已选');
  btnClear.addEventListener('click', () => {
    clearSelected();
    renderDrawStrip();
    renderGrid();
    renderSelected();
  });

  const btnCopy = makeIconBtn(ICONS.copy, '一键复制');
  btnCopy.addEventListener('click', async () => {
    const sel = getSelected();
    if (!sel.length) return notify('info', '请先点击选择标签');
    const text = sel.map((s) => s.z).join('，');
    try {
      await host.navigator.clipboard.writeText(text);
      notify('success', `已复制 ${sel.length} 个标签`);
    } catch {
      notify('error', '复制失败，请检查剪贴板权限');
    }
  });

  const btnInsert = makeIconBtn(ICONS.insert, '填入输入框（不发送）', 'is-primary');
  btnInsert.addEventListener('click', () => {
    const sel = getSelected();
    if (!sel.length) return notify('info', '请先点击选择标签');
    const text = sel.map((s) => s.z).join('，');
    const textarea = doc.getElementById('send_textarea');
    if (!textarea) return notify('error', '未找到酒馆输入框');
    const cur = textarea.value || '';
    const sep = cur && !cur.endsWith(' ') && !cur.endsWith('\n') && !cur.endsWith('，') ? '，' : '';
    textarea.value = cur + sep + text;
    textarea.dispatchEvent(new host.Event('input', { bubbles: true }));
    textarea.focus();
    closePanel();
    notify('success', '已填入输入框');
  });

  footerActions.append(btnClear, btnCopy, btnInsert);
  footer.append(selectedWrapEl, footerActions);

  modalEl.append(header, controls, drawStripEl, body, noteBarEl, footer);
  rootEl.appendChild(modalEl);
  doc.body.appendChild(rootEl);

  rootEl.addEventListener('click', (e) => {
    if (e.target === rootEl) closePanel();
  }, { signal: runtimeAbort.signal });

  doc.addEventListener('keydown', (e) => {
    if (isOpen && e.key === 'Escape') {
      const sub = modalEl.querySelector('.xpg-subdialog-backdrop');
      if (sub) sub.remove();
      else closePanel();
    }
  }, { signal: runtimeAbort.signal });

  onCleanup(() => {
    try { rootEl?.remove(); } catch {}
    rootEl = null;
    modalEl = null;
  });
}

export async function openPanel() {
  await initStore();
  buildPanel();
  renderAll();
  void rootEl.offsetWidth;
  rootEl.classList.add('is-open');
  isOpen = true;
}

export function closePanel() {
  if (!rootEl) return;
  rootEl.classList.remove('is-open');
  isOpen = false;
}
