export function ajustarAlturaTextarea(textarea) {
  if (!textarea) return 0;

  const computed = globalThis.getComputedStyle
    ? globalThis.getComputedStyle(textarea)
    : globalThis.window.getComputedStyle(textarea);
  const minHeight = Number.parseFloat(computed.minHeight) || 0;
  const parsedMaxHeight = Number.parseFloat(computed.maxHeight);
  const maxHeight = Number.isFinite(parsedMaxHeight)
    ? parsedMaxHeight
    : Number.POSITIVE_INFINITY;

  textarea.style.height = 'auto';
  const naturalHeight = textarea.scrollHeight;
  const height = Math.max(minHeight, Math.min(naturalHeight, maxHeight));
  textarea.style.height = `${height}px`;
  textarea.style.overflowX = 'hidden';
  textarea.style.overflowY = naturalHeight > maxHeight ? 'auto' : 'hidden';
  return height;
}

export function observarAutoAlturaTextarea(textarea) {
  const ajustar = () => ajustarAlturaTextarea(textarea);
  textarea.addEventListener('input', ajustar);
  textarea.addEventListener('paste', () => {
    const agendar = globalThis.requestAnimationFrame
      || ((callback) => globalThis.setTimeout(callback, 0));
    agendar(ajustar);
  });
  ajustar();
  return ajustar;
}
export function submeterNoEnter(event, form) {
  if (
    !event
    || event.key !== 'Enter'
    || event.shiftKey
    || event.isComposing
    || event.keyCode === 229
  ) return false;

  event.preventDefault();
  form.requestSubmit();
  return true;
}
