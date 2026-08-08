// Local "personality file" — durable, user-controlled additions to Friday's
// behavior, persisted in the browser and never edited without an explicit,
// confirmed instruction from the user. See systemPrompt.js for how this is
// merged into the model's system prompt.

const STORAGE_KEY = 'friday_personality';

function readRaw() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.history)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeRaw(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Load current personality state (content + full change history). */
export function loadPersonality() {
  return readRaw() || { content: '', history: [] };
}

/**
 * Commit a change to the personality file. This is the ONLY way content
 * changes — always call it as the result of an explicit, user-confirmed
 * action (never automatically).
 */
export function commitPersonalityChange(state, newContent, { summary, source = 'manual' } = {}) {
  const trimmed = (newContent || '').trim();
  const previous = state.content || '';
  if (trimmed === previous) return state; // no-op, don't clutter history

  const entry = {
    id: makeId(),
    timestamp: new Date().toISOString(),
    content: trimmed,
    previousContent: previous,
    summary: summary || (trimmed ? 'Updated personality notes' : 'Cleared personality notes'),
    source, // 'manual' | 'chat' | 'revert'
  };

  const next = { content: trimmed, history: [...state.history, entry] };
  writeRaw(next);
  return next;
}

/** Restore an earlier version. Recorded as a new history entry (doesn't erase anything). */
export function revertToEntry(state, entryId) {
  const entry = state.history.find(h => h.id === entryId);
  if (!entry) return state;
  return commitPersonalityChange(state, entry.content, {
    summary: `Reverted to the version from ${new Date(entry.timestamp).toLocaleString()}`,
    source: 'revert',
  });
}

export function historyDescending(state) {
  return [...state.history].reverse();
}
