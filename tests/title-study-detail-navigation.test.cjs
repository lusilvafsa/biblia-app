const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const detail = fs.readFileSync(
  path.join(__dirname, '../www/js/features/bible/titleStudyDetail.js'),
  'utf8'
);
const css = fs.readFileSync(
  path.join(__dirname, '../www/css/components.css'),
  'utf8'
);

function adjacentEntries(entries, key) {
  const position = entries.findIndex(entry => entry.key === key);
  return {
    position,
    previous: position > 0 ? entries[position - 1] : null,
    next: position >= 0 && position < entries.length - 1 ? entries[position + 1] : null,
  };
}

function disabledAttribute(target) {
  return target ? null : true;
}

test('navegação usa vizinhos imediatos da ordem canônica, inclusive estudos ausentes', () => {
  const entries = [
    { key: 'a', bookIndex: 0, chapterIndex: 0, startVerseIndex: 1, study: {} },
    { key: 'b', bookIndex: 0, chapterIndex: 0, startVerseIndex: 4, study: null },
    { key: 'c', bookIndex: 1, chapterIndex: 2, startVerseIndex: 0, study: {} },
  ];
  assert.match(detail, /import \{ getTitleEntry, getTitleIndex \} from '\.\.\/\.\.\/data-access\/titleRepository\.js'/);
  assert.match(detail, /const titlePosition = titleEntries\.findIndex\(\(item\) => item\.key === entry\.key\)/);
  assert.match(detail, /titleEntries\[position - 1\]/);
  assert.match(detail, /titleEntries\[position \+ 1\]/);
  assert.doesNotMatch(detail, /titleEntries\.sort\(/);
  assert.deepEqual(adjacentEntries(entries, 'b'), {
    position: 1, previous: entries[0], next: entries[2],
  });
});

test('primeiro e último títulos desabilitam somente a direção sem destino', () => {
  assert.match(detail, /disabled: previous \? null : true/);
  assert.match(detail, /disabled: next \? null : true/);
  assert.match(detail, /position > 0 \? titleEntries\[position - 1\] : null/);
  assert.match(detail, /position >= 0 && position < titleEntries\.length - 1/);
  const entries = [{ key: 'first' }, { key: 'middle' }, { key: 'last' }];
  const first = adjacentEntries(entries, 'first');
  const middle = adjacentEntries(entries, 'middle');
  const last = adjacentEntries(entries, 'last');
  assert.deepEqual([disabledAttribute(first.previous), disabledAttribute(first.next)], [true, null]);
  assert.deepEqual([disabledAttribute(middle.previous), disabledAttribute(middle.next)], [null, null]);
  assert.deepEqual([disabledAttribute(last.previous), disabledAttribute(last.next)], [null, true]);
  assert.deepEqual(adjacentEntries([{ key: 'only' }], 'only'), {
    position: 0, previous: null, next: null,
  });
});

test('destinos dos quatro botões são preservados e a navegação interrompe a fala anterior', () => {
  assert.match(detail, /'Título anterior'/);
  assert.match(detail, /'Próximo título'/);
  assert.match(detail, /navigateTo\(`\/indice-titulos\/estudo\/\$\{target\.bookIndex\}\/\$\{target\.chapterIndex\}\/\$\{target\.startVerseIndex\}`\)/);
  assert.match(detail, /navigateTo\(`\/biblia\/\$\{currentEntry\.bookIndex\}\/\$\{currentEntry\.chapterIndex\}\/versiculo\/\$\{currentEntry\.startVerseIndex\}`\)/);
  assert.match(detail, /navigateTo\('\/indice-titulos'\)/);
  const navigation = detail.match(/const navigateToTitle = \(target\) => \{([\s\S]*?)\n\s*\};/);
  assert.ok(navigation);
  assert.match(navigation[1], /stopSpeech\(\)/);
  assert.doesNotMatch(navigation[1], /audioPlaybackController\.stop\(/);
});

test('ações ficam em grade 2 × 2 com botões iguais e regra efetiva sem flex-direction column', () => {
  const actionRules = [...css.matchAll(/(?:^|\n)\.title-detail-actions\s*\{([^}]*)\}/g)]
    .map(match => match[1]);
  assert.ok(actionRules.length >= 2);
  assert.match(css, /\.title-detail-actions\s*\{[^}]*display:\s*grid;[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/s);
  assert.match(css, /\.title-detail-actions \.read-btn\s*\{[^}]*width:\s*100%;[^}]*min-width:\s*0;[^}]*min-height:\s*56px;[^}]*text-align:\s*center;[^}]*overflow-wrap:\s*anywhere/s);
  assert.doesNotMatch(actionRules.join('\n'), /flex-direction:\s*column/);
  assert.doesNotMatch(actionRules.join('\n'), /display:\s*flex/);
});
