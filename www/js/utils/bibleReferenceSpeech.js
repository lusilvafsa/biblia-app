const LIVROS_BIBLICOS = [
  'Lamentações de Jeremias',
  '1 Tessalonicenses', '2 Tessalonicenses',
  '1 Coríntios', '2 Coríntios',
  '1 Crônicas', '2 Crônicas',
  '1 Samuel', '2 Samuel',
  '1 Reis', '2 Reis',
  '1 Timóteo', '2 Timóteo',
  '1 Pedro', '2 Pedro',
  '1 João', '2 João', '3 João',
  'Gênesis', 'Êxodo', 'Levítico', 'Números', 'Deuteronômio',
  'Josué', 'Juízes', 'Rute', 'Esdras', 'Neemias', 'Ester',
  'Jó', 'Salmos', 'Salmo', 'Provérbios', 'Eclesiastes',
  'Cânticos', 'Isaías', 'Jeremias', 'Ezequiel', 'Daniel',
  'Oséias', 'Joel', 'Amós', 'Obadias', 'Jonas', 'Miquéias',
  'Naum', 'Habacuque', 'Sofonias', 'Ageu', 'Zacarias',
  'Malaquias', 'Mateus', 'Marcos', 'Lucas', 'João', 'Atos',
  'Romanos', 'Gálatas', 'Efésios', 'Filipenses', 'Colossenses',
  'Tito', 'Filemom', 'Hebreus', 'Tiago', 'Judas', 'Apocalipse'
];

const FORMAS_NUMERADAS = [
  [/^1 Samuel\b/i, 'Primeiro Samuel'],
  [/^2 Samuel\b/i, 'Segundo Samuel'],
  [/^1 Reis\b/i, 'Primeiro Reis'],
  [/^2 Reis\b/i, 'Segundo Reis'],
  [/^1 Crônicas\b/i, 'Primeiras Crônicas'],
  [/^2 Crônicas\b/i, 'Segundas Crônicas'],
  [/^1 Coríntios\b/i, 'Primeira aos Coríntios'],
  [/^2 Coríntios\b/i, 'Segunda aos Coríntios'],
  [/^1 Tessalonicenses\b/i, 'Primeira aos Tessalonicenses'],
  [/^2 Tessalonicenses\b/i, 'Segunda aos Tessalonicenses'],
  [/^1 Timóteo\b/i, 'Primeira a Timóteo'],
  [/^2 Timóteo\b/i, 'Segunda a Timóteo'],
  [/^1 Pedro\b/i, 'Primeira Carta de Pedro'],
  [/^2 Pedro\b/i, 'Segunda Carta de Pedro'],
  [/^1 João\b/i, 'Primeira Carta de João'],
  [/^2 João\b/i, 'Segunda Carta de João'],
  [/^3 João\b/i, 'Terceira Carta de João']
];

export function referenciaParaFala(ref) {
  let referencia = String(ref || '').trim()
    .replace(/\s*\((?:ACF|ARC|ARA|NVI|NVT|NTLH)\)\s*$/i, '')
    .replace(/[–—]/g, '-');

  if (!referencia) return '';

  const salmos = referencia.match(
    /^Salmos?\s+(\d+)(?:\s*:\s*(\d+)(?:\s*-\s*(\d+))?)?$/i
  );

  if (salmos) {
    if (!salmos[2]) return `Salmos, capítulo ${salmos[1]}`;
    if (salmos[3]) {
      return `Salmos ${salmos[1]}, versículos ${salmos[2]} a ${salmos[3]}`;
    }
    return `Salmos ${salmos[1]}, versículo ${salmos[2]}`;
  }

  for (const [padrao, forma] of FORMAS_NUMERADAS) {
    if (padrao.test(referencia)) {
      referencia = referencia.replace(padrao, forma);
      break;
    }
  }

  return referencia
    .replace(
      /^(.+?)\s+(\d+):(\d+)\s*-\s*(\d+)$/,
      '$1, capítulo $2, versículos $3 a $4'
    )
    .replace(
      /^(.+?)\s+(\d+):(\d+)$/,
      '$1, capítulo $2, versículo $3'
    )
    .replace(
      /^(.+?)\s+(\d+)\s*-\s*(\d+)$/,
      '$1, capítulos $2 a $3'
    )
    .replace(
      /^([^,]+?)\s+(\d+)$/,
      '$1, capítulo $2'
    );
}

const LIVROS_REGEX = LIVROS_BIBLICOS
  .sort((a, b) => b.length - a.length)
  .map(nome => nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  .join('|');

const REFERENCIA_EM_TEXTO = new RegExp(
  `(^|[^\\p{L}\\p{N}])(${LIVROS_REGEX})\\s+(\\d+)` +
  `(?:\\s*:\\s*(\\d+)(?:\\s*[–—-]\\s*(\\d+))?` +
  `|\\s*[–—-]\\s*(\\d+))?` +
  `(?:\\s*\\((?:ACF|ARC|ARA|NVI|NVT|NTLH)\\))?` +
  `(?=$|[^\\p{L}\\p{N}])`,
  'giu'
);

function contextoDoLivro(contexto) {
  if (typeof contexto === 'string') return contexto.trim();
  if (!contexto || typeof contexto !== 'object') return '';
  return String(contexto.bookName || contexto.livro || '').trim();
}

function pareceNumeroNaoBiblico(texto, inicio, fim) {
  const antes = texto.slice(Math.max(0, inicio - 32), inicio);
  const depois = texto.slice(fim, Math.min(texto.length, fim + 28));
  return /(?:às?|horário|horas?|data|proporção|razão|relação|taxa|placar|resultado)\s*(?:(?:de|é|foi|era|marcou)\s*)?$/iu.test(antes) ||
    /^\s*(?:h\b|horas?\b|em\s+ponto\b|do\s+dia\b)/iu.test(depois) ||
    /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/.test(antes + texto.slice(inicio, fim) + depois) ||
    /\b\d{4}-\d{2}-\d{2}[T ]\d{1,2}:\d{2}\b/.test(antes + texto.slice(inicio, fim) + depois);
}

export function normalizarReferenciasBiblicasParaFala(texto, contextoBiblico = null) {
  if (typeof texto !== 'string' || !texto) return '';
  let resultado = texto.replace(
    REFERENCIA_EM_TEXTO,
    (trecho, prefixo, livro, capitulo, versiculo, fimVersiculos, fimCapitulos) => {
      const referencia = `${livro} ${capitulo}` +
        (versiculo ? `:${versiculo}${fimVersiculos ? `-${fimVersiculos}` : ''}` : '') +
        (fimCapitulos ? `-${fimCapitulos}` : '');

      return `${prefixo}${referenciaParaFala(referencia)}`;
    }
  );

  // Alguns campos editoriais antigos omitem o livro em referências como
  // "6:15". Só os tratamos quando o estudo fornece o livro e o número não
  // está em um contexto típico de hora, data ou proporção. O texto visual
  // nunca passa por esta função: ela é usada apenas na montagem da fala.
  const livro = contextoDoLivro(contextoBiblico);
  if (!livro) return resultado;
  const referenciaNumerica = /(?<![\p{L}\p{N}])([1-9]\d{0,2})\s*:\s*([1-9]\d{0,2})(?:\s*[–—-]\s*([1-9]\d{0,2}))?(?![\p{L}\p{N}])/gu;
  resultado = resultado.replace(referenciaNumerica, (trecho, capitulo, versiculo, fim, offset, string) => {
    if (pareceNumeroNaoBiblico(string, offset, offset + trecho.length)) return trecho;
    return fim
      ? `capítulo ${capitulo}, versículos ${versiculo} a ${fim}`
      : `capítulo ${capitulo}, versículo ${versiculo}`;
  });
  return resultado;
}
