const MAX_EVENTS = 200;
const ALLOWED_FIELDS = new Set(['available', 'playbackState', 'operation', 'result', 'error', 'action', 'queueType', 'status', 'attempt', 'started', 'reason']);
function safeValue(value) {
  if (typeof value === 'boolean' || value === null) return value;
  if (typeof value === 'number') return Number.isFinite(value) ? value : 'invalid-number';
  if (typeof value === 'string') return value.slice(0, 100);
  return '[invalid]';
}
export function createMediaSessionDiagnostics({ now = () => new Date().toISOString() } = {}) {
  let enabled = false;
  const events = [];
  return Object.freeze({
    start() { try { enabled = true; return true; } catch { return false; } },
    stop() { try { enabled = false; return true; } catch { return false; } },
    isEnabled() { try { return enabled; } catch { return false; } },
    record(type, data = {}) {
      try {
        if (!enabled) return false;
        const safeType = typeof type === 'string' && /^[a-z-]{1,60}$/.test(type) ? type : 'invalid-event';
        const event = { time: String(now()).slice(0, 40), type: safeType };
        if (data && typeof data === 'object') for (const key of Object.keys(data)) if (ALLOWED_FIELDS.has(key)) event[key] = safeValue(data[key]);
        events.push(event);
        if (events.length > MAX_EVENTS) events.splice(0, events.length - MAX_EVENTS);
        return true;
      } catch { return false; }
    },
    getReport() { try { return JSON.stringify({ diagnostic: 'Media Session', events: events.slice() }, null, 2); } catch { return '{"diagnostic":"Media Session","events":[]}'; } },
    clear() { try { events.length = 0; return true; } catch { return false; } },
  });
}
export const mediaSessionDiagnostics = createMediaSessionDiagnostics();
