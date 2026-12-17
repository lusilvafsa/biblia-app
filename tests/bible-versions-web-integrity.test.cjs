'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const ids = ['acf', 'alm1911', 'blivre', 'onbv'];

async function readCatalog(relativePath) {
  const source = fs.readFileSync(path.join(root, relativePath), 'utf8');
  const dataUrl = `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
  return import(dataUrl);
}

test('catálogos web concordam e apontam para quatro versões disponíveis', async () => {
  const [buildCatalog, servedCatalog] = await Promise.all([
    readCatalog('data/bibleVersions.js'),
    readCatalog('www/data/bibleVersions.js'),
  ]);
  const a = buildCatalog.BIBLE_VERSIONS;
  const b = servedCatalog.BIBLE_VERSIONS;
  assert.deepEqual(a, b);
  assert.deepEqual(a.map(version => version.id), ids);
  assert.equal(buildCatalog.DEFAULT_BIBLE_VERSION, 'acf');
  assert.ok(a.every(version => version.available === true));
});

test('índices e arquivos web das versões contêm livros, capítulos e versículos legíveis', () => {
  for (const id of ids) {
    const dataRoot = path.join(root, 'www/data/bible', id);
    const index = JSON.parse(fs.readFileSync(path.join(dataRoot, 'index.json'), 'utf8'));
    assert.equal(index.length, 66, `${id}: quantidade de livros`);

    for (const [bookIndex, bookMeta] of index.entries()) {
      const book = JSON.parse(fs.readFileSync(path.join(dataRoot, `${bookIndex}.json`), 'utf8'));
      assert.equal(book.name, bookMeta.name, `${id}/${bookIndex}: nome`);
      assert.equal(book.chapters.length, bookMeta.chapterCount, `${id}/${bookIndex}: capítulos`);
      for (const [chapterIndex, verses] of book.chapters.entries()) {
        assert.ok(Array.isArray(verses) && verses.length > 0, `${id}/${bookIndex}/${chapterIndex}: capítulo`);
        assert.ok(verses.every(verse => typeof verse === 'string' && verse.trim()), `${id}/${bookIndex}/${chapterIndex}: versículos`);
      }
    }
  }
});
