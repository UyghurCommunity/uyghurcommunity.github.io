import { el, onLanguage } from './live-language.js';
import { highlightInto } from './highlight.js';

/**
 * The npm section: one tile per published package, and a detail panel with
 * what it does, how to install it, a verified example and its links.
 * Data comes from packages.json; examples there were run against npm.
 */

const TEXT = {
  ug: {
    all: 'ھەممىسى', install: 'قاچىلاش', run: 'ئىجرا قىلىش', peers: (list) => `بىللە قاچىلىنىدۇ: ${list.join('، ')}`, copy: 'كۆچۈرۈش', copied: 'كۆچۈرۈلدى', copyFailed: 'بۇيرۇقنى تاللاپ كۆچۈرۈڭ.', example: 'مىسال', output: 'نەتىجە',
    features: 'نېمە قىلالايدۇ', tryLive: 'توركۆرگۈدە سىناپ بېقىڭ', npm: 'npm', source: 'مەنبە', docs: 'قوللانما',
    deps: (n) => (n === 0 ? 'قوشۇمچە بوغچا يوق' : `${n} بوغچىغا تايىنىدۇ`), env: { node: 'Node.js', browser: 'توركۆرگۈ', both: 'Node.js + توركۆرگۈ', cli: 'بۇيرۇق قۇرى' },
    failed: 'بوغچا ئۇچۇرلىرىنى يۈكلىگىلى بولمىدى. npm دىكى @uyghurcommunity بەتنى ئېچىڭ.', count: (shown, all) => `${all} بوغچىدىن ${shown} سى`, verified: { executed: 'مىسال ئىجرا قىلىپ تەكشۈرۈلدى', 'executed-in-chromium': 'مىسال توركۆرگۈدە تەكشۈرۈلدى', 'checked-against-source': 'مىسال مەنبە كودقا سېلىشتۇرۇلدى' },
  },
  en: {
    all: 'All', install: 'Install', run: 'Run', peers: (list) => `peer: ${list.join(', ')}`, copy: 'Copy', copied: 'Copied', copyFailed: 'Select the command and copy it.', example: 'Example', output: 'Output',
    features: 'What it does', tryLive: 'Try it in your browser', npm: 'npm', source: 'Source', docs: 'Docs',
    deps: (n) => (n === 0 ? 'no dependencies' : `${n} ${n === 1 ? 'dependency' : 'dependencies'}`), env: { node: 'Node.js', browser: 'Browser', both: 'Node.js + browser', cli: 'Command line' },
    failed: 'Could not load the package details. Open @uyghurcommunity on npm instead.', count: (shown, all) => `${shown} of ${all} packages`, verified: { executed: 'example run and checked', 'executed-in-chromium': 'example checked in a browser', 'checked-against-source': 'example checked against the source' },
  },
};

export function validatePackages(data) {
  const errors = [];
  if (!data || !Array.isArray(data.packages)) return ['packages must be an array'];
  const ids = new Set();
  for (const p of data.packages) {
    if (!/^[a-z0-9-]+$/.test(p.id ?? '') || ids.has(p.id)) errors.push(`bad or duplicate id ${p.id}`);
    ids.add(p.id);
    if (!/^@uyghurcommunity\/[a-z0-9-]+$/.test(p.package ?? '')) errors.push(`${p.id}: package name`);
    if (!/^\d+\.\d+\.\d+$/.test(p.version ?? '')) errors.push(`${p.id}: version`);
    if (!data.groups?.[p.group]) errors.push(`${p.id}: group`);
    if (!TEXT.en.env[p.environment]) errors.push(`${p.id}: environment`);
    for (const key of ['title', 'summary']) for (const lang of ['ug', 'en']) if (!p[key]?.[lang]?.trim()) errors.push(`${p.id}: ${key}.${lang}`);
    for (const lang of ['ug', 'en']) if (!Array.isArray(p.features?.[lang]) || p.features[lang].length !== 3 || p.features[lang].some((f) => (f.match(/`/g) ?? []).length % 2)) errors.push(`${p.id}: features.${lang}`);
    if (!p.example?.code?.trim() || !['js', 'jsx', 'sh'].includes(p.example?.language)) errors.push(`${p.id}: example`);
    for (const key of ['source', 'docs']) if (!/^https:\/\//.test(p[key] ?? '')) errors.push(`${p.id}: ${key}`);
    if (!TEXT.en.verified[p.verification]) errors.push(`${p.id}: verification`);
    if (p.install !== undefined && !/^(npm install|npx) @uyghurcommunity\//.test(p.install)) errors.push(`${p.id}: install`);
  }
  return errors;
}

/** Feature text marks code with backticks; code becomes an isolated LTR <code>, the rest stays text. */
export function richText(text) {
  return text.split('`').flatMap((part, i) => {
    if (i % 2) return [el('code', { text: part, attrs: { dir: 'ltr' } })];
    // "→" between Uyghur words ("مەكتەپ → مەكتىپى") becomes our arrow icon.
    return part.split('→').flatMap((piece, j) => [...(j ? [el('span', { className: 'ic ic-becomes', attrs: { 'aria-hidden': 'true' } })] : []), document.createTextNode(piece)]);
  }).filter((node) => node.textContent || node.className);
}

export const installCommand = (p) => p.install ?? `npm install ${p.package}`;
export const npmURL = (p) => `https://www.npmjs.com/package/${p.package}`;

export function mountShowcase(root, data) {
  let language = 'ug', group = 'all', chosen = data.packages[0].id;
  const T = () => TEXT[language];
  const $ = (name) => root.querySelector(`[data-pkg="${name}"]`);
  const fromHash = () => { const id = (location.hash.match(/^#pkg-([a-z0-9-]+)$/) ?? [])[1]; return data.packages.some((p) => p.id === id) ? id : null; };

  function renderFilters() {
    const groups = [['all', { ug: T().all, en: T().all }], ...Object.entries(data.groups)];
    $('filters').replaceChildren(...groups.map(([id, label]) => {
      const button = el('button', { text: label[language], className: 'pkg-filter', attrs: { type: 'button', 'aria-pressed': String(group === id) } });
      button.addEventListener('click', () => { group = id; renderFilters(); renderTiles(); });
      return button;
    }));
  }

  function renderTiles() {
    const shown = data.packages.filter((p) => group === 'all' || p.group === group);
    $('tiles').replaceChildren(...shown.map((p) => {
      const tile = el('button', { className: 'pkg-tile', attrs: { type: 'button', 'aria-pressed': String(p.id === chosen), 'aria-controls': 'pkg-detail', 'data-id': p.id } }, [
        el('span', { className: 'pkg-tile-top' }, [el('span', { text: p.title[language], className: 'pkg-tile-title' }), el('span', { text: `v${p.version}`, className: 'pkg-version', attrs: { dir: 'ltr' } })]),
        el('code', { text: p.package, attrs: { dir: 'ltr' } }),
        el('span', { text: p.summary[language], className: 'pkg-tile-summary' }),
      ]);
      tile.addEventListener('click', () => choose(p.id, { focus: true }));
      return tile;
    }));
    $('count').textContent = T().count(shown.length, data.packages.length);
  }

  function renderDetail() {
    const p = data.packages.find((item) => item.id === chosen);
    const t = T();
    const badges = el('ul', { className: 'pkg-badges' }, [
      el('li', { text: `v${p.version}`, attrs: { dir: 'ltr' } }), el('li', { text: t.env[p.environment] }), el('li', { text: t.deps(p.dependencies) }), el('li', { text: p.license, attrs: { dir: 'ltr' }, className: p.license === 'MIT' ? '' : 'is-notice' }),
      p.peerDependencies ? el('li', { text: t.peers(p.peerDependencies), attrs: { dir: 'auto' } }) : null,
    ]);
    const command = installCommand(p);
    const commandCode = el('code', { text: command, attrs: { dir: 'ltr' } });
    const status = el('span', { className: 'pkg-copy-status', attrs: { role: 'status', 'aria-live': 'polite' } });
    const copy = el('button', { text: t.copy, className: 'pkg-copy', attrs: { type: 'button' } });
    copy.addEventListener('click', async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(command); ok = true; } catch { /* fall through */ }
      if (!ok) { const range = document.createRange(); range.selectNodeContents(commandCode); getSelection().removeAllRanges(); getSelection().addRange(range); }
      status.textContent = ok ? t.copied : t.copyFailed;
      status.classList.toggle('is-ok', ok);
    });
    const code = el('code', { attrs: { dir: 'ltr' } });
    highlightInto(code, p.example.code, p.example.language);
    const exampleBlock = el('figure', { className: 'pkg-example' }, [
      el('figcaption', {}, [el('span', { text: t.example }), el('span', { text: t.verified[p.verification], className: 'pkg-verified' })]),
      el('pre', { attrs: { dir: 'ltr', tabindex: '0' } }, [code]),
      p.output ? el('div', { className: 'pkg-output' }, [el('span', { text: t.output }), el('pre', { text: p.output, attrs: { dir: 'auto' } })]) : null,
    ]);
    const links = el('div', { className: 'pkg-links' }, [
      el('a', { text: t.npm, className: 'ext', attrs: { href: npmURL(p) } }),
      el('a', { text: t.source, className: 'ext', attrs: { href: p.source } }),
      el('a', { text: t.docs, className: 'ext', attrs: { href: p.docs } }),
      p.playground ? el('a', { text: t.tryLive, className: 'pkg-try', attrs: { href: '#playground', 'data-playground': p.playground } }) : null,
    ]);
    $('detail').replaceChildren(
      el('header', { className: 'pkg-detail-head' }, [
        el('p', { text: data.groups[p.group][language], className: 'pkg-group' }),
        el('h3', { text: p.title[language], attrs: { id: 'pkg-detail-title', tabindex: '-1' } }),
        el('code', { text: p.package, className: 'pkg-name', attrs: { dir: 'ltr' } }),
        badges,
      ]),
      el('p', { text: p.summary[language], className: 'pkg-summary' }),
      el('div', { className: 'pkg-detail-grid' }, [
        el('div', {}, [
          el('h4', { text: t.features }),
          el('ul', { className: 'pkg-features' }, p.features[language].map((f) => el('li', {}, richText(f)))),
        ]),
        el('div', {}, [
          el('h4', { text: p.environment === 'cli' ? t.run : t.install }),
          el('div', { className: 'pkg-install' }, [commandCode, copy]), status,
          links,
        ]),
        exampleBlock,
      ]),
    );
    $('detail').setAttribute('aria-labelledby', 'pkg-detail-title');
  }

  function choose(id, { focus = false, scroll = false } = {}) {
    chosen = id;
    renderTiles(); renderDetail();
    if (typeof history !== 'undefined' && history.replaceState) history.replaceState(null, '', `#pkg-${id}`);
    if (scroll) $('detail').scrollIntoView({ block: 'start' });
    if (focus && matchMedia('(max-width: 900px)').matches) document.getElementById('pkg-detail-title')?.focus({ preventScroll: false });
  }

  root.addEventListener('click', (event) => {
    const link = event.target.closest?.('[data-playground]');
    if (link) document.querySelector(`[data-play-tab="${link.dataset.playground}"]`)?.click();
  });
  window.addEventListener('hashchange', () => { const id = fromHash(); if (id && id !== chosen) choose(id, { scroll: true }); });
  const initial = fromHash();
  if (initial) chosen = initial;
  const stop = onLanguage((next) => { language = next; renderFilters(); renderTiles(); renderDetail(); });
  if (initial) requestAnimationFrame(() => $('detail').scrollIntoView({ block: 'start' }));
  return { destroy: stop, choose };
}

/** The banner's package name types itself out, one package after another. Still under reduced motion. */
export function cycleBanner(node, names, { hold = 1800, step = 55 } = {}) {
  if (!node || !names.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let index = 0, timer;
  const type = (name, i = 0) => { node.textContent = name.slice(0, i); timer = setTimeout(() => (i < name.length ? type(name, i + 1) : (index = (index + 1) % names.length, timer = setTimeout(() => type(names[index]), hold))), step); };
  timer = setTimeout(() => type(names[(index = 1)]), hold);
  return () => clearTimeout(timer);
}

async function start(root) {
  try {
    const response = await fetch(new URL('../packages.json', import.meta.url));
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    const errors = validatePackages(data);
    if (errors.length) throw new Error(errors.join('; '));
    mountShowcase(root, data);
    cycleBanner(document.getElementById('npm-cycle'), data.packages.map((p) => p.package.replace('@uyghurcommunity/', '')));
  } catch {
    onLanguage((language) => { root.querySelector('[data-pkg="count"]').textContent = TEXT[language].failed; });
  }
}

if (typeof document !== 'undefined') {
  const root = document.getElementById('packages-app');
  if (root) start(root);
}
