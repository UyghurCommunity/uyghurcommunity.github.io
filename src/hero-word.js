import { inflectNoun } from '../assets/vendor/grammar/index.js';
import { el, onLanguage, partsToNodes, prefersReducedMotion } from './live-language.js';

/**
 * The hero's live word: a noun gains one suffix at a time, computed in the
 * browser by @uyghurcommunity/grammar, so the visitor watches the rules work.
 */
export const heroSequences = Object.freeze([
  { stem: 'كىتاب', steps: [
    [{ plural: true }, 'كۆپلۈك', 'books'],
    [{ plural: true, possessor: '1pl' }, 'بىزنىڭ', 'our books'],
    [{ plural: true, possessor: '1pl', case: 'dative' }, 'يۆنىلىش كېلىش', 'to our books'],
  ], en: 'book' },
  { stem: 'مەكتەپ', steps: [
    [{ possessor: '3' }, 'ئۇنىڭ · ە → ى', 'its school'],
    [{ possessor: '3', case: 'locative' }, 'ئورۇن-ۋاقىت كېلىش', 'at its school'],
  ], en: 'school' },
  { stem: 'بالا', steps: [
    [{ plural: true }, 'كۆپلۈك · ا → ى', 'children'],
    [{ plural: true, case: 'dative' }, 'يۆنىلىش كېلىش', 'to the children'],
  ], en: 'child' },
  { stem: 'ئۆي', steps: [
    [{ possessor: '1sg' }, 'مېنىڭ · ى → ۈ', 'my house'],
    [{ possessor: '1sg', case: 'ablative' }, 'چىقىش كېلىش', 'from my house'],
  ], en: 'house' },
]);

/** Every frame of the animation, in order: the bare stem, then each step. */
export function heroFrames() {
  return heroSequences.flatMap(({ stem, steps, en }) => [
    { parts: [stem], ug: 'ئاساس', en },
    ...steps.map(([options, ug, gloss]) => ({ parts: inflectNoun(stem, options).parts, ug, en: gloss })),
  ]);
}

const LABELS = {
  ug: { pause: 'ھەرىكەتنى توختىتىش', play: 'ھەرىكەتنى قوزغىتىش', caption: '@uyghurcommunity/grammar توركۆرگۈدە ھېسابلىدى' },
  en: { pause: 'Pause the animation', play: 'Play the animation', caption: 'computed in your browser by @uyghurcommunity/grammar' },
};

export function mountHeroWord(root, { interval = 2300 } = {}) {
  const frames = heroFrames();
  let index = frames.length - 1, timer = null, language = 'ug';
  let playing = !prefersReducedMotion();
  const word = el('p', { className: 'hero-word-form', attrs: { lang: 'ug', dir: 'rtl', 'aria-live': 'off' } });
  const note = el('p', { className: 'hero-word-note' });
  const caption = el('p', { className: 'hero-word-caption' });
  const toggle = el('button', { className: 'hero-word-toggle', attrs: { type: 'button' } });
  root.replaceChildren(word, note, el('div', { className: 'hero-word-footer' }, [caption, toggle]));
  const show = () => {
    const frame = frames[index];
    word.replaceChildren(...partsToNodes(frame.parts));
    word.classList.remove('is-entering'); void word.offsetWidth; word.classList.add('is-entering');
    const label = language === 'en' ? frame.en : frame.ug;
    note.replaceChildren(...label.split('→').flatMap((piece, i) => [...(i ? [el('span', { className: 'ic ic-becomes', attrs: { 'aria-hidden': 'true' } })] : []), document.createTextNode(piece)]));
    note.lang = language;
  };
  const labels = () => {
    toggle.replaceChildren(el('span', { className: `ic ic-${playing ? 'pause' : 'play'}`, attrs: { 'aria-hidden': 'true' } }));
    toggle.setAttribute('aria-label', LABELS[language][playing ? 'pause' : 'play']);
    toggle.setAttribute('aria-pressed', String(!playing));
    caption.textContent = LABELS[language].caption;
  };
  const schedule = () => { clearInterval(timer); timer = playing ? setInterval(() => { index = (index + 1) % frames.length; show(); }, interval) : null; };
  toggle.addEventListener('click', () => { playing = !playing; labels(); schedule(); });
  const stopWatching = onLanguage((next) => { language = next; labels(); show(); });
  if (playing) index = 0;
  show(); schedule();
  return { destroy() { clearInterval(timer); stopWatching(); }, frames };
}

if (typeof document !== 'undefined') {
  const root = document.getElementById('hero-word');
  if (root) mountHeroWord(root);
}
