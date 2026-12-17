// Registro das versões da Bíblia que o app pode exibir.
//
// Cada versão tem seus dados em www/data/bible/<id>/, com um index.json
// (metadados leves de todos os 66 livros) e um arquivo <bookIndex>.json
// por livro (carregado sob demanda) — veja js/data-access/bibleRepository.js.
//
// Sobre as versões escolhidas: no Brasil, a maioria das traduções bíblicas
// modernas mais conhecidas (NVI, ARA, NTLH, Almeida Século 21 etc.) é
// protegida por direitos autorais de suas editoras/sociedades bíblicas —
// redistribuir o texto completo sem licença não é apropriado. As versões
// abaixo foram escolhidas por terem uso livre confirmado:
// - ACF: versão padrão já usada no app desde o protótipo original.
// - ALM1911 (Almeida 1911): texto local incluído em bible/alm1911.
// - BLIVRE (Bíblia Livre): tradução moderna sob licença Creative Commons
//   Atribuição (uso livre, inclusive comercial, com menção da fonte).
export const BIBLE_VERSIONS = [
  {
    id: 'acf',
    label: 'ACF',
    name: 'Almeida Corrigida Fiel',
    available: true,
  },
  {
    id: 'alm1911',
    label: 'ALM1911',
    name: 'Almeida 1911',
    available: true,
  },
  {
    id: 'blivre',
    label: 'BLIVRE',
    name: 'Bíblia Livre',
    available: true,
  },
  {
    id: 'onbv',
    label: 'ONBV',
    name: 'Open Nova Bíblia Viva',
    available: true,
    license: 'CC BY-SA 4.0',
    attribution: 'Biblica, Inc. — Copyright © 2007, 2010',
  },
];

export const DEFAULT_BIBLE_VERSION = 'acf';

export function getVersionMeta(id) {
  return BIBLE_VERSIONS.find((v) => v.id === id) || BIBLE_VERSIONS.find((v) => v.id === DEFAULT_BIBLE_VERSION);
}
