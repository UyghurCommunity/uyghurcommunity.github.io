import { harmony, inflectNoun } from '../assets/vendor/grammar/index.js';
import { formatMessageDetailed, parseMessage } from '../assets/vendor/intl/index.js';
import { el, onLanguage, partsToNodes } from './live-language.js';

/**
 * The live playground: a noun's forms from @uyghurcommunity/grammar, and
 * message formatting with @uyghurcommunity/intl, both running in the browser.
 */

export const PARADIGM_COLUMNS = Object.freeze([
  { id: 'bare', options: {}, ug: 'بىرلىك', en: 'Singular' },
  { id: 'plural', options: { plural: true }, ug: 'كۆپلۈك', en: 'Plural' },
  { id: '1sg', options: { possessor: '1sg' }, ug: 'مېنىڭ', en: 'my' },
  { id: '3', options: { possessor: '3' }, ug: 'ئۇنىڭ', en: 'his / her / its' },
  { id: '1pl', options: { possessor: '1pl' }, ug: 'بىزنىڭ', en: 'our' },
]);

export const PARADIGM_ROWS = Object.freeze([
  { id: 'none', ug: 'باش كېلىش', en: 'Nominative' },
  { id: 'genitive', ug: 'ئىگىلىك كېلىش', en: 'Genitive' },
  { id: 'accusative', ug: 'چۈشۈم كېلىش', en: 'Accusative' },
  { id: 'dative', ug: 'يۆنىلىش كېلىش', en: 'Dative' },
  { id: 'locative', ug: 'ئورۇن-ۋاقىت كېلىش', en: 'Locative' },
  { id: 'ablative', ug: 'چىقىش كېلىش', en: 'Ablative' },
  { id: 'similitude', ug: 'ئوخشاتما كېلىش (‑دەك، ‑تەك)', en: 'Similitude ‑دەك/‑تەك' },
  { id: 'equative', ug: '‑چە قوشۇمچىسى', en: 'Suffix ‑چە' },
]);

/** The full table for a noun: rows of cases × columns of number/possessor. */
export function paradigm(stem, { harmony: forced } = {}) {
  const word = String(stem ?? '').trim();
  if (!word) throw new TypeError('empty');
  if (/\s/.test(word) || !/^[؀-ۿ]+$/.test(word)) throw new TypeError('script');
  const rows = PARADIGM_ROWS.map((row) => ({
    ...row,
    cells: PARADIGM_COLUMNS.map((column) => {
      const r = inflectNoun(word, { ...column.options, ...(row.id === 'none' ? {} : { case: row.id }), ...(forced ? { harmony: forced } : {}) });
      return { form: r.form, parts: r.parts, uncertain: r.uncertain };
    }),
  }));
  const notes = [...new Set(rows.flatMap((row) => row.cells.flatMap((cell) => cell.uncertain)))];
  return { stem: word, harmony: forced ? { harmony: forced, certain: true, reason: 'chosen' } : harmony(word), rows, notes };
}

export const MESSAGE_PRESETS = Object.freeze([
  { id: 'saved', source: '{folder, noun, dative} ساقلاندى', values: { folder: 'رەسىملەر' } },
  { id: 'city', source: '{city, noun, locative} ھاۋا {t} گرادۇس', values: { city: 'غۇلجا', t: -12 } },
  { id: 'count', source: '{n, plural, =0 {يېڭى ئۇچۇر يوق} other {# يېڭى ئۇچۇر}}', values: { n: 3 } },
  { id: 'list', source: '{cities, list, dative} بارىمىز', values: { cities: 'قەشقەر، خوتەن، ئاقسۇ' } },
  { id: 'spell', source: '{n, spellout, ablative} ئارتۇق ئوقۇغۇچى', values: { n: 2026 } },
]);

const NUMBER_TYPES = new Set(['number', 'plural', 'selectordinal', 'spellout', 'ordinal']);

/** The arguments a message uses, with the kind of input each needs. */
export function messageArguments(source) {
  const found = new Map();
  const walk = (nodes) => {
    for (const node of nodes) {
      if (node.type === 'argument' || node.type === 'choice') {
        const kind = NUMBER_TYPES.has(node.format) ? 'number' : node.format === 'list' ? 'list' : node.format === 'date' || node.format === 'time' ? 'date' : 'text';
        if (!found.has(node.name) || found.get(node.name) === 'text') found.set(node.name, kind);
      }
      if (node.type === 'choice') for (const branch of node.options.values()) walk(branch);
    }
  };
  walk(parseMessage(source));
  return [...found].map(([name, kind]) => ({ name, kind }));
}

/** Turn the raw input strings into the values intl expects. */
export function coerceValues(args, raw) {
  const values = {};
  for (const { name, kind } of args) {
    const input = String(raw[name] ?? '').trim();
    if (kind === 'number') values[name] = input === '' ? NaN : Number(input);
    else if (kind === 'list') values[name] = input.split(/[،,]/).map((item) => item.trim()).filter(Boolean);
    else if (kind === 'date') values[name] = input ? new Date(`${input}T12:00:00Z`) : new Date();
    else values[name] = input;
  }
  return values;
}

const TEXT = {
  ug: {
    grammarTab: 'ئىسىم شەكىللىرى', intlTab: 'ئۇچۇر قېلىپى', nounLabel: 'بىر ئىسىم يېزىڭ', harmony: 'سوزۇق تاۋۇشلارنىڭ ماسلىشىشى', back: 'تىل ئارقا', front: 'تىل ئالدى',
    certain: 'ئېنىق', guessed: 'پەرەز — تۆۋەندىن تاللاڭ', auto: 'ئاپتوماتىك', caseHeader: 'كېلىش', notes: 'ئېنىق بولمىغان تاللاشلار',
    emptyNoun: 'بىر ئۇيغۇرچە ئىسىم يېزىڭ.', scriptNoun: 'پەقەت ئۇيغۇرچە ھەرپلەر بىلەن بىر سۆز يېزىڭ.', tableCaption: (w) => `«${w}» نىڭ شەكىللىرى`,
    template: 'ئۇچۇر قېلىپى (ICU)', values: 'قىممەتلەر', output: 'نەتىجە', presets: 'مىساللار', listHint: 'پەش بىلەن ئايرىڭ', noArgs: 'بۇ قېلىپتا قىممەت يوق.',
    error: 'قېلىپتا خاتالىق بار:', uncertain: 'تەلەپپۇزى يېزىقىدىن بىلىنمەيدۇ؛ تەكشۈرۈڭ.',
  },
  en: {
    grammarTab: 'Noun forms', intlTab: 'Message templates', nounLabel: 'Type a Uyghur noun', harmony: 'Harmony', back: 'back vowels', front: 'front vowels',
    certain: 'certain', guessed: 'a guess — choose below', auto: 'Automatic', caseHeader: 'Case', notes: 'Choices the rules could not settle',
    emptyNoun: 'Type a Uyghur noun.', scriptNoun: 'Type one word in Uyghur (Arabic) script.', tableCaption: (w) => `Forms of «${w}»`,
    template: 'Message template (ICU)', values: 'Values', output: 'Result', presets: 'Examples', listHint: 'separate with commas', noArgs: 'This template has no values.',
    error: 'The template has an error:', uncertain: 'pronunciation unknown from spelling; please check.',
  },
};

export function mountPlayground(root) {
  let language = 'ug', forced = '', preset = MESSAGE_PRESETS[0], rawValues = { ...preset.values };
  const $ = (name) => root.querySelector(`[data-play="${name}"]`);
  const tabs = [...root.querySelectorAll('[data-play-tab]')];
  const panels = [...root.querySelectorAll('[data-play-panel]')];
  const select = (id) => {
    for (const tab of tabs) { const on = tab.dataset.playTab === id; tab.setAttribute('aria-selected', String(on)); tab.tabIndex = on ? 0 : -1; }
    for (const panel of panels) panel.hidden = panel.dataset.playPanel !== id;
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab.dataset.playTab));
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowRight: -1, ArrowLeft: 1, Home: -Infinity, End: Infinity }[event.key];
      if (step === undefined) return;
      event.preventDefault();
      const rtl = document.documentElement.dir === 'rtl';
      const delta = Math.abs(step) === Infinity ? step : rtl ? step : -step;
      const next = delta === -Infinity ? 0 : delta === Infinity ? tabs.length - 1 : (i + delta + tabs.length) % tabs.length;
      tabs[next].focus(); select(tabs[next].dataset.playTab);
    });
  });

  function renderGrammar() {
    const T = TEXT[language];
    const status = $('noun-status');
    let result;
    try { result = paradigm($('noun').value, { harmony: forced || undefined }); }
    catch (error) {
      $('table').replaceChildren(); $('notes').replaceChildren(); $('harmony').textContent = '';
      status.textContent = error.message === 'empty' ? T.emptyNoun : T.scriptNoun; return;
    }
    status.textContent = '';
    const h = result.harmony;
    $('harmony').replaceChildren(el('span', { text: `${T.harmony}: ` }), el('strong', { text: T[h.harmony] }), el('span', { text: ` · ${h.certain ? T.certain : T.guessed}`, className: h.certain ? '' : 'is-guess' }));
    const caption = el('caption', { text: T.tableCaption(result.stem) });
    const head = el('tr', {}, [el('th', { text: T.caseHeader, attrs: { scope: 'col' } }), ...PARADIGM_COLUMNS.map((c) => el('th', { text: c[language], attrs: { scope: 'col' } }))]);
    const body = result.rows.map((row) => el('tr', {}, [
      el('th', { text: row[language], attrs: { scope: 'row' } }),
      ...row.cells.map((cell) => el('td', { className: cell.uncertain.length ? 'is-uncertain' : '', attrs: { lang: 'ug', dir: 'rtl', title: cell.uncertain.join('\n') || undefined } }, partsToNodes(cell.parts))),
    ]));
    $('table').replaceChildren(caption, el('thead', {}, [head]), el('tbody', {}, body));
    $('notes').replaceChildren(...(result.notes.length ? [el('p', { text: T.notes, className: 'notes-title' }), el('ul', {}, result.notes.map((n) => el('li', { text: n, attrs: { lang: 'en', dir: 'ltr' } })))] : []));
  }

  function renderValueInputs() {
    const T = TEXT[language];
    let args = [];
    try { args = messageArguments($('template').value); } catch { /* shown by renderMessage */ }
    const fields = args.map(({ name, kind }) => {
      const id = `play-value-${name}`;
      const input = el('input', { className: 'play-input', attrs: { id, 'data-value': name, dir: kind === 'number' || kind === 'date' ? 'ltr' : 'auto', type: kind === 'number' ? 'number' : kind === 'date' ? 'date' : 'text', step: kind === 'number' ? 'any' : undefined, autocomplete: 'off' } });
      input.value = rawValues[name] ?? '';
      input.addEventListener('input', () => { rawValues[name] = input.value; renderMessage(); });
      return el('label', { className: 'play-field', attrs: { for: id } }, [el('span', { text: kind === 'list' ? `${name} · ${T.listHint}` : name, attrs: { dir: 'auto' } }), input]);
    });
    $('values').replaceChildren(...(fields.length ? fields : [el('p', { text: T.noArgs, className: 'play-muted' })]));
  }

  function renderMessage() {
    const T = TEXT[language];
    const out = $('message-output'), problem = $('message-error');
    try {
      const source = $('template').value;
      const args = messageArguments(source);
      const { text, uncertain } = formatMessageDetailed(source, coerceValues(args, rawValues));
      out.textContent = text; out.hidden = false; problem.textContent = '';
      $('message-notes').textContent = uncertain.map((u) => `«${u.argument}»: ${T.uncertain}`).join(' ');
    } catch (error) {
      out.hidden = true; $('message-notes').textContent = '';
      problem.textContent = `${T.error} ${error.message}`;
    }
  }

  function renderPresets() {
    $('presets').replaceChildren(...MESSAGE_PRESETS.map((p) => {
      const button = el('button', { className: 'preset-chip', text: p.source.length > 34 ? `${p.source.slice(0, 32)}…` : p.source, attrs: { type: 'button', dir: 'rtl', lang: 'ug', 'aria-pressed': String(p.id === preset.id), title: p.source } });
      button.addEventListener('click', () => { preset = p; rawValues = { ...p.values }; $('template').value = p.source; renderPresets(); renderValueInputs(); renderMessage(); });
      return button;
    }));
  }

  $('noun').addEventListener('input', renderGrammar);
  root.querySelectorAll('[data-harmony-choice]').forEach((input) => input.addEventListener('change', () => { forced = input.value; renderGrammar(); }));
  $('template').addEventListener('input', () => { renderValueInputs(); renderMessage(); });
  $('template').value = preset.source;
  select('grammar');
  const stop = onLanguage((next) => { language = next; renderGrammar(); renderPresets(); renderValueInputs(); renderMessage(); });
  return { destroy: stop, renderGrammar, renderMessage };
}

if (typeof document !== 'undefined') {
  const root = document.getElementById('playground-app');
  if (root) mountPlayground(root);
}
