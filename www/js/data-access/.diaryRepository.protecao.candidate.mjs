// Diário de Estudo: temas e passagens associadas. Fica salvo só no aparelho
// (funciona sem login); exportar e importar servem de cópia de segurança.
import { getItemStatus, setItem } from '../utils/storage.js';

const CHAVE = 'biblia:study-diary';

function ler() {
  const resultado = getItemStatus(CHAVE);

  if (resultado.status === 'missing') {
    return { temas: [], raw: resultado.raw, status: resultado.status };
  }

  if (resultado.status !== 'ok') return null;
  if (!validarDiario(resultado.value)) return null;

  return {
    temas: resultado.value,
    raw: resultado.raw,
    status: resultado.status,
  };
}

function estado() {
  const resultado = getItemStatus(CHAVE);

  if (resultado.status === 'missing') {
    return { protegido: false, motivo: 'missing' };
  }

  if (resultado.status !== 'ok') {
    return { protegido: true, motivo: resultado.status };
  }

  if (!validarDiario(resultado.value)) {
    return { protegido: true, motivo: 'invalid' };
  }

  return { protegido: false, motivo: 'ok' };
}

function gravar(temas, leitura) {
  if (!leitura || !validarDiario(temas)) return false;

  // Recusa a gravação se o conteúdo mudou desde esta leitura.
  const atual = getItemStatus(CHAVE);
  if (atual.status !== leitura.status) return false;
  if (atual.raw !== leitura.raw) return false;

  if (atual.status === 'ok' && !validarDiario(atual.value)) {
    return false;
  }
  if (atual.status !== 'ok' && atual.status !== 'missing') {
    return false;
  }

  return setItem(CHAVE, temas);
}

function agora() {
  return new Date().toISOString();
}

function novoId(prefixo) {
  return prefixo + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
}

function novoIdUnico(prefixo, usados) {
  let id;
  do {
    id = novoId(prefixo);
  } while (usados.has(id));
  usados.add(id);
  return id;
}

function idSeguro(valor, prefixo) {
  const limpo = String(valor || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60);
  return limpo || novoId(prefixo);
}

function inteiro(v) {
  return Number.isInteger(v) && v >= 0 ? v : null;
}

function limparPassagem(p) {
  if (!p) return null;
  const bookIndex = inteiro(p.bookIndex);
  const chapterIndex = inteiro(p.chapterIndex);
  const verseStart = inteiro(p.verseStart);
  let verseEnd = inteiro(p.verseEnd);
  if (bookIndex === null || chapterIndex === null || verseStart === null) return null;
  if (verseEnd === null || verseEnd < verseStart) verseEnd = verseStart;
  return {
    id: idSeguro(p.id, 'p'),
    bookIndex,
    bookName: String(p.bookName || '').slice(0, 60),
    chapterIndex,
    verseStart,
    verseEnd,
    nota: String(p.nota || '').slice(0, 4000),
  };
}

function normalizarTema(t, idsTemas) {
  if (!t || typeof t !== 'object' || Array.isArray(t)) return null;

  const nome = typeof t.nome === 'string' ? t.nome.trim().slice(0, 80) : '';
  if (!nome) return null;

  const idValido = typeof t.id === 'string' &&
    /^[a-zA-Z0-9_-]{1,60}$/.test(t.id);
  const id = idValido && !idsTemas.has(t.id)
    ? t.id
    : novoIdUnico('tema', idsTemas);

  if (idValido) idsTemas.add(id);

  const idsPassagens = new Set();
  const passagens = [];

  if (Array.isArray(t.passagens)) {
    for (const bruta of t.passagens) {
      if (!bruta || typeof bruta !== 'object' || Array.isArray(bruta)) continue;

      const passagem = limparPassagem(bruta);
      if (!passagem) continue;

      if (idsPassagens.has(passagem.id)) {
        passagem.id = novoIdUnico('p', idsPassagens);
      } else {
        idsPassagens.add(passagem.id);
      }

      passagens.push(passagem);
    }
  }

  return {
    id,
    nome,
    descricao: String(t.descricao || '').trim().slice(0, 500),
    passagens,
    criadoEm: typeof t.criadoEm === 'string' ? t.criadoEm : '',
    atualizadoEm: typeof t.atualizadoEm === 'string' ? t.atualizadoEm : '',
  };
}


function validarPassagem(p, idsPassagens) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return false;
  if (typeof p.id !== 'string' || !/^[a-zA-Z0-9_-]{1,60}$/.test(p.id)) return false;
  if (idsPassagens.has(p.id)) return false;

  const camposNumericos = ['bookIndex', 'chapterIndex', 'verseStart', 'verseEnd'];
  if (!camposNumericos.every((campo) => inteiro(p[campo]) !== null)) return false;
  if (p.verseEnd < p.verseStart) return false;

  if (p.bookName !== undefined && typeof p.bookName !== 'string') return false;
  if (p.nota !== undefined && typeof p.nota !== 'string') return false;
  if (p.bookName?.length > 60 || p.nota?.length > 4000) return false;

  idsPassagens.add(p.id);
  return true;
}

function validarTema(t, idsTemas) {
  if (!t || typeof t !== 'object' || Array.isArray(t)) return false;
  if (typeof t.id !== 'string' || !/^[a-zA-Z0-9_-]{1,60}$/.test(t.id)) return false;
  if (idsTemas.has(t.id)) return false;
  if (typeof t.nome !== 'string' || !t.nome.trim() || t.nome.length > 80) return false;
  if (t.descricao !== undefined && typeof t.descricao !== 'string') return false;
  if (t.descricao?.length > 500) return false;
  if (!Array.isArray(t.passagens)) return false;
  if (t.criadoEm !== undefined && typeof t.criadoEm !== 'string') return false;
  if (t.atualizadoEm !== undefined && typeof t.atualizadoEm !== 'string') return false;

  const idsPassagens = new Set();
  for (const passagem of t.passagens) {
    if (!validarPassagem(passagem, idsPassagens)) return false;
  }

  idsTemas.add(t.id);
  return true;
}

function validarDiario(temas) {
  if (!Array.isArray(temas)) return false;
  const idsTemas = new Set();
  for (const tema of temas) {
    if (!validarTema(tema, idsTemas)) return false;
  }
  return true;
}

// Limites aplicados ao resultado completo de uma importação/mesclagem.
function validarLimitesImportacao(temas) {
  if (!Array.isArray(temas) || temas.length > 100) return false;

  let totalPassagens = 0;
  for (const tema of temas) {
    if (!Array.isArray(tema.passagens) || tema.passagens.length > 500) {
      return false;
    }

    totalPassagens += tema.passagens.length;
    if (totalPassagens > 2000) return false;
  }

  return true;
}

function mesmaPassagem(a, b) {
  return a.bookIndex === b.bookIndex && a.chapterIndex === b.chapterIndex &&
    a.verseStart === b.verseStart && a.verseEnd === b.verseEnd;
}

export const diaryRepository = {
  estado,

  listar() {
    const leitura = ler();
    if (!leitura) return [];
    const temas = leitura.temas;
    return temas.slice().sort((a, b) =>
      String(b.atualizadoEm || '').localeCompare(String(a.atualizadoEm || ''))
    );
  },

  obter(id) {
    const leitura = ler();
    if (!leitura) return null;
    const temas = leitura.temas;
    return temas.find((t) => t.id === id) || null;
  },

  criar(dados = {}) {
    const leitura = ler();
    if (!leitura) return 'protegido';
    const temas = leitura.temas;

    const nomeLimpo = String(dados.nome || '').trim().slice(0, 80);
    if (!nomeLimpo) return null;

    const tema = {
      id: novoId('tema'),
      nome: nomeLimpo,
      descricao: String(dados.descricao || '').trim().slice(0, 500),
      passagens: [],
      criadoEm: agora(),
      atualizadoEm: agora(),
    };

    temas.push(tema);
    if (!gravar(temas, leitura)) return 'falha';
    return tema;
  },

  // Cria o tema e associa os intervalos em uma única gravação.
  criarComIntervalos(dados = {}, info, intervalos) {
    const leitura = ler();
    if (!leitura) return 'protegido';
    const temas = leitura.temas;

    const nomeLimpo = String(dados.nome || '').trim().slice(0, 80);
    if (!nomeLimpo) return null;

    if (!info || typeof info !== 'object' ||
        !Array.isArray(intervalos) || intervalos.length === 0) return null;

    const passagens = [];
    const idsPassagens = new Set();

    for (const intervalo of intervalos) {
      if (!Array.isArray(intervalo) || intervalo.length !== 2) return null;

      const [ini, fim] = intervalo;
      if (!Number.isInteger(ini) || !Number.isInteger(fim) ||
          ini < 0 || fim < ini) return null;

      const passagem = limparPassagem({
        bookIndex: info.bookIndex,
        bookName: info.bookName,
        chapterIndex: info.chapterIndex,
        verseStart: ini,
        verseEnd: fim,
      });
      if (!passagem) return null;

      const duplicada = passagens.some((p) => mesmaPassagem(p, passagem));
      if (duplicada) continue;

      passagem.id = novoIdUnico('p', idsPassagens);
      passagens.push(passagem);
    }

    if (!passagens.length) return null;

    const idsTemas = new Set(temas.map((tema) => tema.id));
    const momento = agora();
    const tema = {
      id: novoIdUnico('tema', idsTemas),
      nome: nomeLimpo,
      descricao: String(dados.descricao || '').trim().slice(0, 500),
      passagens,
      criadoEm: momento,
      atualizadoEm: momento,
    };

    temas.push(tema);
    if (!gravar(temas, leitura)) return 'falha';
    return tema;
  },

  atualizar(id, dados = {}) {
    const leitura = ler();
    if (!leitura) return 'protegido';
    const temas = leitura.temas;

    const tema = temas.find((t) => t.id === id);
    const nomeLimpo = String(dados.nome || '').trim().slice(0, 80);
    if (!tema || !nomeLimpo) return null;

    tema.nome = nomeLimpo;
    tema.descricao = String(dados.descricao || '').trim().slice(0, 500);
    tema.atualizadoEm = agora();

    if (!gravar(temas, leitura)) return 'falha';
    return tema;
  },

  excluir(id) {
    const leitura = ler();
    if (!leitura) return 'protegido';
    const temas = leitura.temas;

    const restantes = temas.filter((t) => t.id !== id);
    if (restantes.length === temas.length) return null;

    if (!gravar(restantes, leitura)) return 'falha';
    return true;
  },

  adicionarPassagem(temaId, dados) {
    const leitura = ler();
    if (!leitura) return 'protegido';
    const temas = leitura.temas;

    const tema = temas.find((t) => t.id === temaId);
    const p = limparPassagem(dados);
    if (!tema || !p) return null;
    if (tema.passagens.some((q) => mesmaPassagem(q, p))) return 'duplicada';

    tema.passagens.push(p);
    tema.atualizadoEm = agora();

    if (!gravar(temas, leitura)) return 'falha';
    return 'ok';
  },

  removerPassagem(temaId, passagemId) {
    const leitura = ler();
    if (!leitura) return 'protegido';
    const temas = leitura.temas;

    const tema = temas.find((t) => t.id === temaId);
    if (!tema) return null;

    const restantes = tema.passagens.filter((p) => p.id !== passagemId);
    if (restantes.length === tema.passagens.length) return null;

    tema.passagens = restantes;
    tema.atualizadoEm = agora();

    if (!gravar(temas, leitura)) return 'falha';
    return true;
  },

  salvarNota(temaId, passagemId, nota) {
    const leitura = ler();
    if (!leitura) return 'protegido';
    const temas = leitura.temas;

    const tema = temas.find((t) => t.id === temaId);
    const passagem = tema && tema.passagens.find((p) => p.id === passagemId);
    if (!passagem) return null;

    passagem.nota = String(nota || '').trim().slice(0, 4000);
    tema.atualizadoEm = agora();

    if (!gravar(temas, leitura)) return 'falha';
    return true;
  },

  // Ids dos temas que contêm este versículo (sozinho ou dentro de um trecho).
  temasDoVersiculo(bookIndex, chapterIndex, verseIndex) {
    const leitura = ler();
    if (!leitura) return [];
    const temas = leitura.temas;

    return temas
      .filter((t) => t.passagens.some((p) =>
        p.bookIndex === bookIndex &&
        p.chapterIndex === chapterIndex &&
        verseIndex >= p.verseStart &&
        verseIndex <= (p.verseEnd ?? p.verseStart)
      ))
      .map((t) => t.id);
  },

  // Liga ou desliga um versículo isolado num tema. Retorna true se ficou ligado.
  alternarVersiculo(temaId, info) {
    const leitura = ler();
    if (!leitura) return 'protegido';
    const temas = leitura.temas;

    const tema = temas.find((t) => t.id === temaId);
    if (!tema || !info || typeof info !== 'object') return null;

    const alvo = limparPassagem({
      bookIndex: info.bookIndex,
      bookName: info.bookName,
      chapterIndex: info.chapterIndex,
      verseStart: info.verseIndex,
      verseEnd: info.verseIndex,
    });
    if (!alvo) return null;

    const existente = tema.passagens.find((q) => mesmaPassagem(q, alvo));
    if (existente) {
      tema.passagens = tema.passagens.filter((q) => q !== existente);
    } else {
      tema.passagens.push(alvo);
    }

    tema.atualizadoEm = agora();
    if (!gravar(temas, leitura)) return 'falha';
    return !existente;
  },

  // Liga ou desliga uma seleção (lista de intervalos) num tema.
  alternarIntervalos(temaId, info, intervalos) {
    const leitura = ler();
    if (!leitura) return 'protegido';
    const temas = leitura.temas;

    const tema = temas.find((t) => t.id === temaId);
    if (!tema || !info || typeof info !== 'object' ||
        !Array.isArray(intervalos) || intervalos.length === 0) return null;

    const alvos = [];
    for (const intervalo of intervalos) {
      if (!Array.isArray(intervalo) || intervalo.length !== 2) return null;
      const [ini, fim] = intervalo;
      if (!Number.isInteger(ini) || !Number.isInteger(fim) || ini < 0 || fim < ini) {
        return null;
      }

      const alvo = limparPassagem({
        bookIndex: info.bookIndex,
        bookName: info.bookName,
        chapterIndex: info.chapterIndex,
        verseStart: ini,
        verseEnd: fim,
      });
      if (!alvo) return null;
      if (!alvos.some((a) => mesmaPassagem(a, alvo))) alvos.push(alvo);
    }

    const todos = alvos.every((a) =>
      tema.passagens.some((q) => mesmaPassagem(q, a))
    );

    if (todos) {
      tema.passagens = tema.passagens.filter((q) =>
        !alvos.some((a) => mesmaPassagem(q, a))
      );
    } else {
      alvos.forEach((a) => {
        if (!tema.passagens.some((q) => mesmaPassagem(q, a))) {
          tema.passagens.push(a);
        }
      });
    }

    tema.atualizadoEm = agora();
    if (!gravar(temas, leitura)) return 'falha';
    return !todos;
  },

  exportar(ids) {
    const leitura = ler();
    if (!leitura) return null;
    const todos = leitura.temas;
    if (ids !== undefined && ids !== null && !Array.isArray(ids)) return null;

    const escolhidos = ids && ids.length
      ? todos.filter((t) => ids.includes(t.id))
      : todos;

    return {
      app: 'biblia-de-estudo-ls',
      tipo: 'diario',
      versao: 1,
      exportadoEm: agora(),
      temas: escolhidos,
    };
  },

  exportarRecuperacao() {
    const resultado = getItemStatus(CHAVE);

    if (resultado.status === 'unavailable') return 'indisponivel';
    if (resultado.status === 'missing') return 'nao_necessaria';

    const motivo = resultado.status === 'ok'
      ? (validarDiario(resultado.value) ? 'nao_necessaria' : 'invalid')
      : resultado.status;

    if (motivo === 'nao_necessaria') return 'nao_necessaria';
    if (typeof resultado.raw !== 'string') return 'indisponivel';

    return {
      app: 'biblia-de-estudo-ls',
      tipo: 'diario-recuperacao',
      versao: 1,
      exportadoEm: agora(),
      motivo,
      conteudoBruto: resultado.raw,
    };
  },

  importar(obj) {
    if (!obj || obj.tipo !== 'diario' || !Array.isArray(obj.temas)) {
      return null;
    }

    if (obj.temas.length > 100) return null;

    // Compatibilidade: backups antigos podem não conter o campo passagens.
    // Isso não flexibiliza a validação dos dados já armazenados.
    const temasImportados = obj.temas.map((tema) => {
      if (
        tema && typeof tema === 'object' && !Array.isArray(tema) &&
        !Object.prototype.hasOwnProperty.call(tema, 'passagens')
      ) {
        return { ...tema, passagens: [] };
      }
      return tema;
    });

    let totalPassagens = 0;
    for (const tema of temasImportados) {
      if (!Array.isArray(tema?.passagens)) return null;
      if (tema.passagens.length > 500) return null;

      totalPassagens += tema.passagens.length;
      if (totalPassagens > 2000) return null;
    }

    // Valida o arquivo inteiro antes de tocar nos dados atuais.
    if (!validarDiario(temasImportados)) return null;

    const leitura = ler();
    if (!leitura) return 'protegido';
    const temas = leitura.temas;

    let novos = 0;
    let mesclados = 0;
    let passagens = 0;

    for (const importado of temasImportados) {
      let alvo = temas.find((tema) => tema.id === importado.id);

      if (alvo) {
        mesclados++;
      } else {
        alvo = {
          id: importado.id,
          nome: importado.nome,
          descricao: importado.descricao || '',
          passagens: [],
          criadoEm: importado.criadoEm || agora(),
          atualizadoEm: importado.atualizadoEm || agora(),
        };
        temas.push(alvo);
        novos++;
      }

      const idsPassagens = new Set(alvo.passagens.map((p) => p.id));

      for (const original of importado.passagens) {
        if (alvo.passagens.some((p) => mesmaPassagem(p, original))) {
          continue;
        }

        const passagem = {
          id: original.id,
          bookIndex: original.bookIndex,
          chapterIndex: original.chapterIndex,
          verseStart: original.verseStart,
          verseEnd: original.verseEnd,
        };

        if (original.bookName !== undefined) {
          passagem.bookName = original.bookName;
        }
        if (original.nota !== undefined) {
          passagem.nota = original.nota;
        }

        if (idsPassagens.has(passagem.id)) {
          passagem.id = novoIdUnico('p', idsPassagens);
        } else {
          idsPassagens.add(passagem.id);
        }

        alvo.passagens.push(passagem);
        passagens++;
      }

      alvo.atualizadoEm = agora();
    }

    // A mesclagem também precisa respeitar os limites, não só o arquivo recebido.
    if (!validarLimitesImportacao(temas)) return 'limite';

    if (!gravar(temas, leitura)) return 'falha';
    return { novos, mesclados, passagens };
  },
};
