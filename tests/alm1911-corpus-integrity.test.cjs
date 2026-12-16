"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const CORPUS = path.join(ROOT, "www/data/bible/alm1911");
const DOCS = path.join(ROOT, "docs/auditorias/alm1911");
const BASE_OID = "6921101d18b740fcdbb710dd391e71bb5da3feea";
const CONSOLIDATION = path.join(DOCS, "AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_CONSOLIDACAO_E_CORRECOES.md");
const GENERAL_REPORT = path.join(DOCS, "AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_REGISTRO_GERAL_ETAPAS_1_20.md");
const MATRIX = path.join(DOCS, "AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_MATRIZ_GERAL_54.csv");
const R011_REPORT = path.join(DOCS, "AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_R011_GIT_FINAL.md");
const R011_ERRATA = path.join(DOCS, "AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_R011_ERRATA_COMPLEMENTAR.md");

const SELECTED_HASHES = new Map([
  ["0.json", "8edf93ac58bf7621eaa44431a911d32c2c6634e4f5f5f7fad7bf8bb7d5f19bd0"],
  ["1.json", "1718ecce426afa439a64a4648be9e4210eb30284d11109e24170aa73929d2e81"],
  ["3.json", "ff5484b4f44e0c1b0de525f295524b3194e3d72208640b030a9982ab5d4758a3"],
  ["4.json", "575ab8f75ed015905005822229560df8cc3ab79062d05508d7ae1d5727edf5b9"],
  ["5.json", "d4dc80f6f8d2bd1aaeacf3c298f070612b43151c77b89c4384965362ca314b13"],
  ["6.json", "30dfe1ada8408604ff803ff24a380ad03f7afadb33e8a57ef4df33860c4013c5"],
  ["8.json", "5d00d797ce648ed7bce08258c21f416b71eb8d69d6406a2b43ec829500b29430"],
  ["9.json", "65d91922d1d4ded7583f1787d96d5e905ce3d63cb52c3b70e1c7be6b6e9f0097"],
  ["10.json", "1332156d1731faedcc1021b93972fd6b06796c1a1d4a1996c16e41072ea9dd47"],
  ["12.json", "c592074799fd8241717197cf2c28cfb50d31a932b2bed3dd9ac3146de9c9e630"],
  ["13.json", "75590eda3a13dc2b6a6a13a0097dab05260d8267e55e440069b2463251172d89"],
  ["16.json", "10aea1c125399c6a1178b78aafecd9d26f5815c6725139247972d0a87cc59f55"],
  ["17.json", "bae42945f55182b5083ebe0a16de6276f12c9212ab84e988072710c3dff09e1a"],
  ["23.json", "07ec9ac7c1baeb7fcc2f303d6cbe5053a2bbed70c4fd59188696fe9de26de776"],
  ["39.json", "c00f10f628fa999edd4501b022c68956c822840b38244690f218c62c7e107785"],
  ["63.json", "d1eb8f6729068dbdb6a9811a9e627e6a1b50497bb81174bb7e40944be7569b01"],
]);

const REQUIRED_LEXICAL_IDS = [
  "R001", "R002", "R004", "R006", "R008", "R009", "R010", "R013",
  "R014", "R015", "R018", "R022", "R023", "R026", "R027", "R029",
  "R031", "R033", "R043", "R044", "R049", "R050", "R052",
];
const SPLIT_IDS = new Set(["R028", "R034", "R053"]);

function sha256(bytes) {
  return crypto.createHash("sha256").update(bytes).digest("hex");
}

function readBaseJson(relativePath) {
  const bytes = execFileSync("git", ["show", `${BASE_OID}:${relativePath}`], {
    cwd: ROOT,
    encoding: "buffer",
    maxBuffer: 32 * 1024 * 1024,
  });
  return JSON.parse(bytes.toString("utf8"));
}

// JSON.parse validates syntax. This second pass walks the already-valid JSON
// grammar and reports duplicate object keys that JSON.parse otherwise accepts.
function duplicateJsonKeys(source) {
  const found = [];
  let offset = 0;
  const whitespace = () => {
    while (/[\u0009\u000a\u000d\u0020]/.test(source[offset] || "")) offset += 1;
  };
  const readString = () => {
    const start = offset;
    assert.equal(source[offset], '"');
    offset += 1;
    while (offset < source.length) {
      const char = source[offset];
      if (char === "\\") {
        offset += 2;
      } else if (char === '"') {
        offset += 1;
        return JSON.parse(source.slice(start, offset));
      } else {
        offset += 1;
      }
    }
    throw new Error(`String JSON sem fechamento em ${start}`);
  };
  const parseValue = (where) => {
    whitespace();
    if (source[offset] === "{") {
      offset += 1;
      whitespace();
      const seen = new Set();
      if (source[offset] === "}") { offset += 1; return; }
      while (offset < source.length) {
        whitespace();
        const key = readString();
        if (seen.has(key)) found.push(`${where}.${key}`);
        seen.add(key);
        whitespace();
        assert.equal(source[offset], ":");
        offset += 1;
        parseValue(`${where}.${key}`);
        whitespace();
        if (source[offset] === "}") { offset += 1; return; }
        assert.equal(source[offset], ",");
        offset += 1;
      }
      throw new Error(`Objeto JSON sem fechamento em ${where}`);
    }
    if (source[offset] === "[") {
      offset += 1;
      whitespace();
      if (source[offset] === "]") { offset += 1; return; }
      let index = 0;
      while (offset < source.length) {
        parseValue(`${where}[${index}]`);
        index += 1;
        whitespace();
        if (source[offset] === "]") { offset += 1; return; }
        assert.equal(source[offset], ",");
        offset += 1;
      }
      throw new Error(`Array JSON sem fechamento em ${where}`);
    }
    if (source[offset] === '"') { readString(); return; }
    while (offset < source.length && !/[\u0009\u000a\u000d\u0020,\]}]/.test(source[offset])) offset += 1;
  };
  parseValue("$");
  whitespace();
  assert.equal(offset, source.length, "Scanner de chaves duplicadas não consumiu o documento inteiro");
  return found;
}

function parseCsv(source) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') { cell += '"'; i += 1; }
      else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') {
      assert.equal(cell.length, 0, "Aspas CSV dentro de campo não citado");
      quoted = true;
    } else if (char === ",") {
      row.push(cell); cell = "";
    } else if (char === "\n" || char === "\r") {
      row.push(cell); rows.push(row); row = []; cell = "";
      if (char === "\r" && source[i + 1] === "\n") i += 1;
    } else {
      cell += char;
    }
  }
  assert.equal(quoted, false, "CSV terminou dentro de campo citado");
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  while (rows.length && rows.at(-1).length === 1 && rows.at(-1)[0] === "") rows.pop();
  return rows;
}

function matrixRows() {
  const records = parseCsv(fs.readFileSync(MATRIX, "utf8"));
  assert.ok(records.length > 0, "Matriz vazia");
  const headers = records[0].map((value, index) => index === 0 ? value.replace(/^\uFEFF/, "") : value);
  assert.equal(new Set(headers).size, headers.length, "Cabeçalhos duplicados na matriz");
  return records.slice(1).map((values, rowIndex) => {
    assert.equal(values.length, headers.length, `Quantidade de colunas divergente na linha ${rowIndex + 2}`);
    return Object.fromEntries(headers.map((header, index) => [header, values[index]]));
  });
}

function verseCoordinates(reference, index) {
  const match = reference.match(/^(.+)\s+(\d+):(\d+)$/);
  assert.ok(match, `Referência fora do formato Livro capítulo:versículo: ${reference}`);
  const [, bookName, chapterText, verseText] = match;
  const bookIndex = index.findIndex((book) => book.name === bookName);
  assert.notEqual(bookIndex, -1, `Livro ausente do índice: ${bookName}`);
  return { bookIndex, chapter: Number(chapterText), verse: Number(verseText) };
}

const jsonNames = ["index.json", ...Array.from({ length: 66 }, (_, i) => `${i}.json`)];

test("A. Estrutura dos 67 JSONs, índice, livros, capítulos e versículos", async (t) => {
  const actualNames = fs.readdirSync(CORPUS).filter((name) => name.endsWith(".json")).sort((a, b) => {
    if (a === "index.json") return -1;
    if (b === "index.json") return 1;
    return Number.parseInt(a, 10) - Number.parseInt(b, 10);
  });
  assert.deepEqual(actualNames, jsonNames, "Corpus deve conter index.json e exatamente 0.json–65.json");

  const indexBytes = fs.readFileSync(path.join(CORPUS, "index.json"));
  const indexText = indexBytes.toString("utf8");
  const index = JSON.parse(indexText);
  assert.deepEqual(duplicateJsonKeys(indexText), [], "Chaves duplicadas no índice");
  assert.ok(Array.isArray(index));
  assert.equal(index.length, 66);
  assert.equal(new Set(index.map((book) => book.name)).size, 66, "Nomes de livros duplicados no índice");
  assert.equal(new Set(index.map((book) => book.abbrev)).size, 66, "Abreviações duplicadas no índice");

  let chapterTotal = 0;
  for (let bookIndex = 0; bookIndex < 66; bookIndex += 1) {
    await t.test(`${bookIndex}.json — ${index[bookIndex]?.name || "livro ausente"}`, () => {
      const fileName = `${bookIndex}.json`;
      const source = fs.readFileSync(path.join(CORPUS, fileName), "utf8");
      const book = JSON.parse(source);
      assert.deepEqual(duplicateJsonKeys(source), [], `${fileName}: chaves JSON duplicadas`);
      assert.ok(book && typeof book === "object" && !Array.isArray(book));
      assert.equal(typeof book.name, "string");
      assert.equal(typeof book.abbrev, "string");
      assert.ok(Array.isArray(book.chapters));
      assert.equal(book.name, index[bookIndex].name, `${fileName}: nome não corresponde ao índice`);
      assert.equal(book.abbrev, index[bookIndex].abbrev, `${fileName}: abreviação não corresponde ao índice`);
      assert.equal(index[bookIndex].chapterCount, book.chapters.length, `${fileName}: quantidade de capítulos`);
      chapterTotal += book.chapters.length;
      book.chapters.forEach((chapter, chapterIndex) => {
        assert.ok(Array.isArray(chapter) && chapter.length > 0, `${fileName} capítulo ${chapterIndex + 1} vazio/inválido`);
        chapter.forEach((verse, verseIndex) => {
          assert.equal(typeof verse, "string", `${fileName} ${chapterIndex + 1}:${verseIndex + 1} não é texto`);
          assert.notEqual(verse.trim(), "", `${fileName} ${chapterIndex + 1}:${verseIndex + 1} vazio`);
        });
      });
    });
  }
  assert.equal(chapterTotal, index.reduce((sum, book) => sum + book.chapterCount, 0));
  assert.equal(chapterTotal, 1189);
});

test("B. Hashes dos 16 arquivos selecionados", async (t) => {
  assert.equal(SELECTED_HASHES.size, 16);
  for (const [name, expectedHash] of SELECTED_HASHES) {
    await t.test(name, () => {
      const bytes = fs.readFileSync(path.join(CORPUS, name));
      assert.doesNotThrow(() => JSON.parse(bytes.toString("utf8")));
      assert.equal(sha256(bytes), expectedHash);
      const parsed = JSON.parse(bytes.toString("utf8"));
      assert.ok(Array.isArray(parsed.chapters));
      for (const chapter of parsed.chapters) {
        assert.ok(Array.isArray(chapter));
        for (const verse of chapter) assert.equal(typeof verse, "string");
      }
    });
  }
});

test("C. Matriz contém 54 IDs únicos e caminhos existentes", () => {
  const rows = matrixRows();
  assert.equal(rows.length, 54);
  const ids = rows.map((row) => row.ID);
  assert.deepEqual(ids, Array.from({ length: 54 }, (_, i) => `R${String(i + 1).padStart(3, "0")}`));
  assert.equal(new Set(rows.map((row) => row.referencia)).size, 54, "Referências duplicadas na matriz");
  const index = JSON.parse(fs.readFileSync(path.join(CORPUS, "index.json"), "utf8"));
  for (const row of rows) {
    assert.ok(row.referencia, `${row.ID}: referência vazia`);
    assert.match(row.arquivo_corpus, /^www\/data\/bible\/alm1911\/(?:index|(?:[0-9]|[1-5][0-9]|6[0-5]))\.json$/,
      `${row.ID}: caminho fora do corpus Almeida 1911`);
    assert.ok(fs.statSync(path.join(ROOT, row.arquivo_corpus)).isFile(), `${row.ID}: arquivo inexistente`);
    const coordinates = verseCoordinates(row.referencia, index);
    assert.equal(row.arquivo_corpus, `www/data/bible/alm1911/${coordinates.bookIndex}.json`, `${row.ID}: arquivo não corresponde ao livro`);
    const book = JSON.parse(fs.readFileSync(path.join(ROOT, row.arquivo_corpus), "utf8"));
    assert.ok(coordinates.chapter >= 1 && coordinates.chapter <= book.chapters.length, `${row.ID}: capítulo fora do livro`);
    assert.ok(coordinates.verse >= 1 && coordinates.verse <= book.chapters[coordinates.chapter - 1].length, `${row.ID}: versículo fora do capítulo`);
  }
});

test("D. As 23 correções lexicais documentadas correspondem ao corpus e à base histórica", async (t) => {
  const consolidation = fs.readFileSync(CONSOLIDATION, "utf8");
  const report = fs.readFileSync(GENERAL_REPORT, "utf8");
  const idDeclaration = consolidation.match(/Aplicadas 23 mudanças mínimas nos IDs ([^\n.]+)\./);
  assert.ok(idDeclaration, "Consolidação não declara nominalmente as 23 correções");
  const documentedIds = [...idDeclaration[1].matchAll(/R\d{3}/g)].map((match) => match[0]);
  assert.deepEqual(documentedIds, REQUIRED_LEXICAL_IDS);
  assert.equal(new Set(documentedIds).size, 23);

  const detailPattern = /^- \*\*(R\d{3}) \(([^)]+)\):\*\* `(.+?)` → `(.+?)` — `([^`]+)` chapters\[(\d+)\]\[(\d+)\]$/gm;
  const details = new Map();
  for (const match of report.matchAll(detailPattern)) {
    if (REQUIRED_LEXICAL_IDS.includes(match[1])) {
      assert.equal(details.has(match[1]), false, `${match[1]} repetido no relatório detalhado`);
      details.set(match[1], {
        reference: match[2], before: match[3], after: match[4], file: match[5],
        chapterIndex: Number(match[6]), verseIndex: Number(match[7]),
      });
    }
  }
  assert.deepEqual([...details.keys()], REQUIRED_LEXICAL_IDS, "Relatório não contém valores anterior/novo para todos os IDs");

  const rows = new Map(matrixRows().map((row) => [row.ID, row]));
  const index = JSON.parse(fs.readFileSync(path.join(CORPUS, "index.json"), "utf8"));
  for (const id of REQUIRED_LEXICAL_IDS) {
    await t.test(id, () => {
      const item = details.get(id);
      const row = rows.get(id);
      assert.ok(row);
      assert.notEqual(item.before, item.after, `${id}: fonte não mostra alteração lexical`);
      assert.equal(row.arquivo_corpus, item.file, `${id}: matriz e relatório divergem no arquivo`);
      assert.match(row.situacao_atual, /aplicada/i, `${id}: matriz não registra aplicação`);
      const { bookIndex, chapter, verse } = verseCoordinates(row.referencia, index);
      assert.equal(item.file, `www/data/bible/alm1911/${bookIndex}.json`, `${id}: livro/arquivo divergentes`);
      assert.equal(item.chapterIndex, chapter - 1, `${id}: capítulo do relatório diverge da referência`);
      assert.equal(item.verseIndex, verse - 1, `${id}: versículo do relatório diverge da referência`);
      const baseline = readBaseJson(item.file);
      const current = JSON.parse(fs.readFileSync(path.join(ROOT, item.file), "utf8"));
      assert.equal(baseline.chapters[item.chapterIndex][item.verseIndex], item.before, `${id}: texto anterior não confere com a base`);
      assert.equal(current.chapters[item.chapterIndex][item.verseIndex], item.after, `${id}: texto atual não confere com a correção documentada`);
    });
  }
});

test("E. As três divisões preservam os segmentos e a ordem dos versículos", async (t) => {
  const matrix = new Map(matrixRows().map((row) => [row.ID, row]));
  const index = JSON.parse(fs.readFileSync(path.join(CORPUS, "index.json"), "utf8"));
  const specs = [
    { id: "R028", reference: "1 Samuel 20:42", nextVerse: 43 },
    { id: "R034", reference: "1 Reis 22:53", nextVerse: 54 },
    { id: "R053", reference: "3 João 1:14", nextVerse: 15 },
  ];
  for (const spec of specs) {
    await t.test(`${spec.id} — ${spec.reference}/${spec.nextVerse}`, () => {
      const row = matrix.get(spec.id);
      assert.ok(row);
      assert.equal(row.referencia, spec.reference);
      assert.match(row.situacao_atual, /Limite de versículo corrigido/);
      const { bookIndex, chapter, verse } = verseCoordinates(row.referencia, index);
      assert.equal(row.arquivo_corpus, `www/data/bible/alm1911/${bookIndex}.json`);
      const base = readBaseJson(row.arquivo_corpus);
      const current = JSON.parse(fs.readFileSync(path.join(ROOT, row.arquivo_corpus), "utf8"));
      const beforeChapter = base.chapters[chapter - 1];
      const afterChapter = current.chapters[chapter - 1];
      assert.equal(beforeChapter.length, verse, "Base não corresponde ao limite agregado documentado");
      assert.equal(afterChapter.length, spec.nextVerse, "Versículo separado ausente ou índice inesperado");
      const original = beforeChapter[verse - 1];
      const first = afterChapter[verse - 1];
      const second = afterChapter[spec.nextVerse - 1];
      assert.equal(typeof first, "string");
      assert.equal(typeof second, "string");
      assert.notEqual(first.trim(), "");
      assert.notEqual(second.trim(), "");
      assert.equal(original.trimEnd(), (first + second).trimEnd(), "Concatenação textual não preserva o conteúdo anterior");
    });
  }
});

test("F. R011 continua pendente e 1 Samuel 15:9 não mudou em relação à base", () => {
  const row = matrixRows().find((item) => item.ID === "R011");
  assert.ok(row);
  assert.equal(row.referencia, "1 Samuel 15:9");
  assert.match(row.correcao_proposta, /detruiram.*destruiram/);
  assert.match(row.situacao_atual, /Suspensa|Não aplicada/i);
  assert.match(fs.readFileSync(CONSOLIDATION, "utf8"), /R011.*suspenso/i);
  assert.match(fs.readFileSync(R011_REPORT, "utf8"), /NAO_APLICADA_PENDENTE_DE_EVIDENCIA/);
  assert.match(fs.readFileSync(R011_ERRATA, "utf8"), /NAO_APLICADA_PENDENTE_DE_EVIDENCIA/);
  const index = JSON.parse(fs.readFileSync(path.join(CORPUS, "index.json"), "utf8"));
  const { bookIndex, chapter, verse } = verseCoordinates(row.referencia, index);
  assert.equal(row.arquivo_corpus, `www/data/bible/alm1911/${bookIndex}.json`);
  const current = JSON.parse(fs.readFileSync(path.join(ROOT, row.arquivo_corpus), "utf8"));
  const baseline = readBaseJson(row.arquivo_corpus);
  assert.equal(current.chapters[chapter - 1][verse - 1], baseline.chapters[chapter - 1][verse - 1]);
  assert.match(current.chapters[chapter - 1][verse - 1], /detruiram/);
  assert.doesNotMatch(current.chapters[chapter - 1][verse - 1], /destruiram/);
});

test("G. Os 51 JSONs não selecionados continuam idênticos à base", async (t) => {
  const selectedPaths = new Set([...SELECTED_HASHES.keys()].map((name) => `www/data/bible/alm1911/${name}`));
  const unaffected = ["www/data/bible/alm1911/index.json", ...Array.from({ length: 66 }, (_, i) => `www/data/bible/alm1911/${i}.json`)]
    .filter((relativePath) => !selectedPaths.has(relativePath));
  assert.equal(unaffected.length, 51);
  for (const relativePath of unaffected) {
    await t.test(relativePath, () => {
      const current = fs.readFileSync(path.join(ROOT, relativePath));
      const baseline = execFileSync("git", ["show", `${BASE_OID}:${relativePath}`], {
        cwd: ROOT, encoding: "buffer", maxBuffer: 32 * 1024 * 1024,
      });
      assert.deepEqual(current, baseline);
    });
  }
});
