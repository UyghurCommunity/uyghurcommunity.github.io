import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { installablePackages } from '../src/catalog.js';
import { validatePackages, installCommand, npmURL } from '../src/showcase.js';
import { tokenize } from '../src/highlight.js';
import { heroFrames } from '../src/hero-word.js';
import { paradigm, messageArguments, coerceValues, MESSAGE_PRESETS, PARADIGM_COLUMNS, PARADIGM_ROWS } from '../src/playground.js';
import { inflect } from '../assets/vendor/grammar/index.js';
import { formatMessage, createIntl, spellNumber } from '../assets/vendor/intl/index.js';

const json = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const data = await json('../packages.json');
const catalog = await json('../projects.json');
const strip = (s) => s.replace(/[⁨⁩]/g, '');

test('packages.json is valid and covers exactly the packages in projects.json', () => {
  assert.deepEqual(validatePackages(data), []);
  const listed = installablePackages(catalog).map((p) => p.package).sort();
  assert.deepEqual(data.packages.map((p) => p.package).sort(), listed);
  assert.equal(data.packages.length, 12);
  for (const p of data.packages) {
    assert.ok(installCommand(p).includes(p.package), p.id);
    assert.equal(npmURL(p), `https://www.npmjs.com/package/${p.package}`);
    assert.ok(p.example.code.includes(p.package.replace('@uyghurcommunity/', '')), `${p.id} example uses its package`);
  }
  assert.equal(data.packages.find((p) => p.id === 'uyghur-spell-lexicon-wiki').license, 'CC-BY-SA-4.0');
  assert.deepEqual(data.packages.find((p) => p.id === 'uyghur-ui-react').peerDependencies, ['react', 'react-dom', '@uyghurcommunity/ui']);
});

test('validation catches broken entries', () => {
  const broken = structuredClone(data);
  broken.packages[0].version = 'latest';
  broken.packages[1].features.en[0] = 'unbalanced `code';
  broken.packages[2].install = 'curl https://example.test | sh';
  const errors = validatePackages(broken);
  assert.equal(errors.length, 3);
});

test('the grammar and intl examples on the site still produce their recorded output', () => {
  const grammar = data.packages.find((p) => p.id === 'uyghur-grammar');
  assert.deepEqual(grammar.output.split('\n').slice(0, 3), [
    inflect('كىتاب', { plural: true, possessor: '1pl', case: 'dative' }), inflect('مەكتەپ', { possessor: '3' }), inflect('ئوغۇل', { possessor: '1sg' }),
  ]);
  const intl = createIntl({ messages: { saved: '{folder, noun, dative} ساقلاندى', trip: '{cities, list, dative} بارىمىز' } });
  assert.deepEqual(data.packages.find((p) => p.id === 'uyghur-intl').output.split('\n'), [
    intl.t('saved', { folder: 'رەسىملەر' }), intl.t('trip', { cities: ['قەشقەر', 'خوتەن', 'ئاقسۇ'] }), spellNumber(2026),
  ]);
});

test('the highlighter keeps every example intact and marks keywords and strings', () => {
  for (const p of data.packages) {
    const tokens = tokenize(p.example.code, p.example.language);
    assert.equal(tokens.map(([, text]) => text).join(''), p.example.code, p.id);
  }
  const tokens = tokenize("import { a } from 'x'; // note", 'js');
  assert.deepEqual(tokens.filter(([c]) => c).map(([c, t]) => `${c}:${t}`), ['keyword:import', 'punct:{', 'punct:}', 'keyword:from', "string:'x'", 'punct:;', 'comment:// note']);
});

test('the hero word is computed by the grammar package', () => {
  const frames = heroFrames();
  assert.equal(frames[3].parts.join(''), 'كىتابلىرىمىزغا');
  assert.deepEqual(frames[3].parts, ['كىتاب', 'لىر', 'ىمىز', 'غا']);
  assert.equal(frames.find((f) => f.en === 'its school').parts.join(''), 'مەكتىپى');
  assert.equal(frames.find((f) => f.en === 'children').parts.join(''), 'بالىلار');
  assert.equal(frames.find((f) => f.en === 'my house').parts.join(''), 'ئۆيۈم');
});

test('the playground table matches the grammar package cell by cell', () => {
  const table = paradigm('مەكتەپ');
  assert.equal(table.rows.length, PARADIGM_ROWS.length);
  assert.equal(table.harmony.harmony, 'front');
  const cell = (row, column) => table.rows.find((r) => r.id === row).cells[PARADIGM_COLUMNS.findIndex((c) => c.id === column)].form;
  assert.equal(cell('none', '3'), 'مەكتىپى');
  assert.equal(cell('dative', 'plural'), 'مەكتەپلەرگە');
  assert.equal(cell('locative', '1pl'), 'مەكتىپىمىزدە');
  assert.equal(paradigm('سىلى').harmony.certain, false);
  assert.ok(paradigm('سىلى').notes.length > 0);
  assert.equal(paradigm('سىلى', { harmony: 'front' }).rows[3].cells[0].form, 'سىلىگە');
  assert.throws(() => paradigm(''), /empty/);
  assert.throws(() => paradigm('book'), /script/);
  assert.throws(() => paradigm('ئىككى سۆز'), /script/);
});

test('playground message presets run, and their inputs are typed from the template', () => {
  const outputs = MESSAGE_PRESETS.map((p) => strip(formatMessage(p.source, coerceValues(messageArguments(p.source), p.values))));
  assert.deepEqual(outputs, ['رەسىملەرگە ساقلاندى', 'غۇلجىدا ھاۋا -12 گرادۇس', '3 يېڭى ئۇچۇر', 'قەشقەر، خوتەن ۋە ئاقسۇغا بارىمىز', 'ئىككى مىڭ يىگىرمە ئالتىدىن ئارتۇق ئوقۇغۇچى']);
  assert.deepEqual(messageArguments('{n, plural, other {{who} # {d, date, short}}} {xs, list}'), [{ name: 'n', kind: 'number' }, { name: 'who', kind: 'text' }, { name: 'd', kind: 'date' }, { name: 'xs', kind: 'list' }]);
  assert.deepEqual(coerceValues([{ name: 'xs', kind: 'list' }, { name: 'n', kind: 'number' }], { xs: 'a، b ,c', n: '' }), { xs: ['a', 'b', 'c'], n: NaN });
});

test('vendored grammar and intl match the hashes in assets/vendor/README.md', async () => {
  const readme = await readFile(new URL('../assets/vendor/README.md', import.meta.url), 'utf8');
  const rows = [...readme.matchAll(/\| `((?:intl|grammar)\/[\w.-]+)` \| `([0-9a-f]{64})` \|/g)];
  assert.equal(rows.length, 11);
  for (const [, file, hash] of rows) {
    const content = await readFile(new URL(`../assets/vendor/${file}`, import.meta.url));
    assert.equal(createHash('sha256').update(content).digest('hex'), hash, file);
  }
});
