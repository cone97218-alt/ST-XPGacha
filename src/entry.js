import { doc, notify, onCleanup, runtimeAbort } from './host.js';
import { openPanel } from './ui/panel.js';

const ENTRY_ID = 'st_xpgacha_magic_entry';

function injectMagicEntry() {
  const menu = doc.getElementById('extensionsMenu');
  if (!menu) return false;
  if (doc.getElementById(ENTRY_ID)) return true;

  const item = doc.createElement('div');
  item.id = ENTRY_ID;
  item.className = 'list-group-item flex-container flexGap5 interactable';
  item.tabIndex = 0;

  const icon = doc.createElement('i');
  icon.className = 'fa-solid fa-fw fa-tags';

  const label = doc.createElement('span');
  label.textContent = '灵感词库';

  item.append(icon, label);
  item.addEventListener('click', (e) => {
    e.stopPropagation();
    openPanel().catch((err) => {
      console.error('[ST-XPGacha] openPanel error:', err);
      notify('error', `打开失败：${err?.message || err}`);
    });
  }, { signal: runtimeAbort.signal });

  menu.appendChild(item);
  onCleanup(() => { try { doc.getElementById(ENTRY_ID)?.remove(); } catch {} });
  return true;
}

export function mountEntry() {
  if (injectMagicEntry()) return;
  const obs = new MutationObserver(() => {
    if (injectMagicEntry()) obs.disconnect();
  });
  obs.observe(doc.body, { childList: true, subtree: true });
  onCleanup(() => { try { obs.disconnect(); } catch {} });
}
