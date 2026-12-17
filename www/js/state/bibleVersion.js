// Estado da versão da Bíblia selecionada, centralizado e persistido.
// O bibleRepository.js lê o valor
// atual para saber qual arquivo de dados carregar.
import { getItem, setItem, STORAGE_KEYS } from '../utils/storage.js';
import { BIBLE_VERSIONS, DEFAULT_BIBLE_VERSION } from '../../data/bibleVersions.js';

const listeners = new Set();
let currentVersion = getItem(STORAGE_KEYS.bibleVersion, DEFAULT_BIBLE_VERSION);

// Corrige seleções antigas, inválidas ou versões que não estão disponíveis.
const storedVersion = BIBLE_VERSIONS.find((version) =>
  version.id === currentVersion && version.available !== false
);
if (!storedVersion) {
  currentVersion = DEFAULT_BIBLE_VERSION;
  setItem(STORAGE_KEYS.bibleVersion, currentVersion);
}

export function getBibleVersion() {
  return currentVersion;
}

export function getBibleVersionMeta() {
  return BIBLE_VERSIONS.find((version) => version.id === currentVersion);
}

export function setBibleVersion(id) {
  const meta = BIBLE_VERSIONS.find((version) => version.id === id);
  if (!meta || meta.available === false) {
    throw new Error(`Versão bíblica indisponível: ${id}`);
  }
  currentVersion = meta.id;
  setItem(STORAGE_KEYS.bibleVersion, currentVersion);
  listeners.forEach((fn) => fn(currentVersion));
}

export function onBibleVersionChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
