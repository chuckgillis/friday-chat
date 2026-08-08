import { useState, useCallback, useRef } from 'react';
import { buildSystemPrompt } from './systemPrompt';

const API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-6';

// Marker block the model uses to propose a personality-file change. See
// PERSONALITY_PROTOCOL in systemPrompt.js for the instructions that produce it.
const PROPOSAL_RE = /<<<PERSONALITY_UPDATE>>>\s*([\s\S]*?)\s*<<<END_PERSONALITY_UPDATE>>>/;

// How often (in user messages) to check in with an optional, non-applied
// personality refinement suggestion. Never applied automatically — see
// suggestions state below.
const SUGGESTION_INTERVAL = 10;

function stripProposal(text) {
  const match = text.match(PROPOSAL_RE);
  if (!match) return { display: text, proposal: null };
  const display = text.replace(PROPOSAL_RE, '').trim();
  const proposal = match[1].trim();
  return { display, proposal: proposal || null };
}

async function callClaude(apiKey, systemPrompt, messages, { maxTokens = 1024 } = {}) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages,
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || `API error ${response.status}`);
  }
  return data.content[0].text;
}

export function useChat(apiKey, personalityContent) {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pendingProposal, setPendingProposal] = useState(null); // { text } from a chat-detected instruction
  const [suggestions, setSuggestions] = useState([]); // periodic, opt-in refinement ideas
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);

  const userMessageCountRef = useRef(0);
  const lastSuggestionAtRef = useRef(0);

  const requestSuggestions = useCallback(async (currentMessages) => {
    if (!apiKey || suggestionsLoading) return;
    setSuggestionsLoading(true);
    try {
      const recent = currentMessages.slice(-16);
      const suggesterPrompt = `You are a silent reviewer of a conversation between a user and an AI character named Friday. Based only on the recent exchange, suggest 0-2 OPTIONAL, concrete refinements to Friday's saved personality notes that would make her fit this user better (tone, verbosity, habits, boundaries, interests). Only suggest something if there's a genuine, specific pattern in the conversation to point to — if nothing stands out, suggest nothing.

Reply with ONLY a JSON array (no prose, no markdown fences), where each item is:
{"suggestion": "one sentence, second person, e.g. 'You keep replies under three sentences unless asked for detail.'", "rationale": "one short sentence on what in the conversation prompted this"}

An empty array [] is a completely fine answer.`;

      const text = await callClaude(
        apiKey,
        suggesterPrompt,
        [...recent, { role: 'user', content: 'Review the conversation above and suggest personality refinements per your instructions.' }],
        { maxTokens: 400 }
      );

      let parsed = [];
      try {
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        parsed = JSON.parse(jsonMatch ? jsonMatch[0] : text);
      } catch {
        parsed = [];
      }

      if (Array.isArray(parsed) && parsed.length) {
        setSuggestions(prev => {
          const existingTexts = new Set(prev.map(s => s.suggestion));
          const fresh = parsed
            .filter(s => s && typeof s.suggestion === 'string' && s.suggestion.trim() && !existingTexts.has(s.suggestion.trim()))
            .map(s => ({
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              suggestion: s.suggestion.trim(),
              rationale: typeof s.rationale === 'string' ? s.rationale.trim() : '',
            }));
          return [...prev, ...fresh];
        });
      }
    } catch {
      // Suggestions are best-effort and silent on failure — never surface
      // an error for a background nicety.
    } finally {
      setSuggestionsLoading(false);
    }
  }, [apiKey, suggestionsLoading]);

  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || isLoading) return;

    const userMsg = { role: 'user', content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setIsLoading(true);
    setError(null);

    try {
      const systemPrompt = buildSystemPrompt(personalityContent);
      const replyText = await callClaude(apiKey, systemPrompt, newMessages);
      const { display, proposal } = stripProposal(replyText);

      const finalMessages = [...newMessages, { role: 'assistant', content: display }];
      setMessages(finalMessages);
      if (proposal) setPendingProposal({ text: proposal });

      userMessageCountRef.current += 1;
      if (userMessageCountRef.current - lastSuggestionAtRef.current >= SUGGESTION_INTERVAL) {
        lastSuggestionAtRef.current = userMessageCountRef.current;
        requestSuggestions(finalMessages);
      }
    } catch (err) {
      setError(err.message);
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  }, [messages, isLoading, apiKey, personalityContent, requestSuggestions]);

  const clearHistory = useCallback(() => {
    setMessages([]);
    setError(null);
    setPendingProposal(null);
    userMessageCountRef.current = 0;
    lastSuggestionAtRef.current = 0;
  }, []);

  const dismissProposal = useCallback(() => setPendingProposal(null), []);
  const dismissSuggestion = useCallback((id) => {
    setSuggestions(prev => prev.filter(s => s.id !== id));
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearHistory,
    pendingProposal,
    dismissProposal,
    suggestions,
    dismissSuggestion,
  };
}
