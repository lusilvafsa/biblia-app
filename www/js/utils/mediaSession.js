// Fachada da sessão única de mídia compartilhada. O serviço Android continua
// dono dos controles nativos; esta camada coordena a Media Session do browser.
import { audioPlaybackController } from '../features/audio/audioPlaybackController.mjs';
import { createMediaSessionManager } from './mediaSessionCore.mjs';

function getNativePlugin() {
  try {
    const capacitor = globalThis.window?.Capacitor;
    if (capacitor?.isNativePlatform?.()) {
      return capacitor.Plugins?.MediaNotification || null;
    }
  } catch (_error) {
    // Navegador sem Capacitor.
  }
  return null;
}

function getBrowserMediaSession() {
  try {
    const capacitor = globalThis.window?.Capacitor;
    if (capacitor?.isNativePlatform?.()) return null;
  } catch (_error) {
    // Continua com a API do navegador se a detecção do Capacitor falhar.
  }
  return globalThis.navigator?.mediaSession || null;
}

async function syncNativeNotification(playing, title, artist) {
  const plugin = getNativePlugin();
  if (!plugin?.update) return;
  await plugin.update({ title, artist, playing });
}

const manager = createMediaSessionManager({
  controller: audioPlaybackController,
  getMediaSession: getBrowserMediaSession,
  syncNativeNotification,
});

export const isMediaSessionSupported = () => manager.isSupported();
export const setMediaSessionMetadata = (values, owner) => manager.setMetadata(values, owner);
export const setMediaSessionPlaybackState = (state, owner) => manager.setPlaybackState(state, owner);
export const setMediaSessionHandlers = handlers => manager.setHandlers(handlers);
export const clearMediaSession = owner => manager.clear(owner);
