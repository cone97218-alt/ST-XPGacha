import { host, notify } from './host.js';

const DB_NAME = 'st_xpgacha_user_db';
const DB_STORE = 'kv';
const STATE_KEY = 'user_state_v1';

const defaultState = {
  customCategories: [],
  deletedCategories: [],
  customTags: [],
  deletedTagKeys: [],
  selected: [],
  drawCount: 5,
  activeCat: '人设',
};

let userState = { ...defaultState };
let initialized = false;

function openDB() {
  return new Promise((resolve, reject) => {
    try {
      const idb = host.indexedDB || window.indexedDB;
      if (!idb) return reject(new Error('IndexedDB unavailable'));
      const req = idb.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(DB_STORE)) {
          req.result.createObjectStore(DB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (e) {
      reject(e);
    }
  });
}

async function loadFromIDB() {
  try {
    const db = await openDB();
    const val = await new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readonly');
      const req = tx.objectStore(DB_STORE).get(STATE_KEY);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    if (val && typeof val === 'object') {
      userState = {
        ...defaultState,
        ...val,
        customCategories: Array.isArray(val.customCategories) ? val.customCategories : [],
        deletedCategories: Array.isArray(val.deletedCategories) ? val.deletedCategories : [],
        customTags: Array.isArray(val.customTags) ? val.customTags : [],
        deletedTagKeys: Array.isArray(val.deletedTagKeys) ? val.deletedTagKeys : [],
        selected: Array.isArray(val.selected) ? val.selected : [],
      };
    }
  } catch {}
}

function saveToIDB() {
  openDB().then((db) => {
    const tx = db.transaction(DB_STORE, 'readwrite');
    tx.objectStore(DB_STORE).put(userState, STATE_KEY);
  }).catch(() => {});
}

export async function initStore() {
  if (initialized) return;
  await loadFromIDB();
  initialized = true;
}

function tagKey(c, z) {
  return `${c}::${String(z || '').trim().toLowerCase()}`;
}

export function getCategories() {
  const deleted = new Set(userState.deletedCategories);
  const all = [...BUILTIN_DATA.categories, ...userState.customCategories];
  const seen = new Set();
  return all.filter((c) => {
    if (!c || deleted.has(c) || seen.has(c)) return false;
    seen.add(c);
    return true;
  });
}

export function getActiveTags() {
  const delCats = new Set(userState.deletedCategories);
  const delTags = new Set(userState.deletedTagKeys);
  const result = [];
  const seen = new Set();

  const pushItem = (item, isCustom) => {
    if (!item || !item.c || !item.z || delCats.has(item.c)) return;
    const k = tagKey(item.c, item.z);
    if (delTags.has(k) || seen.has(k)) return;
    seen.add(k);
    result.push({
      c: item.c,
      z: item.z,
      j: item.j || '',
      e: item.e || '',
      d: item.d || '',
      custom: !!isCustom,
    });
  };

  for (const t of userState.customTags) pushItem(t, true);
  for (const t of BUILTIN_DATA.tags) pushItem(t, false);
  return result;
}

export function getTagsByCategory(cat) {
  return getActiveTags().filter((t) => t.c === cat);
}

export function drawRandomTags(catOrNull, count = 5) {
  const pool = catOrNull ? getTagsByCategory(catOrNull) : getActiveTags();
  if (!pool.length) return [];
  const n = Math.min(Math.max(1, Number(count) || 5), pool.length);
  // Fisher-Yates partial shuffle
  const copy = pool.slice();
  for (let i = copy.length - 1; i > 0 && copy.length - i <= n; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(copy.length - n);
}

export function getSelected() {
  return userState.selected;
}

export function isSelected(tag) {
  const k = tagKey(tag.c, tag.z);
  return userState.selected.some((s) => tagKey(s.c, s.z) === k);
}

export function toggleSelected(tag) {
  const k = tagKey(tag.c, tag.z);
  const idx = userState.selected.findIndex((s) => tagKey(s.c, s.z) === k);
  if (idx >= 0) {
    userState.selected.splice(idx, 1);
  } else {
    userState.selected.push({ c: tag.c, z: tag.z, j: tag.j || '', e: tag.e || '', d: tag.d || '' });
  }
  saveToIDB();
  return idx < 0;
}

export function addSelected(tag) {
  if (!isSelected(tag)) {
    userState.selected.push({ c: tag.c, z: tag.z, j: tag.j || '', e: tag.e || '', d: tag.d || '' });
    saveToIDB();
  }
}

export function removeSelected(idx) {
  if (idx >= 0 && idx < userState.selected.length) {
    userState.selected.splice(idx, 1);
    saveToIDB();
  }
}

export function clearSelected() {
  userState.selected = [];
  saveToIDB();
}

export function getActiveCat() {
  const cats = getCategories();
  if (cats.includes(userState.activeCat)) return userState.activeCat;
  return cats[0] || '';
}

export function setActiveCat(cat) {
  userState.activeCat = cat;
  saveToIDB();
}

export function getDrawCount() {
  return userState.drawCount || 5;
}

export function setDrawCount(n) {
  userState.drawCount = Math.min(20, Math.max(1, Number(n) || 5));
  saveToIDB();
}

export function addCustomCategory(name) {
  const clean = String(name || '').trim();
  if (!clean) return false;
  userState.deletedCategories = userState.deletedCategories.filter((c) => c !== clean);
  if (!BUILTIN_DATA.categories.includes(clean) && !userState.customCategories.includes(clean)) {
    userState.customCategories.push(clean);
  }
  userState.activeCat = clean;
  saveToIDB();
  return true;
}

export function deleteCategory(name) {
  if (BUILTIN_DATA.categories.includes(name)) {
    if (!userState.deletedCategories.includes(name)) userState.deletedCategories.push(name);
  }
  userState.customCategories = userState.customCategories.filter((c) => c !== name);
  userState.customTags = userState.customTags.filter((t) => t.c !== name);
  userState.selected = userState.selected.filter((s) => s.c !== name);
  saveToIDB();
}

export function addCustomTag({ c, z, d = '' }) {
  const cat = String(c || '').trim();
  const zh = String(z || '').trim();
  const intro = String(d || '').trim();
  if (!cat || !zh) return false;
  const k = tagKey(cat, zh);
  userState.deletedTagKeys = userState.deletedTagKeys.filter((x) => x !== k);
  userState.customTags = userState.customTags.filter((t) => tagKey(t.c, t.z) !== k);
  userState.customTags.unshift({ c: cat, z: zh, d: intro });
  saveToIDB();
  return true;
}

export function deleteTag(tag) {
  const k = tagKey(tag.c, tag.z);
  userState.customTags = userState.customTags.filter((t) => tagKey(t.c, t.z) !== k);
  if (!userState.deletedTagKeys.includes(k)) {
    userState.deletedTagKeys.push(k);
  }
  userState.selected = userState.selected.filter((s) => tagKey(s.c, s.z) !== k);
  saveToIDB();
}

export function exportCurrentLibrary() {
  const payload = {
    name: 'ST-XPGacha 灵感词库导出',
    exportedAt: new Date().toISOString(),
    categories: getCategories(),
    tags: getActiveTags(),
  };
  const jsonText = JSON.stringify(payload, null, 2);
  try {
    const blob = new host.Blob([jsonText], { type: 'application/json;charset=utf-8' });
    const url = host.URL.createObjectURL(blob);
    const a = host.document.createElement('a');
    a.href = url;
    a.download = `灵感词库_${new Date().toISOString().slice(0, 10)}.json`;
    host.document.body.appendChild(a);
    a.click();
    a.remove();
    host.setTimeout(() => { try { host.URL.revokeObjectURL(url); } catch {} }, 2000);
    notify('success', `已导出当前词库（共 ${payload.tags.length} 词）`);
  } catch {
    try {
      host.navigator.clipboard.writeText(jsonText);
      notify('info', '当前环境不支持直接下载，已将完整 JSON 复制到剪贴板');
    } catch {
      notify('error', '导出失败，请检查浏览器权限');
    }
  }
}
