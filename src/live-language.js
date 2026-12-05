/**
 * The page language is owned by app.js, which sets <html lang>. The live
 * examples follow it through a MutationObserver instead of coupling to app.js.
 */
export function currentLanguage(root = document.documentElement) {
  return root.lang === 'en' ? 'en' : 'ug';
}

/** Call fn(language) now and whenever <html lang> changes. Returns a disconnect function. */
export function onLanguage(fn, root = document.documentElement) {
  fn(currentLanguage(root));
  if (typeof MutationObserver === 'undefined') return () => {};
  const observer = new MutationObserver(() => fn(currentLanguage(root)));
  observer.observe(root, { attributes: true, attributeFilter: ['lang'] });
  return () => observer.disconnect();
}

export function el(tag, { text, className, attrs } = {}, children = []) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  for (const [name, value] of Object.entries(attrs ?? {})) {
    if (value === false || value === undefined || value === null) continue;
    node.setAttribute(name, value === true ? '' : String(value));
  }
  for (const child of children) if (child) node.append(child);
  return node;
}

/** Render a grammar/intl result as spans: the stem, then each suffix marked for styling. */
export function partsToNodes(parts) {
  return parts.map((part, index) => el('span', { text: part, className: index === 0 ? 'form-stem' : 'form-suffix' }));
}

export const prefersReducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
