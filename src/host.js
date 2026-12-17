export const host = (window.parent && window.parent !== window) ? window.parent : window;
export const doc = host.document;

export const RUNTIME_KEY = Symbol.for('st-xpgacha-runtime');

const AbortCtor = host.AbortController || window.AbortController;
export const runtimeAbort = new AbortCtor();

const cleanups = [];

export function onCleanup(fn) {
  if (typeof fn === 'function') cleanups.push(fn);
}

export function runPrevCleanup() {
  try {
    const prev = host[RUNTIME_KEY];
    if (typeof prev === 'function') prev();
  } catch (e) {
    console.warn('[ST-XPGacha] Prev cleanup error:', e);
  }
  host[RUNTIME_KEY] = () => {
    try { runtimeAbort.abort(); } catch {}
    for (let i = cleanups.length - 1; i >= 0; i--) {
      try { cleanups[i](); } catch {}
    }
  };
}

export function notify(type, msg) {
  try {
    if (host.toastr && typeof host.toastr[type] === 'function') {
      host.toastr[type](msg, '灵感词库');
    }
  } catch {}
}

export function stopBubble(el) {
  if (!el) return;
  ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach((evt) => {
    el.addEventListener(evt, (e) => e.stopPropagation(), { signal: runtimeAbort.signal });
  });
}
