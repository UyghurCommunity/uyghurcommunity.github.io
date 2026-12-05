import { el, onLanguage, prefersReducedMotion } from './live-language.js';

/**
 * A band with every colour icon from @uyghurcommunity/ui: two rows that drift in
 * opposite directions. Each icon is labelled in the page language and links
 * to its page in the Uyghur UI gallery.
 */
const GALLERY = 'https://uyghurcommunity.github.io/uyghur-ui/index.html#icon-';
const ICON_DIR = new URL('../assets/vendor/ui-icons/', import.meta.url);

export const colorIcons = (catalog) => catalog.icons.filter((icon) => icon.variants?.includes('color'));

/** Split the icons into two rows of nearly equal length, keeping catalog order. */
export function bandRows(icons) {
  const half = Math.ceil(icons.length / 2);
  return [icons.slice(0, half), icons.slice(half)];
}

function track(icons, language, { hidden = false } = {}) {
  return el('ul', { className: 'icon-track', attrs: { role: hidden ? undefined : 'list', 'aria-hidden': hidden ? 'true' : undefined } },
    icons.map((icon) => el('li', {}, [
      el('a', { className: 'icon-chip', attrs: { href: GALLERY + icon.name, tabindex: hidden ? '-1' : undefined, title: `${icon.ug} · ${icon.en}` } }, [
        el('img', { attrs: { src: new URL(`color/${icon.name}.svg`, ICON_DIR).href, alt: '', width: 40, height: 40, loading: 'lazy', decoding: 'async' } }),
        el('span', { text: icon[language], attrs: { lang: language } }),
      ]),
    ])));
}

export function mountIconBand(root, catalog) {
  const rows = bandRows(colorIcons(catalog));
  const still = prefersReducedMotion();
  root.classList.toggle('is-still', still);
  const render = (language) => {
    root.replaceChildren(...rows.map((icons, i) => el('div', { className: `icon-row icon-row-${i + 1}` }, [
      el('div', { className: 'icon-lane' }, [track(icons, language), ...(still ? [] : [track(icons, language, { hidden: true })])]),
    ])));
  };
  return onLanguage(render);
}

async function start(root) {
  try {
    const response = await fetch(new URL('icon-catalog.json', ICON_DIR));
    if (!response.ok) throw new Error(String(response.status));
    const catalog = await response.json();
    mountIconBand(root, catalog);
    const total = document.getElementById('icon-total');
    if (total) total.textContent = String(colorIcons(catalog).length);
  } catch {
    root.hidden = true;
  }
}

if (typeof document !== 'undefined') {
  const root = document.querySelector('[data-icon-band]');
  if (root) start(root);
}
