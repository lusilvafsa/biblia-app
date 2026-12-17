'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const originalSource = fs.readFileSync(
  'www/js/data-access/bibleRepository.js',
  'utf8'
);

let moduleSequence = 0;

function createFetchResponse(data) {
  return {
    ok: true,
    status: 200,
    json: async () => data,
  };
}

async function loadIsolatedRepository() {
  let source = originalSource;

  source = source.replace(
    "import { getBibleVersionMeta } from '../state/bibleVersion.js';",
    `const getBibleVersionMeta = () => ({
      id: 'acf',
      name: 'Almeida Corrigida Fiel',
      available: true
    });`
  );

  source = source.replace(
    "import { getVersionMeta } from '../../data/bibleVersions.js';",
    `const getVersionMeta = (id) => {
      const versions = {
        acf: { id: 'acf', name: 'ACF', available: true },
        blivre: { id: 'blivre', name: 'BLIVRE', available: true },
        onbv: { id: 'onbv', name: 'ONBV', available: true }
      };
      return versions[id] || versions.acf;
    };`
  );

  const paths = [
    [
      'new URL(`../../data/bible/${versionId}/index.json`, import.meta.url)',
      '`mock://bible/${versionId}/index.json`'
    ],
    [
      'new URL(`../../data/bible/${versionId}/${bookIndex}.json`, import.meta.url)',
      '`mock://bible/${versionId}/${bookIndex}.json`'
    ],
    [
      'new URL(`../../data/bible/${versionId}/extras.json`, import.meta.url)',
      '`mock://bible/${versionId}/extras.json`'
    ],
  ];

  for (const [before, after] of paths) {
    assert.ok(source.includes(before), `Caminho esperado não encontrado: ${before}`);
    source = source.replace(before, after);
  }

  const encoded = Buffer.from(source).toString('base64');
  const url = `data:text/javascript;base64,${encoded}#case-${++moduleSequence}`;

  return import(url);
}

test('libera livro carregado e permite carregá-lo novamente', async () => {
  const repository = await loadIsolatedRepository();
  let fetchCount = 0;

  const originalFetch = globalThis.fetch;

  globalThis.fetch = async () => {
    fetchCount += 1;
    return createFetchResponse({
      name: 'Gênesis',
      chapters: [['No princípio.', 'A terra era sem forma.']]
    });
  };

  try {
    const first = await repository.getChapterFromVersion('acf', 0, 0);
    assert.equal(first.length, 2);
    assert.equal(fetchCount, 1);

    assert.equal(repository.releaseBookFromVersion('acf', 0), true);
    assert.equal(repository.releaseBookFromVersion('acf', 0), false);

    const second = await repository.getChapterFromVersion('acf', 0, 0);
    assert.equal(second.length, 2);
    assert.equal(fetchCount, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('não libera livro enquanto o carregamento está pendente', async () => {
  const repository = await loadIsolatedRepository();
  const originalFetch = globalThis.fetch;

  let resolveFetch;
  let fetchCount = 0;

  globalThis.fetch = () => {
    fetchCount += 1;
    return new Promise((resolve) => {
      resolveFetch = resolve;
    });
  };

  try {
    const pending = repository.getChapterFromVersion('acf', 0, 0);

    assert.equal(repository.releaseBookFromVersion('acf', 0), false);
    assert.equal(fetchCount, 1);

    resolveFetch(createFetchResponse({
      name: 'Gênesis',
      chapters: [['No princípio.']]
    }));

    const verses = await pending;
    assert.equal(verses[0], 'No princípio.');

    assert.equal(repository.releaseBookFromVersion('acf', 0), true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('falha de carregamento não deixa Promise presa e permite nova tentativa', async () => {
  const repository = await loadIsolatedRepository();
  const originalFetch = globalThis.fetch;
  let fetchCount = 0;

  globalThis.fetch = async () => {
    fetchCount += 1;

    if (fetchCount === 1) {
      throw new Error('Falha simulada de rede');
    }

    return createFetchResponse({
      name: 'Gênesis',
      chapters: [['No princípio.']]
    });
  };

  try {
    await assert.rejects(
      repository.getChapterFromVersion('acf', 0, 0),
      /Falha simulada de rede/
    );

    assert.equal(repository.releaseBookFromVersion('acf', 0), false);

    const verses = await repository.getChapterFromVersion('acf', 0, 0);
    assert.equal(verses[0], 'No princípio.');
    assert.equal(fetchCount, 2);

    assert.equal(repository.releaseBookFromVersion('acf', 0), true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('liberação de uma versão não interfere em outra versão', async () => {
  const repository = await loadIsolatedRepository();
  const originalFetch = globalThis.fetch;
  const requests = [];

  globalThis.fetch = async (url) => {
    requests.push(String(url));

    return createFetchResponse({
      name: 'Gênesis',
      chapters: [[`Texto ${requests.length}`]]
    });
  };

  try {
    await repository.getChapterFromVersion('acf', 0, 0);
    await repository.getChapterFromVersion('blivre', 0, 0);

    assert.equal(repository.releaseBookFromVersion('acf', 0), true);

    const blivre = await repository.getChapterFromVersion('blivre', 0, 0);
    assert.equal(blivre[0], 'Texto 2');
    assert.equal(requests.length, 2);

    await repository.getChapterFromVersion('acf', 0, 0);
    assert.equal(requests.length, 3);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
