import { useState, useRef, useCallback, useEffect } from 'react';

// Chatterbox TTS API (travisvn/chatterbox-tts-api), running locally on
// Stormy by default. Editable in the UI (see the "Voice server" panel in
// App.jsx) for the future case where friday-chat is opened from a
// different device on the LAN and needs Stormy's LAN IP instead.
const DEFAULT_TTS_URL = 'http://localhost:4123';

export function useTTS() {
  const [voiceEnabled, setVoiceEnabledState] = useState(
    () => localStorage.getItem('friday_voice_enabled') !== 'false' // default: on
  );
  const [ttsUrl, setTtsUrlState] = useState(
    () => localStorage.getItem('friday_tts_url') || DEFAULT_TTS_URL
  );
  // Name of a voice already uploaded to Chatterbox's voice library (see
  // POST /voices on the Chatterbox server). Empty string = use whatever
  // Chatterbox's own default voice is. Unknown names fail soft on the
  // server side (it logs a warning and falls back to the default voice),
  // so there's no need to validate this client-side.
  const [voiceName, setVoiceNameState] = useState(
    () => localStorage.getItem('friday_voice_name') || ''
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState(null);

  const audioRef = useRef(null);
  const objectUrlRef = useRef(null);

  // Stop whatever's currently playing (if anything) and release its blob
  // URL. Safe to call even when nothing is playing.
  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current = null;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setIsSpeaking(false);
  }, []);

  const setVoiceEnabled = useCallback((next) => {
    setVoiceEnabledState(next);
    localStorage.setItem('friday_voice_enabled', String(next));
    if (!next) stop();
  }, [stop]);

  const setTtsUrl = useCallback((next) => {
    const trimmed = next.trim() || DEFAULT_TTS_URL;
    setTtsUrlState(trimmed);
    localStorage.setItem('friday_tts_url', trimmed);
  }, []);

  const setVoiceName = useCallback((next) => {
    const trimmed = next.trim();
    setVoiceNameState(trimmed);
    localStorage.setItem('friday_voice_name', trimmed);
  }, []);

  // Fetch + play `text` through Chatterbox. Never throws outward — a TTS
  // failure (server not running, wrong address, etc.) should never break
  // the text conversation, so failures just land in `error` for the UI to
  // show quietly.
  const speak = useCallback(async (text) => {
    if (!voiceEnabled || !text?.trim()) return;

    stop(); // interrupt anything already playing
    setError(null);

    try {
      const base = ttsUrl.replace(/\/+$/, '');
      const response = await fetch(`${base}/v1/audio/speech`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Omit `voice` entirely when unset, rather than sending "" — lets
        // Chatterbox's own default-voice logic apply cleanly.
        body: JSON.stringify({ input: text, voice: voiceName || undefined }),
      });

      if (!response.ok) {
        throw new Error(`Chatterbox TTS returned ${response.status}`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      objectUrlRef.current = url;

      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => {
        setIsSpeaking(false);
        URL.revokeObjectURL(url);
        if (objectUrlRef.current === url) objectUrlRef.current = null;
      };
      audio.onerror = () => setIsSpeaking(false);

      setIsSpeaking(true);
      await audio.play();
    } catch (err) {
      setError(err.message);
      setIsSpeaking(false);
    }
  }, [voiceEnabled, ttsUrl, voiceName, stop]);

  // Stop any playing audio if the component unmounts mid-speech.
  useEffect(() => stop, [stop]);

  return {
    speak,
    stop,
    isSpeaking,
    voiceEnabled,
    setVoiceEnabled,
    ttsUrl,
    setTtsUrl,
    voiceName,
    setVoiceName,
    error,
  };
}
