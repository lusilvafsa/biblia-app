export function setAudioTargetHighlight(article, target, currentTarget = null) {
  if (target === currentTarget) return currentTarget;

  article.querySelectorAll('.audio-reading-current').forEach((node) => {
    node.classList.remove('audio-reading-current');
  });
  if (!target) return null;

  const node = Array.from(article.querySelectorAll('[data-audio-target]'))
    .find((element) => element.dataset.audioTarget === target);
  if (!node) return null;

  node.classList.add('audio-reading-current');
  node.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  return target;
}
