import { doc, stopBubble, runtimeAbort } from '../host.js';

function createDialog(modalEl, titleText) {
  const backdrop = doc.createElement('div');
  backdrop.className = 'xpg-subdialog-backdrop';
  stopBubble(backdrop);

  const box = doc.createElement('div');
  box.className = 'xpg-subdialog';
  stopBubble(box);

  const title = doc.createElement('div');
  title.className = 'xpg-subdialog-title';
  title.textContent = titleText;
  box.appendChild(title);

  backdrop.appendChild(box);
  modalEl.appendChild(backdrop);

  const close = () => {
    try { backdrop.remove(); } catch {}
  };

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  }, { signal: runtimeAbort.signal });

  return { backdrop, box, close };
}

export function openConfirmDialog(modalEl, { title, message, danger = false }) {
  return new Promise((resolve) => {
    const { box, close } = createDialog(modalEl, title);
    const p = doc.createElement('div');
    p.style.fontSize = '13px';
    p.style.opacity = '0.85';
    p.textContent = message;
    box.appendChild(p);

    const btns = doc.createElement('div');
    btns.className = 'xpg-subdialog-btns';

    const cancelBtn = doc.createElement('button');
    cancelBtn.className = 'xpg-btn';
    cancelBtn.type = 'button';
    cancelBtn.textContent = '取消';
    cancelBtn.onclick = () => { close(); resolve(false); };

    const okBtn = doc.createElement('button');
    okBtn.className = `xpg-btn ${danger ? 'is-danger' : 'is-primary'}`;
    okBtn.type = 'button';
    okBtn.textContent = '确定';
    okBtn.onclick = () => { close(); resolve(true); };

    btns.append(cancelBtn, okBtn);
    box.appendChild(btns);
  });
}

export function openAddCategoryDialog(modalEl) {
  return new Promise((resolve) => {
    const { box, close } = createDialog(modalEl, '新增分类');
    const field = doc.createElement('div');
    field.className = 'xpg-field';
    const input = doc.createElement('input');
    input.className = 'xpg-input';
    input.placeholder = '输入分类短名称（如：道具）';
    field.appendChild(input);
    box.appendChild(field);

    const btns = doc.createElement('div');
    btns.className = 'xpg-subdialog-btns';

    const cancelBtn = doc.createElement('button');
    cancelBtn.className = 'xpg-btn';
    cancelBtn.type = 'button';
    cancelBtn.textContent = '取消';
    cancelBtn.onclick = () => { close(); resolve(null); };

    const submit = () => {
      const val = input.value.trim();
      close();
      resolve(val || null);
    };

    const okBtn = doc.createElement('button');
    okBtn.className = 'xpg-btn is-primary';
    okBtn.type = 'button';
    okBtn.textContent = '添加';
    okBtn.onclick = submit;

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); submit(); }
      if (e.key === 'Escape') { e.preventDefault(); close(); resolve(null); }
    });

    btns.append(cancelBtn, okBtn);
    box.appendChild(btns);
    setTimeout(() => input.focus(), 20);
  });
}

export function openAddTagDialog(modalEl, categories, defaultCat) {
  return new Promise((resolve) => {
    const { box, close } = createDialog(modalEl, '新增词条');

    const fCat = doc.createElement('div');
    fCat.className = 'xpg-field';
    const lCat = doc.createElement('div');
    lCat.className = 'xpg-field-label';
    lCat.textContent = '所属分类';
    const sel = doc.createElement('select');
    sel.className = 'xpg-select';
    categories.forEach((c) => {
      const opt = doc.createElement('option');
      opt.value = c;
      opt.textContent = c;
      if (c === defaultCat) opt.selected = true;
      sel.appendChild(opt);
    });
    fCat.append(lCat, sel);
    box.appendChild(fCat);

    const fName = doc.createElement('div');
    fName.className = 'xpg-field';
    const lName = doc.createElement('div');
    lName.className = 'xpg-field-label';
    lName.textContent = '词条名称';
    const input = doc.createElement('input');
    input.className = 'xpg-input';
    input.placeholder = '如：白丝、下克上、强装镇定';
    fName.append(lName, input);
    box.appendChild(fName);

    const fNote = doc.createElement('div');
    fNote.className = 'xpg-field';
    const lNote = doc.createElement('div');
    lNote.className = 'xpg-field-label';
    lNote.textContent = '注释说明（可选）';
    const area = doc.createElement('textarea');
    area.className = 'xpg-textarea';
    area.placeholder = '可填写触发条件或个人备注';
    fNote.append(lNote, area);
    box.appendChild(fNote);

    const btns = doc.createElement('div');
    btns.className = 'xpg-subdialog-btns';

    const cancelBtn = doc.createElement('button');
    cancelBtn.className = 'xpg-btn';
    cancelBtn.type = 'button';
    cancelBtn.textContent = '取消';
    cancelBtn.onclick = () => { close(); resolve(null); };

    const submit = () => {
      const z = input.value.trim();
      if (!z) return;
      close();
      resolve({ c: sel.value, z, d: area.value.trim() });
    };

    const okBtn = doc.createElement('button');
    okBtn.className = 'xpg-btn is-primary';
    okBtn.type = 'button';
    okBtn.textContent = '保存';
    okBtn.onclick = submit;

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); submit(); }
      if (e.key === 'Escape') { e.preventDefault(); close(); resolve(null); }
    });

    btns.append(cancelBtn, okBtn);
    box.appendChild(btns);
    setTimeout(() => input.focus(), 20);
  });
}
