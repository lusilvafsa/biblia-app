// Grifos de versículos por cor temática. Funciona sem login (salvo só no
// aparelho); quando o usuário entra na conta, sincroniza com o Supabase e
// mescla com o que já existia na nuvem — igual ao que já acontece com
// favoritos e anotações.
import { setItem, getItemStatus, STORAGE_KEYS } from '../utils/storage.js';
import { supabase } from '../supabaseClient.js';
import { usuarioAtual } from '../supabaseAuth.js';

export const HIGHLIGHT_COLORS = [
  { id: 'amarelo', label: 'Promessa', hex: '#f2c94c' },
  { id: 'azul', label: 'Ensino', hex: '#56ccf2' },
  { id: 'verde', label: 'Crescimento', hex: '#6fcf97' },
  { id: 'rosa', label: 'Advertência', hex: '#eb5757' },
  { id: 'laranja', label: 'Gratidão', hex: '#f2994a' },
  { id: 'roxo', label: 'Oração', hex: '#a78bfa' },
  { id: 'rosado', label: 'Amor', hex: '#f472b6' },
  { id: 'cinza', label: 'Reflexão', hex: '#9ca3af' },
];

function getUser() {
  return usuarioAtual();
}

function getStorageKey(user = getUser()) {
  return user
    ? `${STORAGE_KEYS.highlights}:${user.id}`
    : STORAGE_KEYS.highlights;
}

function objetoValido(valor) {
  return !!valor && typeof valor === 'object' && !Array.isArray(valor) &&
    Object.getPrototypeOf(valor) === Object.prototype;
}

function chaveValida(chave) {
  if (typeof chave !== 'string' || !/^(0|[1-9]\d{0,2})-(0|[1-9]\d{0,2})-(0|[1-9]\d{0,2})$/.test(chave)) return false;
  const [livro, capitulo, versiculo] = chave.split('-').map(Number);
  return livro >= 0 && livro <= 65 &&
    capitulo >= 0 && capitulo <= 149 &&
    versiculo >= 0 && versiculo <= 999;
}

function corValida(cor) {
  return HIGHLIGHT_COLORS.some((item) => item.id === cor);
}

function mapaValido(valor) {
  return objetoValido(valor) && Object.entries(valor).every(
    ([chave, cor]) => chaveValida(chave) && corValida(cor)
  );
}

// Distingue chave ausente de dados corrompidos/indisponíveis.
// Em estado protegido, nenhuma escrita deve substituir o conteúdo bruto.
function readAllStatus(user = getUser()) {
  const estado = getItemStatus(getStorageKey(user));
  if (estado.status === 'missing') {
    return { ok: true, data: {}, snapshot: estado };
  }
  if (estado.status !== 'ok' || !mapaValido(estado.value)) {
    return { ok: false, data: {}, snapshot: estado, reason: estado.status };
  }
  return { ok: true, data: estado.value, snapshot: estado };
}

function readAll(user = getUser()) {
  const estado = readAllStatus(user);
  return estado.ok ? estado.data : {};
}

function writeAll(data, user = getUser(), snapshot = null) {
  if (!mapaValido(data)) return false;
  const chave = getStorageKey(user);
  const atual = getItemStatus(chave);
  if (atual.status === 'corrupt' || atual.status === 'unavailable') return false;
  if (snapshot) {
    if (atual.status !== snapshot.status || atual.raw !== snapshot.raw) return false;
  }
  return setItem(chave, data) === true;
}

function syncItem(chave, colorId) {
  const user = getUser();
  if (!user) return;

  const [b, c, v] = chave.split('-').map(Number);

  void supabase
    .from('user_highlights')
    .upsert(
      {
        user_id: user.id,
        id: chave,
        book_index: b,
        chapter_index: c,
        verse_index: v,
        color_id: colorId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,id' }
    )
    .then(({ error }) => {
      if (error) console.error('[Supabase] Erro ao enviar grifo:', error);
    });
}

function deleteItemCloud(chave) {
  const user = getUser();
  if (!user) return;

  void supabase
    .from('user_highlights')
    .delete()
    .eq('user_id', user.id)
    .eq('id', chave)
    .then(({ error }) => {
      if (error) console.error('[Supabase] Erro ao remover grifo:', error);
    });
}

export const highlightRepository = {
  async syncWithCloud(user = getUser(), detalhado = false) {
    if (!user) return {};

    const estadoLocal = readAllStatus(user);
    if (!estadoLocal.ok) {
      console.warn('[Grifos] Sincronização suspensa: armazenamento local protegido.');
      return detalhado
        ? { dados: {}, sincronizado: false, motivo: 'armazenamento-protegido' }
        : {};
    }
    const local = estadoLocal.data;

    try {
      const { data, error } = await supabase
        .from('user_highlights')
        .select('id, color_id')
        .eq('user_id', user.id);

      if (error) throw error;

      const merged = { ...local };
      let registrosRemotosInvalidos = 0;
      (data || []).forEach((row) => {
        if (!objetoValido(row) || !chaveValida(row.id) || !corValida(row.color_id)) {
          registrosRemotosInvalidos++;
          return;
        }
        if (!Object.prototype.hasOwnProperty.call(merged, row.id)) merged[row.id] = row.color_id;
      });
      if (registrosRemotosInvalidos) {
        console.warn(`[Grifos] ${registrosRemotosInvalidos} registro(s) remoto(s) inválido(s) foram ignorados.`);
      }

      // Mantém a gravação vinculada à conta capturada no início.
      if (!writeAll(merged, user, estadoLocal.snapshot)) {
        console.warn('[Grifos] Sincronização suspensa: não foi possível gravar localmente.');
        return detalhado
          ? { dados: local, sincronizado: false, motivo: 'falha-gravacao-local' }
          : local;
      }

      const rows = Object.entries(merged).map(([chave, colorId]) => {
        const [b, c, v] = chave.split('-').map(Number);
        return {
          user_id: user.id,
          id: chave,
          book_index: b,
          chapter_index: c,
          verse_index: v,
          color_id: colorId,
          updated_at: new Date().toISOString(),
        };
      });

      if (rows.length > 0) {
        const { error: upsertError } = await supabase
          .from('user_highlights')
          .upsert(rows, { onConflict: 'user_id,id' });

        if (upsertError) throw upsertError;
      }

      return detalhado ? { dados: merged, sincronizado: true } : merged;
    } catch (e) {
      console.error('[Supabase] Erro ao sincronizar grifos:', e);
      const dados = readAll(user);
      return detalhado
        ? { dados, sincronizado: false, motivo: 'falha-supabase' }
        : dados;
    }
  },

  async importMap(incoming) {
    const user = getUser();
    if (!user) return { ok: false, adicionados: 0, mantidos: 0, motivo: 'sem-login' };
    if (!objetoValido(incoming)) {
      return { ok: false, adicionados: 0, mantidos: 0, motivo: 'entrada-invalida' };
    }

    const estado = readAllStatus(user);
    if (!estado.ok) {
      return { ok: false, adicionados: 0, mantidos: 0, motivo: 'armazenamento-protegido' };
    }

    const merged = { ...estado.data };
    let adicionados = 0;
    let mantidos = 0;
    let descartados = 0;
    for (const [chave, cor] of Object.entries(incoming)) {
      if (!chaveValida(chave) || !corValida(cor)) {
        descartados++;
        continue;
      }
      if (Object.prototype.hasOwnProperty.call(merged, chave)) {
        mantidos++;
      } else {
        merged[chave] = cor;
        adicionados++;
      }
    }

    if (!writeAll(merged, user, estado.snapshot)) {
      return { ok: false, adicionados: 0, mantidos, motivo: 'falha-gravacao-local' };
    }
    const sincronizacao = await this.syncWithCloud(user, true);
    return {
      ok: true,
      adicionados,
      mantidos,
      sincronizacao: sincronizacao.sincronizado ? 'ok' : 'pendente',
      descartados,
    };
  },

  exportAll() {
    const estado = readAllStatus();
    if (!estado.ok) throw new Error('Não foi possível exportar os grifos: armazenamento protegido ou inválido.');
    return { ...estado.data };
  },
  getAll() {
    return readAll();
  },
  get(bookIndex, chapterIndex, verseIndex) {
    const all = readAll();
    return all[`${bookIndex}-${chapterIndex}-${verseIndex}`] || null;
  },
  set(bookIndex, chapterIndex, verseIndex, colorId) {
    if (![bookIndex, chapterIndex, verseIndex].every(
      (n) => Number.isInteger(n) && n >= 0 && n < 1000
    )) return false;
    if (!corValida(colorId)) {
      return false;
    }
    const estado = readAllStatus();
    if (!estado.ok) return false;
    const chave = `${bookIndex}-${chapterIndex}-${verseIndex}`;
    const all = { ...estado.data, [chave]: colorId };
    if (!writeAll(all, getUser(), estado.snapshot)) return false;
    syncItem(chave, colorId);
    return true;
  },
  remove(bookIndex, chapterIndex, verseIndex) {
    if (![bookIndex, chapterIndex, verseIndex].every(
      (n) => Number.isInteger(n) && n >= 0 && n < 1000
    )) return false;
    const estado = readAllStatus();
    if (!estado.ok) return false;
    const chave = `${bookIndex}-${chapterIndex}-${verseIndex}`;
    const all = { ...estado.data };
    delete all[chave];
    if (!writeAll(all, getUser(), estado.snapshot)) return false;
    deleteItemCloud(chave);
    return true;
  },
};

