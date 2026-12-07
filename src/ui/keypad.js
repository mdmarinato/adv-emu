// Renderiza o teclado virtual e liga cada tecla ao mesmo estado do teclado físico.
import { KEY_LAYOUT, KEY_LABELS } from '../board/cardputer-adv.js';

export function bindMomentary(el, down, up) {
  el.addEventListener('pointerdown', e => {
    e.preventDefault(); el.setPointerCapture(e.pointerId); down();
  });
  const end = () => up();
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}

export function renderKeypad(root, kb) {
  root.innerHTML = '';
  const els = new Map();
  for (const row of KEY_LAYOUT) {
    const r = document.createElement('div');
    r.className = 'row';
    for (const k of row) {
      const b = document.createElement('button');
      b.className = 'key';
      b.dataset.key = k;
      b.textContent = KEY_LABELS[k] ?? k;
      bindMomentary(b, () => kb.press(k), () => kb.release(k));
      els.set(k, b);
      r.append(b);
    }
    root.append(r);
  }
  return {
    sync() { for (const [k, b] of els) b.classList.toggle('on', kb.isPressed(k)); },
  };
}
