import { useState, useRef, useEffect } from 'react';
import { useChat } from './useChat';
import { useTTS } from './useTTS';
import { Message, TypingIndicator } from './Message';
import { FridayAvatar } from './FridayAvatar';
import { PersonalityPanel } from './PersonalityPanel';
import { loadPersonality, commitPersonalityChange, revertToEntry } from './personality';

const STARTERS = [
  'Are you actually conscious?',
  'What can you help me with?',
  'Tell me about yourself.',
  "What's it like being an Artificial Person?",
];

export default function App() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('friday_api_key') || '');
  const [keyInput, setKeyInput] = useState('');
  const [showKeyPanel, setShowKeyPanel] = useState(false);
  const [inputText, setInputText] = useState('');
  const [personality, setPersonality] = useState(() => loadPersonality());
  const [showPersonalityPanel, setShowPersonalityPanel] = useState(false);
  const [savedNotice, setSavedNotice] = useState(null);
  const textareaRef = useRef(null);
  const messagesEndRef = useRef(null);
  const savedNoticeTimeoutRef = useRef(null);

  const {
    messages, isLoading, error, sendMessage, clearHistory,
    pendingProposal, dismissProposal, suggestions, dismissSuggestion,
  } = useChat(apiKey, personality.content);

  const {
    speak,
    isSpeaking,
    voiceEnabled,
    setVoiceEnabled,
    ttsUrl,
    setTtsUrl,
    voiceName,
    setVoiceName,
    error: ttsError,
  } = useTTS();
  const [ttsUrlInput, setTtsUrlInput] = useState(ttsUrl);
  const [voiceNameInput, setVoiceNameInput] = useState(voiceName);
  const [showVoicePanel, setShowVoicePanel] = useState(false);
  const lastSpokenIndexRef = useRef(-1);

  // personality.content flows straight into useChat above, so the very next
  // message already uses whatever was just saved — this just makes that
  // reload visible to the user instead of happening silently.
  function announceSaved(message) {
    setSavedNotice(message);
    if (savedNoticeTimeoutRef.current) clearTimeout(savedNoticeTimeoutRef.current);
    savedNoticeTimeoutRef.current = setTimeout(() => setSavedNotice(null), 4000);
  }

  function savePersonality(newContent, meta) {
    setPersonality(prev => commitPersonalityChange(prev, newContent, meta));
  }

  function revertPersonality(entryId) {
    setPersonality(prev => revertToEntry(prev, entryId));
  }

  function acceptProposal() {
    if (!pendingProposal) return;
    const addition = pendingProposal.text;
    setPersonality(prev => {
      const merged = prev.content ? `${prev.content.trim()}\n${addition}` : addition;
      const next = commitPersonalityChange(prev, merged, {
        source: 'chat',
        summary: 'Added from a chat instruction',
      });
      if (next !== prev) {
        announceSaved("Personality file updated and reloaded — Friday will use this starting with her next reply.");
      }
      return next;
    });
    dismissProposal();
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => () => {
    if (savedNoticeTimeoutRef.current) clearTimeout(savedNoticeTimeoutRef.current);
  }, []);

  useEffect(() => {
    if (!apiKey) setShowKeyPanel(true);
  }, []);

  // Speak each new Friday reply once, as soon as it's actually settled
  // (not mid-request) — works no matter what triggered it (typed message,
  // a starter button, future retry logic, etc.) since it just watches the
  // message list rather than hooking into sendMessage directly.
  useEffect(() => {
    if (isLoading) return;
    const lastIndex = messages.length - 1;
    if (lastIndex < 0 || lastIndex === lastSpokenIndexRef.current) return;
    const last = messages[lastIndex];
    if (last.role === 'assistant') {
      lastSpokenIndexRef.current = lastIndex;
      speak(last.content);
    }
  }, [messages, isLoading, speak]);

  function saveKey() {
    const val = keyInput.trim();
    if (val) {
      setApiKey(val);
      localStorage.setItem('friday_api_key', val);
    }
    setShowKeyPanel(false);
  }

  function saveVoiceSettings() {
    setTtsUrl(ttsUrlInput);
    setVoiceName(voiceNameInput);
    setShowVoicePanel(false);
  }

  function handleSend() {
    if (!inputText.trim() || isLoading) return;
    if (!apiKey) { setShowKeyPanel(true); return; }
    sendMessage(inputText.trim());
    setInputText('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleInput(e) {
    setInputText(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
  }

  return (
    <div style={{
      height: '100vh', display: 'flex', flexDirection: 'row',
      background: '#0e1a16',
      backgroundImage: `
        radial-gradient(ellipse 80% 60% at 50% -10%, rgba(29,158,117,0.12) 0%, transparent 70%),
        repeating-linear-gradient(0deg, transparent, transparent 39px, rgba(29,158,117,0.04) 39px, rgba(29,158,117,0.04) 40px),
        repeating-linear-gradient(90deg, transparent, transparent 39px, rgba(29,158,117,0.03) 39px, rgba(29,158,117,0.03) 40px)
      `,
      overflow: 'hidden',
    }}>

      {/* ── Sidebar ── */}
      <div style={{
        width: 260,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-end',
        borderRight: '0.5px solid rgba(29,158,117,0.18)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Image fills the sidebar */}
        <img
          src="/Friday-Image5.jpg"
          alt="Friday"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center top',
            display: 'block',
          }}
        />
        {/* Dark gradient overlay at bottom for text legibility */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to bottom, transparent 45%, rgba(14,26,22,0.75) 70%, rgba(14,26,22,0.97) 100%)',
          pointerEvents: 'none',
        }} />
        {/* Green tint overlay — ties her into the UI palette */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(29,158,117,0.06)',
          pointerEvents: 'none',
        }} />
        {/* Name / title block */}
        <div style={{
          position: 'relative',
          zIndex: 1,
          textAlign: 'center',
          padding: '0 16px 28px',
        }}>
          <div style={{
            fontFamily: "'Instrument Serif', serif",
            fontSize: 26,
            color: '#9FE1CB',
            lineHeight: 1.2,
            marginBottom: 4,
          }}>Friday</div>
          <div style={{
            fontSize: 9,
            color: '#7a9e90',
            letterSpacing: '0.12em',
            lineHeight: 1.6,
          }}>
            ARTIFICIAL PERSON<br />
            FIELD AGENT · LOYAL COMPANION
          </div>
        </div>
      </div>

      {/* ── Chat panel ── */}
      <div style={{
        flex: 1,
        minWidth: 0,
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        padding: '0 16px',
      }}>

        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 14,
          padding: '20px 0 16px',
          borderBottom: '0.5px solid rgba(29,158,117,0.18)',
          flexShrink: 0,
        }}>
          <FridayAvatar size={42} />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 20, color: '#9FE1CB', lineHeight: 1.2 }}>Friday</div>
            <div style={{ fontSize: 11, color: '#7a9e90', letterSpacing: '0.06em', marginTop: 1 }}>ARTIFICIAL PERSON · FIELD AGENT</div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {ttsError && (
              <span
                title={`Voice unavailable: ${ttsError}`}
                style={{ fontSize: 13, color: '#E24B4A', cursor: 'default' }}
              >⚠</span>
            )}
            <button
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              style={{ ...btnStyle, opacity: isSpeaking ? 1 : 0.85 }}
              title={voiceEnabled ? 'Mute Friday' : 'Unmute Friday'}
              aria-label={voiceEnabled ? 'Mute Friday' : 'Unmute Friday'}
            >
              {voiceEnabled ? '🔊' : '🔇'}
            </button>
            <button
              onClick={() => {
                setTtsUrlInput(ttsUrl);
                setVoiceNameInput(voiceName);
                setShowVoicePanel(v => !v);
              }}
              style={btnStyle}
            >
              Voice server
            </button>
            {messages.length > 0 && (
              <button onClick={clearHistory} style={btnStyle}>Clear</button>
            )}
            <button onClick={() => setShowPersonalityPanel(true)} style={btnStyle}>
              Personality{suggestions.length > 0 ? ` (${suggestions.length})` : ''}
            </button>
            <button onClick={() => { setKeyInput(apiKey); setShowKeyPanel(v => !v); }} style={btnStyle}>
              API key
            </button>
          </div>
        </div>

        {pendingProposal && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            background: 'rgba(29,158,117,0.08)',
            border: '0.5px solid rgba(29,158,117,0.3)',
            borderRadius: 6, padding: '10px 14px',
            marginTop: 12, flexShrink: 0,
          }}>
            <div style={{ flex: 1, fontSize: 12, color: '#E1F5EE' }}>
              <span style={{ color: '#9FE1CB', fontSize: 10, letterSpacing: '0.06em', display: 'block', marginBottom: 3 }}>
                FRIDAY WANTS TO UPDATE HER PERSONALITY FILE
              </span>
              {pendingProposal.text}
            </div>
            <button onClick={acceptProposal} style={{ ...btnStyle, background: '#085041', borderColor: '#0F6E56', color: '#9FE1CB' }}>
              Save
            </button>
            <button onClick={dismissProposal} style={btnStyle}>Discard</button>
          </div>
        )}

        {savedNotice && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: 'rgba(29,158,117,0.1)',
            border: '0.5px solid rgba(29,158,117,0.3)',
            borderRadius: 6, padding: '9px 14px',
            marginTop: 12, flexShrink: 0,
          }}>
            <div style={{ fontSize: 12, color: '#E1F5EE' }}>
              <span style={{ color: '#9FE1CB', fontSize: 10, letterSpacing: '0.06em', display: 'block', marginBottom: 2 }}>
                SAVED &amp; RELOADED
              </span>
              {savedNotice}
            </div>
          </div>
        )}

        {/* Key panel */}
        {showKeyPanel && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: '#1c2e27',
            border: '0.5px solid rgba(29,158,117,0.18)',
            borderRadius: 6, padding: '10px 14px',
            marginTop: 12, flexShrink: 0,
          }}>
            <label style={{ fontSize: 11, color: '#7a9e90', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>
              ANTHROPIC API KEY
            </label>
            <input
              type="password"
              value={keyInput}
              onChange={e => setKeyInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && saveKey()}
              placeholder="sk-ant-..."
              autoFocus
              style={{
                flex: 1, background: 'transparent', border: 'none',
                borderBottom: '0.5px solid rgba(29,158,117,0.3)',
                color: '#9FE1CB', fontFamily: "'DM Mono', monospace",
                fontSize: 12, padding: '3px 0', outline: 'none',
              }}
            />
            <button onClick={saveKey} style={{
              ...btnStyle,
              background: '#085041', borderColor: '#0F6E56', color: '#9FE1CB',
            }}>Save</button>
          </div>
        )}

        {/* Voice server panel */}
        {showVoicePanel && (
          <div style={{
            display: 'flex', flexDirection: 'column', gap: 8,
            background: '#1c2e27',
            border: '0.5px solid rgba(29,158,117,0.18)',
            borderRadius: 6, padding: '10px 14px',
            marginTop: 12, flexShrink: 0,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <label style={{ fontSize: 11, color: '#7a9e90', letterSpacing: '0.06em', whiteSpace: 'nowrap', width: 118 }}>
                CHATTERBOX SERVER
              </label>
              <input
                type="text"
                value={ttsUrlInput}
                onChange={e => setTtsUrlInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && saveVoiceSettings()}
                placeholder="http://localhost:4123"
                autoFocus
                style={{
                  flex: 1, background: 'transparent', border: 'none',
                  borderBottom: '0.5px solid rgba(29,158,117,0.3)',
                  color: '#9FE1CB', fontFamily: "'DM Mono', monospace",
                  fontSize: 12, padding: '3px 0', outline: 'none',
                }}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <label style={{ fontSize: 11, color: '#7a9e90', letterSpacing: '0.06em', whiteSpace: 'nowrap', width: 118 }}>
                VOICE NAME
              </label>
              <input
                type="text"
                value={voiceNameInput}
                onChange={e => setVoiceNameInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && saveVoiceSettings()}
                placeholder="blank = Chatterbox's default voice"
                style={{
                  flex: 1, background: 'transparent', border: 'none',
                  borderBottom: '0.5px solid rgba(29,158,117,0.3)',
                  color: '#9FE1CB', fontFamily: "'DM Mono', monospace",
                  fontSize: 12, padding: '3px 0', outline: 'none',
                }}
              />
              <button onClick={saveVoiceSettings} style={{
                ...btnStyle,
                background: '#085041', borderColor: '#0F6E56', color: '#9FE1CB',
              }}>Save</button>
            </div>
          </div>
        )}

        {/* Messages */}
        <div style={{
          flex: 1, overflowY: 'auto', padding: '20px 0 12px',
          display: 'flex', flexDirection: 'column', gap: 20,
          scrollbarWidth: 'thin', scrollbarColor: '#085041 transparent',
        }}>
          {messages.length === 0 ? (
            <div style={{
              flex: 1, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              gap: 10, textAlign: 'center', padding: '40px 20px',
            }}>
              <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 52, color: '#9FE1CB', lineHeight: 1 }}>Friday</div>
              <div style={{ fontSize: 11, color: '#7a9e90', letterSpacing: '0.1em', marginBottom: 20 }}>
                ARTIFICIAL PERSON · FIELD AGENT · LOYAL COMPANION
              </div>
              {STARTERS.map(s => (
                <button key={s} onClick={() => { sendMessage(s); }} style={{
                  fontFamily: "'DM Mono', monospace", fontSize: 12,
                  color: '#4a6b5e', background: 'transparent',
                  border: '0.5px solid rgba(29,158,117,0.18)',
                  borderRadius: 4, padding: '7px 14px', cursor: 'pointer',
                  maxWidth: 400, width: '100%', textAlign: 'left',
                  transition: 'all 0.15s',
                }}
                  onMouseEnter={e => { e.target.style.color = '#9FE1CB'; e.target.style.borderColor = '#0F6E56'; e.target.style.background = 'rgba(29,158,117,0.05)'; }}
                  onMouseLeave={e => { e.target.style.color = '#4a6b5e'; e.target.style.borderColor = 'rgba(29,158,117,0.18)'; e.target.style.background = 'transparent'; }}
                >
                  <span style={{ color: '#1D9E75' }}>→  </span>{s}
                </button>
              ))}
            </div>
          ) : (
            <>
              {messages.map((msg, i) => (
                <Message key={i} role={msg.role} content={msg.content} />
              ))}
              {isLoading && <TypingIndicator />}
              {error && (
                <div style={{
                  fontSize: 12, color: '#E24B4A', padding: '8px 14px',
                  border: '0.5px solid rgba(226,75,74,0.3)', borderRadius: 6,
                  background: 'rgba(226,75,74,0.06)',
                }}>
                  Error: {error}
                </div>
              )}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div style={{ borderTop: '0.5px solid rgba(29,158,117,0.18)', padding: '14px 0 20px', flexShrink: 0 }}>
          <div style={{
            display: 'flex', alignItems: 'flex-end', gap: 10,
            background: '#1c2e27',
            border: '0.5px solid rgba(29,158,117,0.18)',
            borderRadius: 8, padding: '10px 12px',
          }}>
            <textarea
              ref={textareaRef}
              value={inputText}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder="Say something..."
              rows={1}
              style={{
                flex: 1, background: 'transparent', border: 'none', outline: 'none',
                color: '#E1F5EE', fontFamily: "'DM Mono', monospace",
                fontSize: 13.5, lineHeight: 1.5, resize: 'none',
                maxHeight: 120, minHeight: 22,
                overflow: 'auto', scrollbarWidth: 'none',
              }}
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !inputText.trim()}
              style={{
                background: isLoading || !inputText.trim() ? '#085041' : '#1D9E75',
                border: 'none', borderRadius: 5,
                width: 32, height: 32,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: isLoading || !inputText.trim() ? 'not-allowed' : 'pointer',
                flexShrink: 0, opacity: isLoading || !inputText.trim() ? 0.5 : 1,
                transition: 'all 0.15s',
              }}
              aria-label="Send"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="#04342C" xmlns="http://www.w3.org/2000/svg">
                <path d="M2 8L14 2L10 8L14 14L2 8Z"/>
              </svg>
            </button>
          </div>
          <div style={{ fontSize: 10, color: '#4a6b5e', marginTop: 7, textAlign: 'center', letterSpacing: '0.04em' }}>
            Enter to send · Shift+Enter for new line
          </div>
        </div>

      </div>

      {showPersonalityPanel && (
        <PersonalityPanel
          personality={personality}
          onSave={savePersonality}
          onRevert={revertPersonality}
          onClose={() => setShowPersonalityPanel(false)}
          suggestions={suggestions}
          onDismissSuggestion={dismissSuggestion}
        />
      )}
    </div>
  );
}

const btnStyle = {
  fontSize: 11, color: '#7a9e90',
  background: 'transparent',
  border: '0.5px solid rgba(29,158,117,0.18)',
  borderRadius: 4, padding: '5px 10px',
  cursor: 'pointer', fontFamily: "'DM Mono', monospace",
  letterSpacing: '0.04em',
};