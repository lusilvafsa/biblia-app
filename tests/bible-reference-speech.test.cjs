const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(
  'www/js/utils/bibleReferenceSpeech.js',
  'utf8'
).replace(/^export /gm, '');

const context = vm.createContext({});
vm.runInContext(
  `${source}\nglobalThis.api = { referenciaParaFala, normalizarReferenciasBiblicasParaFala };`,
  context
);

const { referenciaParaFala, normalizarReferenciasBiblicasParaFala } = context.api;

test('converte referências com capítulo e versículo', () => {
  assert.equal(
    normalizarReferenciasBiblicasParaFala('Gênesis 2:1–3'),
    'Gênesis, capítulo 2, versículos 1 a 3'
  );
  assert.equal(
    normalizarReferenciasBiblicasParaFala('Êxodo 20:8-11'),
    'Êxodo, capítulo 20, versículos 8 a 11'
  );
  assert.equal(
    normalizarReferenciasBiblicasParaFala('Apocalipse 22:1–3'),
    'Apocalipse, capítulo 22, versículos 1 a 3'
  );
});

test('converte livros numerados', () => {
  assert.equal(
    normalizarReferenciasBiblicasParaFala('1 Coríntios 15:45'),
    'Primeira aos Coríntios, capítulo 15, versículo 45'
  );
  assert.equal(
    normalizarReferenciasBiblicasParaFala('1 João 4:8'),
    'Primeira Carta de João, capítulo 4, versículo 8'
  );
  assert.equal(
    normalizarReferenciasBiblicasParaFala('2 Samuel 21:1–2'),
    'Segundo Samuel, capítulo 21, versículos 1 a 2'
  );
});

test('converte Salmo e Salmos com ou sem versículos', () => {
  assert.equal(referenciaParaFala('Salmo 104'), 'Salmos, capítulo 104');
  assert.equal(referenciaParaFala('Salmos 23:1-2 (ACF)'), 'Salmos 23, versículos 1 a 2');
  assert.equal(referenciaParaFala('Salmos 23:1'), 'Salmos 23, versículo 1');
});

test('converte várias referências dentro do mesmo parágrafo', () => {
  assert.equal(
    normalizarReferenciasBiblicasParaFala('Leia Gênesis 1:1 e João 3:16.'),
    'Leia Gênesis, capítulo 1, versículo 1 e João, capítulo 3, versículo 16.'
  );
});

test('remove sigla de versão sem alterar o restante da frase', () => {
  assert.equal(
    normalizarReferenciasBiblicasParaFala('A promessa está em 1 Coríntios 13:13 (ACF).'),
    'A promessa está em Primeira aos Coríntios, capítulo 13, versículo 13.'
  );
});

test('preserva horários, datas e números sem nome de livro', () => {
  const texto = 'O encontro será às 3:16 do dia 09/12/2026, às 18 horas.';
  assert.equal(normalizarReferenciasBiblicasParaFala(texto), texto);
});

test('reconhece referências de capítulos sem versículos', () => {
  assert.equal(
    normalizarReferenciasBiblicasParaFala('Leia João 3 e depois Romanos 8.'),
    'Leia João, capítulo 3 e depois Romanos, capítulo 8.'
  );
});
