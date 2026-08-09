import { useEffect, useRef, useState } from 'react';
import { historyDescending } from './personality';

const panelStyle = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(6, 12, 10, 0.65)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 50,
  padding: 20,
};

const cardStyle = {
  width: '100%',
  maxWidth: 560,
  maxHeight: '85vh',
  display: 'flex',
  flexDirection: 'column',
  background: '#132622',
  border: '0.5px solid rgba(29,158,117,0.25)',
  borderRadius: 10,
  boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
  fontFamily: "'DM Mono', monospace",
  color: '#E1F5EE',
};

const tabBtn = (active) => ({
  fontSize: 11,
  letterSpacing: '0.06em',
  padding: '8px 14px',
  cursor: 'pointer',
  background: active ? 'rgba(29,158,117,0.12)' : 'transparent',
  color: active ? '#9FE1CB' : '#7a9e90',
  border: 'none',
  borderBottom: active ? '2px solid #1D9E75' : '2px solid transparent',
});

const actionBtn = {
  fontSize: 11,
  color: '#7a9e90',
  background: 'transparent',
  border: '0.5px solid rgba(29,158,117,0.18)',
  borderRadius: 4,
  padding: '6px 12px',
  cursor: 'pointer',
  fontFamily: "'DM Mono', monospace",
  letterSpacing: '0.04em',
};

const primaryBtn = {
  ...actionBtn,
  background: '#085041',
  borderColor: '#0F6E56',
  color: '#9FE1CB',
};

const textareaStyle = {
  width: '100%',
  minHeight: 140,
  background: '#0e1a16',
  border: '0.5px solid rgba(29,158,117,0.2)',
  borderRadius: 6,
  color: '#E1F5EE',
  fontFamily: "'DM Mono', monospace",
  fontSize: 12.5,
  lineHeight: 1.6,
  padding: 10,
  resize: 'vertical',
  outline: 'none',
  boxSizing: 'border-box',
};

function sourceLabel(source) {
  if (source === 'chat') return 'FROM CHAT';
  if (source === 'revert') return 'REVERTED';
  return 'MANUAL EDIT';
}

export function PersonalityPanel({ personality, onSave, onRevert, onClose, suggestions, onDismissSuggestion }) {
  const [tab, setTab] = useState('edit');
  const [draft, setDraft] = useState(personality.content || '');
  const [reviewing, setReviewing] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const savedTimeoutRef = useRef(null);

  const dirty = draft.trim() !== (personality.content || '').trim();

  useEffect(() => () => {
    if (savedTimeoutRef.current) clearTimeout(savedTimeoutRef.current);
  }, []);

  function applySuggestion(s) {
    setDraft(prev => (prev.trim() ? `${prev.trim()}\n${s.suggestion}` : s.suggestion));
    onDismissSuggestion(s.id);
    setTab('edit');
  }

  function confirmSave() {
    onSave(draft, { source: 'manual' });
    setReviewing(false);
    setJustSaved(true);
    if (savedTimeoutRef.current) clearTimeout(savedTimeoutRef.current);
    savedTimeoutRef.current = setTimeout(() => setJustSaved(false), 4000);
  }

  return (
    <div style={panelStyle} onClick={onClose}>
      <div style={cardStyle} onClick={e => e.stopPropagation()}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 16px 0',
        }}>
          <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 18, color: '#9FE1CB' }}>
            Personality file
          </div>
          <button onClick={onClose} style={{ ...actionBtn, padding: '4px 9px' }}>Close</button>
        </div>

        <div style={{ display: 'flex', gap: 4, padding: '10px 16px 0', borderBottom: '0.5px solid rgba(29,158,117,0.15)' }}>
          <button style={tabBtn(tab === 'edit')} onClick={() => setTab('edit')}>EDIT</button>
          <button style={tabBtn(tab === 'history')} onClick={() => setTab('history')}>
            HISTORY ({personality.history.length})
          </button>
        </div>

        <div style={{ padding: 16, overflowY: 'auto' }}>
          {tab === 'edit' && !reviewing && (
            <>
              {justSaved && (
                <div style={{
                  border: '0.5px solid rgba(29,158,117,0.35)', borderRadius: 6,
                  padding: '8px 10px', marginBottom: 10, background: 'rgba(29,158,117,0.1)',
                }}>
                  <div style={{ fontSize: 10, color: '#9FE1CB', letterSpacing: '0.06em', marginBottom: 2 }}>
                    SAVED &amp; RELOADED
                  </div>
                  <div style={{ fontSize: 11.5, color: '#E1F5EE' }}>
                    Friday's personality file has been updated — she'll use these notes starting with your next message.
                  </div>
                </div>
              )}
              <div style={{ fontSize: 11, color: '#7a9e90', marginBottom: 8, lineHeight: 1.6 }}>
                Durable notes about Friday's personality and behavior, layered on top of her base
                character. Only changes here (or a chat instruction you explicitly confirm) get
                saved — nothing here is edited automatically.
              </div>
              <textarea
                style={textareaStyle}
                value={draft}
                onChange={e => {
                  setDraft(e.target.value);
                  if (justSaved) setJustSaved(false);
                }}
                placeholder="e.g. Keep replies under three sentences unless I ask for more detail."
              />

              {suggestions.length > 0 && (
                <div style={{ marginTop: 14 }}>
                  <div style={{ fontSize: 10, color: '#7a9e90', letterSpacing: '0.08em', marginBottom: 6 }}>
                    SUGGESTED REFINEMENTS — never applied automatically
                  </div>
                  {suggestions.map(s => (
                    <div key={s.id} style={{
                      border: '0.5px solid rgba(29,158,117,0.2)', borderRadius: 6,
                      padding: '8px 10px', marginBottom: 6, background: 'rgba(29,158,117,0.05)',
                    }}>
                      <div style={{ fontSize: 12, color: '#E1F5EE', marginBottom: 3 }}>{s.suggestion}</div>
                      {s.rationale && (
                        <div style={{ fontSize: 10.5, color: '#7a9e90', marginBottom: 6 }}>{s.rationale}</div>
                      )}
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button style={actionBtn} onClick={() => applySuggestion(s)}>Add to draft</button>
                        <button style={actionBtn} onClick={() => onDismissSuggestion(s.id)}>Dismiss</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', gap: 8, marginTop: 14, justifyContent: 'flex-end' }}>
                <button style={actionBtn} onClick={() => setDraft(personality.content || '')} disabled={!dirty}>
                  Reset
                </button>
                <button style={primaryBtn} onClick={() => setReviewing(true)} disabled={!dirty}>
                  Review changes
                </button>
              </div>
            </>
          )}

          {tab === 'edit' && reviewing && (
            <>
              <div style={{ fontSize: 11, color: '#7a9e90', marginBottom: 10 }}>
                Confirm before this is saved to the personality file:
              </div>
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 10, color: '#E24B4A', letterSpacing: '0.06em', marginBottom: 4 }}>CURRENT</div>
                <div style={{
                  fontSize: 12, color: '#c9b0af', background: 'rgba(226,75,74,0.06)',
                  border: '0.5px solid rgba(226,75,74,0.2)', borderRadius: 6, padding: 10,
                  whiteSpace: 'pre-wrap', minHeight: 20,
                }}>
                  {personality.content || '(empty)'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 10, color: '#1D9E75', letterSpacing: '0.06em', marginBottom: 4 }}>NEW</div>
                <div style={{
                  fontSize: 12, color: '#9FE1CB', background: 'rgba(29,158,117,0.08)',
                  border: '0.5px solid rgba(29,158,117,0.3)', borderRadius: 6, padding: 10,
                  whiteSpace: 'pre-wrap', minHeight: 20,
                }}>
                  {draft.trim() || '(empty)'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 14, justifyContent: 'flex-end' }}>
                <button style={actionBtn} onClick={() => setReviewing(false)}>Cancel</button>
                <button style={primaryBtn} onClick={confirmSave}>Confirm &amp; save</button>
              </div>
            </>
          )}

          {tab === 'history' && (
            <>
              {personality.history.length === 0 && (
                <div style={{ fontSize: 12, color: '#7a9e90' }}>No changes yet.</div>
              )}
              {historyDescending(personality).map(entry => (
                <div key={entry.id} style={{
                  border: '0.5px solid rgba(29,158,117,0.18)', borderRadius: 6,
                  padding: '9px 11px', marginBottom: 8,
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
                    <span style={{ fontSize: 10, color: '#1D9E75', letterSpacing: '0.06em' }}>
                      {sourceLabel(entry.source)}
                    </span>
                    <span style={{ fontSize: 10, color: '#7a9e90' }}>
                      {new Date(entry.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: '#7a9e90', marginBottom: 6 }}>{entry.summary}</div>
                  <div style={{
                    fontSize: 12, color: '#E1F5EE', whiteSpace: 'pre-wrap',
                    marginBottom: 8, maxHeight: 80, overflowY: 'auto',
                  }}>
                    {entry.content || '(empty)'}
                  </div>
                  <button
                    style={actionBtn}
                    onClick={() => onRevert(entry.id)}
                    disabled={entry.content === (personality.content || '')}
                  >
                    Restore this version
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
