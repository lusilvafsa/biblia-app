export const TITLE_STUDY_AUDIO_CHECKPOINT_KEY = 'bible-title-study-audio-checkpoint-v2';

const VALID_STATES = new Set(['ready', 'playing', 'paused', 'interrupted']);

export function readTitleStudyAudioCheckpoint(storage = globalThis.sessionStorage) {
  try {
    const value = JSON.parse(storage?.getItem(TITLE_STUDY_AUDIO_CHECKPOINT_KEY) || 'null');
    if (!value || value.queueType !== 'title-study' ||
        typeof value.studyKey !== 'string' || !value.studyKey ||
        !Number.isInteger(value.itemIndex) || value.itemIndex < 0 ||
        !Number.isInteger(value.segmentIndex) || value.segmentIndex < 0 ||
        typeof value.status !== 'string' || !VALID_STATES.has(value.status) ||
        !Number.isFinite(value.timestamp)) return null;
    return value;
  } catch (_) {
    return null;
  }
}

export function writeTitleStudyAudioCheckpoint(value, storage = globalThis.sessionStorage) {
  try {
    if (!storage || !value || value.queueType !== 'title-study' ||
        !value.studyKey || !Number.isInteger(value.itemIndex) ||
        !Number.isInteger(value.segmentIndex) || value.segmentIndex < 0 ||
        !VALID_STATES.has(value.status)) return false;
    storage.setItem(TITLE_STUDY_AUDIO_CHECKPOINT_KEY, JSON.stringify(value));
    return true;
  } catch (_) {
    return false;
  }
}

export function clearTitleStudyAudioCheckpoint(studyKey, storage = globalThis.sessionStorage) {
  try {
    if (!storage) return false;
    const checkpoint = readTitleStudyAudioCheckpoint(storage);
    if (!studyKey || checkpoint?.studyKey === studyKey) {
      storage.removeItem(TITLE_STUDY_AUDIO_CHECKPOINT_KEY);
      return true;
    }
  } catch (_) {}
  return false;
}

export async function validateTitleStudyAudioCheckpoint(checkpoint, studyKey, source) {
  if (!checkpoint || checkpoint.queueType !== 'title-study' || checkpoint.studyKey !== studyKey ||
      !source || typeof source.indexOf !== 'function' || typeof source.get !== 'function') return null;
  try {
    const index = source.indexOf(studyKey);
    if (index !== checkpoint.itemIndex) return null;
    const item = await source.get(index);
    const segment = item?.segments?.[checkpoint.segmentIndex];
    if (!segment || (checkpoint.target && checkpoint.target !== segment.target)) return null;
    return { ...checkpoint, target: segment.target ?? null };
  } catch (_) {
    return null;
  }
}
