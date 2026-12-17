import { host, notify, RUNTIME_KEY } from './host.js';

const REPO_OWNER = 'cone97218-alt';
const REPO_NAME = 'ST-XPGacha';
const BRANCH = 'main';
const BUNDLE_PATH = 'dist/st-xpgacha.bundle.js';
const VERSION_PATH = 'dist/version.json';
const IDB_NAME = 'st_xpgacha_loader_db';
const IDB_STORE = 'kv';

let reloadInFlight = false;

function fetchText(url, timeoutMs = 6500) {
  return new Promise((resolve, reject) => {
    let done = false;
    const timer = host.setTimeout(() => {
      if (done) return;
      done = true;
      reject(new Error('timeout'));
    }, timeoutMs);
    host.fetch(url, { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((text) => {
        if (done) return;
        done = true;
        host.clearTimeout(timer);
        resolve(text);
      })
      .catch((err) => {
        if (done) return;
        done = true;
        host.clearTimeout(timer);
        reject(err);
      });
  });
}

function firstFulfilled(promises) {
  return new Promise((resolve, reject) => {
    let pending = promises.length;
    let firstErr = null;
    if (!pending) return reject(new Error('empty'));
    promises.forEach((p) => {
      Promise.resolve(p).then(resolve, (err) => {
        if (!firstErr) firstErr = err;
        pending -= 1;
        if (pending === 0) reject(firstErr || new Error('all failed'));
      });
    });
  });
}

async function resolveSha() {
  try {
    const raw = await fetchText(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/commits/${BRANCH}`, 4000);
    const json = JSON.parse(raw);
    if (json && typeof json.sha === 'string' && json.sha.length >= 7) return json.sha;
  } catch {}
  return null;
}

function cdnUrls(relPath, ref) {
  const bust = ref === BRANCH ? `?t=${Date.now()}` : '';
  return [
    `https://fastly.jsdelivr.net/gh/${REPO_OWNER}/${REPO_NAME}@${ref}/${relPath}${bust}`,
    `https://gcore.jsdelivr.net/gh/${REPO_OWNER}/${REPO_NAME}@${ref}/${relPath}${bust}`,
    `https://testingcf.jsdelivr.net/gh/${REPO_OWNER}/${REPO_NAME}@${ref}/${relPath}${bust}`,
    `https://cdn.jsdelivr.net/gh/${REPO_OWNER}/${REPO_NAME}@${ref}/${relPath}${bust}`,
    `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${ref}/${relPath}${bust}`,
  ];
}

async function fetchRemote(relPath, sha) {
  if (sha) {
    return firstFulfilled(cdnUrls(relPath, sha).map((u) => fetchText(u, 6500)));
  }
  try {
    return await fetchText(`https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/${relPath}?t=${Date.now()}`, 4500);
  } catch {
    return firstFulfilled(cdnUrls(relPath, BRANCH).slice(0, 4).map((u) => fetchText(u, 6500)));
  }
}

async function saveLoaderCache(code, hash) {
  try {
    const idb = host.indexedDB || window.indexedDB;
    const db = await new Promise((resolve, reject) => {
      const req = idb.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(IDB_STORE)) req.result.createObjectStore(IDB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(code, 'loader_bundle_code');
      tx.objectStore(IDB_STORE).put(hash, 'loader_bundle_hash');
      tx.oncomplete = resolve;
      tx.onerror = resolve;
    });
  } catch {}
  try { host.localStorage?.setItem('st_xpgacha_loader_hash', hash); } catch {}
}

export async function reloadNow(wasOpen = true) {
  if (reloadInFlight) return;
  reloadInFlight = true;
  try {
    const sha = await resolveSha();
    const ver = JSON.parse(await fetchRemote(VERSION_PATH, sha));
    const remoteHash = String(ver?.buildHash || '');
    if (remoteHash && remoteHash === BUILD_HASH) {
      notify('info', `已是最新版本 (${BUILD_HASH})`);
      return;
    }
    const code = await fetchRemote(BUNDLE_PATH, sha);
    if (!code || !code.includes('STXPGacha')) throw new Error('远端脚本异常');
    await saveLoaderCache(code, remoteHash);
    if (typeof host[RUNTIME_KEY] === 'function') host[RUNTIME_KEY]();
    const fn = new Function(code);
    fn();
    if (wasOpen && host.STXPGacha?.open) host.STXPGacha.open();
    notify('success', `已热更新至 ${remoteHash}`);
  } catch (err) {
    notify('error', `热更新失败：${err?.message || err}`);
  } finally {
    reloadInFlight = false;
  }
}
