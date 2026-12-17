import { host, runPrevCleanup } from './host.js';
import { reloadNow } from './hot-reload.js';
import { mountEntry } from './entry.js';
import { openPanel, closePanel } from './ui/panel.js';

runPrevCleanup();

host.STXPGacha = {
  buildHash: BUILD_HASH,
  open: openPanel,
  close: closePanel,
  reloadNow,
};

mountEntry();
