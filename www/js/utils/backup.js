// Backup e restauração dos dados da conta: favoritos, anotações e grifos.
// O arquivo é um .json com versão, para o formato poder crescer sem quebrar
// backups antigos. Importar NUNCA apaga nada.
import { favoritesRepository } from '../data-access/favoritesRepository.js';
import { highlightRepository, HIGHLIGHT_COLORS } from '../data-access/highlightRepository.js';
import { usuarioAtual } from '../supabaseAuth.js';
import { getItemStatus, STORAGE_KEYS } from '../utils/storage.js';
import { planProgressRepository } from '../data-access/planProgressRepository.js';
import { statsRepository } from '../data-access/statsRepository.js';
import { getReadingPlan } from '../../data/readingPlans.js';

const FORMATO = 'biblia-de-estudo-backup';
const VERSAO = 1;
const MAX_BYTES = 20 * 1024 * 1024;
const MAX_ITENS = 20000;
const CHAVES_PERIGOSAS = ['__proto__', 'constructor', 'prototype'];

function limpaTexto(valor, max) {
  return String(valor)
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .slice(0, max);
}

function indiceValido(valor) {
  return Number.isInteger(valor) && valor >= 0 && valor < 1000;
}

function dataValida(valor) {
  return typeof valor === 'string' &&
    valor.length > 0 &&
    !Number.isNaN(Date.parse(valor));
}

function dataISOValida(valor) {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const [ano, mes, dia] = valor.split('-').map(Number);
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  return data.getUTCFullYear() === ano &&
    data.getUTCMonth() === mes - 1 &&
    data.getUTCDate() === dia;
}

function limparItem(bruto) {
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return null;

  if (
    !indiceValido(bruto.bookIndex) ||
    !indiceValido(bruto.chapterIndex) ||
    !indiceValido(bruto.verseIndex)
  ) return null;

  const idEsperado = `${bruto.bookIndex}-${bruto.chapterIndex}-${bruto.verseIndex}`;
  if (typeof bruto.id !== 'string' || bruto.id !== idEsperado) return null;

  if (
    typeof bruto.bookName !== 'string' ||
    !bruto.bookName.trim() ||
    bruto.bookName.length > 100
  ) return null;

  if (
    typeof bruto.reference !== 'string' ||
    !bruto.reference.trim() ||
    bruto.reference.length > 200
  ) return null;

  if (
    typeof bruto.text !== 'string' ||
    !bruto.text.trim() ||
    bruto.text.length > 5000
  ) return null;

  if (typeof bruto.favorite !== 'boolean') return null;

  if (
    typeof bruto.note !== 'string' ||
    bruto.note.length > 5000
  ) return null;

  if (!dataValida(bruto.createdAt) || !dataValida(bruto.updatedAt)) {
    return null;
  }

  const item = {
    id: bruto.id,
    bookIndex: bruto.bookIndex,
    bookName: limpaTexto(bruto.bookName, 100),
    chapterIndex: bruto.chapterIndex,
    verseIndex: bruto.verseIndex,
    reference: limpaTexto(bruto.reference, 200),
    text: limpaTexto(bruto.text, 5000),
    favorite: bruto.favorite,
    note: limpaTexto(bruto.note, 5000),
    createdAt: bruto.createdAt,
    updatedAt: bruto.updatedAt,
  };

  if (!item.bookName.trim() || !item.reference.trim() || !item.text.trim()) {
    return null;
  }

  if (!item.favorite && !item.note.trim()) return null;

  return item;
}

function limparGrifos(bruto) {
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) {
    return { dados: {}, descartados: bruto == null ? 0 : 1 };
  }
  const grifos = {};
  let descartados = 0;
  const cores = new Set(HIGHLIGHT_COLORS.map((item) => item.id));
  for (const [chave, cor] of Object.entries(bruto)) {
    if (!/^(0|[1-9]\d{0,2})-(0|[1-9]\d{0,2})-(0|[1-9]\d{0,2})$/.test(chave) ||
        !cores.has(cor)) {
      descartados++;
      continue;
    }
    grifos[chave] = cor;
  }
  return { dados: grifos, descartados };
}

function limparPlanos(bruto) {
  const planos = {};
  let descartados = 0;
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) {
    return { dados: planos, descartados: bruto == null ? 0 : 1 };
  }
  for (const [planId, valor] of Object.entries(bruto)) {
    if (CHAVES_PERIGOSAS.includes(planId) || !/^[A-Za-z0-9_-]{1,60}$/.test(planId)) {
      descartados++;
      continue;
    }
    const plano = getReadingPlan(planId);
    if (!plano || !Array.isArray(plano.dias) || !valor ||
        typeof valor !== 'object' || Array.isArray(valor) ||
        !Array.isArray(valor.diasConcluidos)) {
      descartados++;
      continue;
    }
    const validos = new Set(plano.dias.map((d) => d.dia));
    const dias = valor.diasConcluidos;
    const limpos = [...new Set(dias.filter((d) => Number.isInteger(d) && validos.has(d)))];
    descartados += dias.length - limpos.length;
    if (limpos.length > 0) planos[planId] = { diasConcluidos: limpos };
  }
  return { dados: planos, descartados };
}

function limparLeitura(bruto) {
  const vazio = { readDays: [], bestStreak: 0 };
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) {
    return { dados: vazio, descartados: bruto == null ? 0 : 1 };
  }
  const limiteData = new Date();
  limiteData.setDate(limiteData.getDate() + 2);
  const limiteFinal = `${limiteData.getFullYear()}-${String(limiteData.getMonth() + 1).padStart(2, '0')}-${String(limiteData.getDate()).padStart(2, '0')}`;
  const diasPresentes = Object.prototype.hasOwnProperty.call(bruto, 'readDays');
  const diasOriginais = Array.isArray(bruto.readDays) ? bruto.readDays : [];
  const dias = diasOriginais.slice(0, 5000);
  let descartados = diasOriginais.length - dias.length;
  if (diasPresentes && !Array.isArray(bruto.readDays)) descartados++;
  const validos = [];
  const vistos = new Set();
  for (const dia of dias) {
    if (!dataISOValida(dia) || dia < '2020-01-01' || dia > limiteFinal || vistos.has(dia)) {
      descartados++;
      continue;
    }
    vistos.add(dia);
    validos.push(dia);
  }
  const melhorPresente = Object.prototype.hasOwnProperty.call(bruto, 'bestStreak');
  const melhorValida = !melhorPresente ||
    (Number.isInteger(bruto.bestStreak) && bruto.bestStreak >= 0 && bruto.bestStreak <= 5000);
  if (!melhorValida) descartados++;
  return {
    dados: {
      readDays: validos,
      bestStreak: melhorPresente && melhorValida ? bruto.bestStreak : 0,
    },
    descartados,
  };
}

async function lerArquivo(arquivo) {
  if (!arquivo) throw new Error('Nenhum arquivo escolhido.');

  if (!Number.isFinite(arquivo.size) || arquivo.size < 0) {
    throw new Error('Não foi possível verificar o tamanho do arquivo.');
  }
  if (arquivo.size > MAX_BYTES) {
    throw new Error('Arquivo grande demais para ser um backup.');
  }
  if (typeof arquivo.text !== 'function') {
    throw new Error('Não foi possível ler o arquivo selecionado.');
  }

  let dados;
  try {
    dados = JSON.parse(await arquivo.text());
  } catch (_e) {
    throw new Error('O arquivo não é um backup válido.');
  }

  if (!dados || dados.formato !== FORMATO) {
    throw new Error('Este arquivo não é um backup da Bíblia de Estudo.');
  }

  if (!Number.isInteger(dados.versao) || dados.versao < 1) {
    throw new Error('A versão informada no backup é inválida.');
  }
  if (dados.versao > VERSAO) {
    throw new Error('Backup de uma versão mais nova do app. Atualize o app e tente de novo.');
  }

  return dados;
}

export async function exportarBackup({ salvarNoAparelho = false } = {}) {
  if (!usuarioAtual()) throw new Error('Entre na sua conta para gerar o backup.');
  const usuario = usuarioAtual();
  const chaveFavoritos = `${STORAGE_KEYS.favorites}:${usuario.id}`;
  const estadoFavoritos = getItemStatus(chaveFavoritos);
  if (estadoFavoritos.status !== 'missing' &&
      (estadoFavoritos.status !== 'ok' || !Array.isArray(estadoFavoritos.value))) {
    throw new Error('Não foi possível exportar os favoritos: armazenamento protegido ou inválido.');
  }
  const estadoFavoritosDetalhado = favoritesRepository.getAllState();
  if (!estadoFavoritosDetalhado.ok) {
    throw new Error(estadoFavoritosDetalhado.motivo || 'Não foi possível ler os favoritos para o backup.');
  }
  const favoritos = estadoFavoritosDetalhado.items;
  if (!Array.isArray(favoritos) ||
      (estadoFavoritos.status === 'ok' && favoritos.length !== estadoFavoritos.value.length)) {
    throw new Error('Não foi possível exportar os favoritos: há registros inválidos que não podem ser omitidos do backup.');
  }
  // Os métodos exportAll/exportReading lançam erro quando o armazenamento está protegido.
  const grifos = highlightRepository.exportAll();
  const planos = planProgressRepository.exportAll();
  const leitura = statsRepository.exportReading();
  if (!grifos || typeof grifos !== 'object' || Array.isArray(grifos) ||
      !planos || typeof planos !== 'object' || Array.isArray(planos) ||
      !leitura || !Array.isArray(leitura.readDays) ||
      !Number.isInteger(leitura.bestStreak)) {
    throw new Error('Não foi possível gerar o backup: um conjunto de dados está inválido.');
  }
  const backup = {
    formato: FORMATO,
    versao: VERSAO,
    geradoEm: new Date().toISOString(),
    favoritos,
    grifos,
    planos,
    leitura,
  };
  const json = JSON.stringify(backup, null, 2);
  const nome = `biblia-de-estudo-backup-${new Date().toISOString().slice(0, 10)}.json`;
  const resumo = {
    favoritos: favoritos.length,
    grifos: Object.keys(grifos).length,
    planos: Object.keys(planos).length,
    diasLidos: leitura.readDays.length,
  };

  const capSalvar = typeof window !== 'undefined' ? window.Capacitor : null;
  const salvador = salvarNoAparelho && capSalvar && typeof capSalvar.isNativePlatform === 'function' &&
    capSalvar.isNativePlatform() && capSalvar.Plugins ? capSalvar.Plugins.FileSaver : null;
  if (salvador) {
    const r = await salvador.saveFile({ name: nome, data: json });
    return { ...resumo, cancelado: !(r && r.saved) };
  }

  const cap = typeof window !== 'undefined' ? window.Capacitor : null;
  const nativo = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
  const fs = nativo && cap.Plugins ? cap.Plugins.Filesystem : null;
  const share = nativo && cap.Plugins ? cap.Plugins.Share : null;

  if (fs && share) {
    const gravado = await fs.writeFile({ path: nome, data: json, directory: 'CACHE', encoding: 'utf8' });
    try {
      await share.share({
        title: 'Backup da Bíblia de Estudo',
        url: gravado.uri,
        dialogTitle: 'Salvar ou enviar o backup',
      });
    } catch (err) {
      if (!/cancel/i.test(String(err && err.message))) throw err;
      return { ...resumo, cancelado: true };
    }
    return { ...resumo, cancelado: false, compartilhado: true };
  }

  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nome;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return resumo;
}

export async function importarBackup(arquivo) {
  if (!usuarioAtual()) throw new Error('Entre na sua conta para importar um backup.');
  const dados = await lerArquivo(arquivo);
  const todosFavoritos = Array.isArray(dados.favoritos) ? dados.favoritos : [];
  const bruto = todosFavoritos.slice(0, MAX_ITENS);
  const itens = bruto.map(limparItem).filter(Boolean);
  const descartadosPorLimite = Math.max(0, todosFavoritos.length - bruto.length);
  const grifosLimpos = limparGrifos(dados.grifos);
  const planosLimpos = limparPlanos(dados.planos);
  const leituraLimpa = limparLeitura(dados.leitura);
  const grifos = grifosLimpos.dados;
  const planos = planosLimpos.dados;
  const leitura = leituraLimpa.dados;
  const descartadosNaValidacao = grifosLimpos.descartados +
    planosLimpos.descartados + leituraLimpa.descartados;
  if (itens.length === 0 && Object.keys(grifos).length === 0 &&
      Object.keys(planos).length === 0 && leitura.readDays.length === 0 &&
      leitura.bestStreak === 0) {
    throw new Error('O backup não tem nenhum item válido para importar.');
  }
  const resultados = {};

  async function executarEtapa(nome, operacao, verificar = null) {
    try {
      const resultado = await operacao();
      if (!resultado || resultado.ok === false) {
        const motivo = resultado && resultado.motivo
          ? ` (${resultado.motivo})`
          : '';
        throw new Error(`A etapa "${nome}" não foi concluída${motivo}.`);
      }
      if (verificar && !(await verificar(resultado))) {
        throw new Error(`A etapa "${nome}" não foi confirmada na leitura local após a gravação.`);
      }
      resultados[nome] = resultado;
      return resultado;
    } catch (erro) {
      const concluidas = Object.keys(resultados);
      const resumo = concluidas.length
        ? ` Etapas concluídas antes da falha: ${concluidas.join(', ')}.`
        : ' Nenhuma etapa foi confirmada como concluída.';
      const mensagem = erro && erro.message
        ? erro.message
        : 'Falha inesperada durante a importação.';
      const parcial = new Error(
        `Importação interrompida em "${nome}": ${mensagem}${resumo} A etapa que falhou pode ter gravado dados antes da falha de confirmação. Os dados gravados não foram revertidos; confira o conteúdo antes de tentar novamente.`
      );
      parcial.name = 'BackupImportError';
      parcial.etapa = nome;
      parcial.resultadosParciais = { ...resultados };
      throw parcial;
    }
  }

  const rFav = await executarEtapa(
    'favoritos',
    () => favoritesRepository.importItems(itens),
    () => {
      const estado = favoritesRepository.getAllState();
      if (!estado.ok) return false;
      const idsSalvos = new Set(estado.items.map((item) => item.id));
      return itens.every((item) => idsSalvos.has(item.id));
    }
  );
  const rGri = await executarEtapa('grifos',
    () => highlightRepository.importMap(grifos),
    () => {
      const salvos = highlightRepository.exportAll();
      return Object.entries(grifos).every(([chave, cor]) =>
        salvos[chave] === cor);
    });
  const rPla = await executarEtapa('planos',
    () => planProgressRepository.importPlans(planos),
    () => {
      const salvos = planProgressRepository.exportAll();
      return Object.entries(planos).every(([planId, info]) =>
        info.diasConcluidos.every((dia) =>
          salvos[planId]?.diasConcluidos?.includes(dia)));
    });
  const rLei = await executarEtapa('leitura',
    () => statsRepository.importReading(leitura),
    () => {
      const salvos = statsRepository.exportReading();
      return leitura.readDays.every((dia) => salvos.readDays.includes(dia)) &&
        salvos.bestStreak >= leitura.bestStreak;
    });

  return {
    ok: true,
    parcial: false,
    favoritos: rFav,
    grifos: rGri,
    planos: rPla,
    leitura: rLei,
    descartados: descartadosPorLimite + bruto.length - itens.length +
      descartadosNaValidacao + (rFav.descartados || 0) +
      (rGri.descartados || 0) + (rPla.descartados || 0),
  };
}
