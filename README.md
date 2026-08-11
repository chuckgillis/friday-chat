# Friday Chat — React App

A chatbot interface for Friday, the Artificial Person from Robert Heinlein's novels.

## Setup

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

Then open http://localhost:5173 in your browser.

## First run

When you open the app, the API key panel will appear. Paste your Anthropic API key (get one at https://console.anthropic.com) and click Save. It's stored in your browser's localStorage.

## Voice output (Chatterbox TTS)

Friday's replies can be spoken aloud through [Chatterbox TTS](https://github.com/travisvn/chatterbox-tts-api) running locally — see the `travisn/chatterbox-tts-api` setup on your own inference machine if you haven't already got it running (`POST /v1/audio/speech` needs to be reachable).

- Each new reply is spoken automatically as soon as it arrives. Click the 🔊/🔇 button in the header to mute/unmute — this is remembered across sessions (localStorage).
- Click **Voice server** in the header to change the Chatterbox address. Defaults to `http://localhost:4123`, which is correct when friday-chat and Chatterbox run on the same machine. If you ever open friday-chat from a different device on your network, point this at that machine's LAN address instead (e.g. `http://192.168.1.50:4123`).
- If Chatterbox isn't reachable at the configured address, a small ⚠ appears next to the mute button (hover for the error) — the text conversation keeps working normally regardless; voice failures never block chat.
- No custom "Friday" voice is wired up yet — it uses whatever Chatterbox's default/configured voice is. Chatterbox's `/voices` endpoint supports uploading a custom voice and passing `voice: "<name>"` in the request; not yet exposed in this UI.
- Chatterbox needs `CORS_ORIGINS=*` (or an origin list including wherever friday-chat is served from) in its `.env` — this is the default, so no change needed unless you've customized it.

## Project structure

```
src/
  App.jsx          — Main layout and state
  useChat.js       — Hook: API calls and conversation history
  useTTS.js        — Hook: Chatterbox TTS calls and audio playback
  Message.jsx      — Message bubble + typing indicator components
  FridayAvatar.jsx — SVG avatar component
  systemPrompt.js  — Friday's character instructions
  index.css        — Global styles and keyframe animations
```

## Customizing Friday

Edit `src/systemPrompt.js` to change Friday's personality, knowledge, or behavior.
