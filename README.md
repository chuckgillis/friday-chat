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
- Chatterbox needs `CORS_ORIGINS=*` (or an origin list including wherever friday-chat is served from) in its `.env` — this is the default, so no change needed unless you've customized it.

### Giving Friday her own voice

By default, Friday speaks in whatever voice Chatterbox falls back to (its `voice-sample.mp3`/configured default) — the same voice every Chatterbox install starts with. To give her a distinct one:

1. **Record or find a clean voice sample.** 10–30 seconds of a single speaker, no background noise or music, consistent volume. WAV, MP3, FLAC, M4A, or OGG, under 10MB.
2. **Upload it to Chatterbox's voice library** (registers a *name* you can reference later — this happens on the machine running Chatterbox, not in friday-chat):
   ```bash
   curl -X POST http://localhost:4123/voices \
     -F "voice_name=friday" \
     -F "voice_file=@/path/to/your/sample.mp3"
   ```
   (Or use Chatterbox's own `/docs` Swagger UI at `http://localhost:4123/docs` → `POST /voices` if you'd rather not use curl.)
3. **Point friday-chat at it.** Click **Voice server** in the header and fill in **Voice name** with whatever you passed as `voice_name` above (e.g. `friday`). Leave it blank to keep using Chatterbox's default voice.

If the name doesn't match anything in Chatterbox's library, Chatterbox silently falls back to its default voice rather than erroring — so it's safe to experiment. `curl http://localhost:4123/voices` lists everything currently uploaded.

## Project structure

```
src/
  App.jsx             — Main layout and state
  useChat.js          — Hook: API calls, conversation history, proposal parsing
  useTTS.js           — Hook: Chatterbox TTS calls and audio playback
  Message.jsx         — Message bubble + typing indicator components
  FridayAvatar.jsx    — SVG avatar component
  systemPrompt.js     — Friday's base character instructions + personality-file protocol
  personality.js       — Personality file storage (localStorage) and version history
  PersonalityPanel.jsx — UI for editing/reviewing/reverting the personality file
  index.css           — Global styles and keyframe animations
```

## Customizing Friday

Edit `src/systemPrompt.js` to change Friday's base personality, knowledge, or behavior.

For persistent, user-controlled tweaks that survive across sessions without editing code, use the **Personality** panel in the app header instead:

- Notes you save there are appended to Friday's system prompt on every request and persisted in your browser's localStorage (key `friday_personality`).
- Every save is versioned — the History tab lists every past version with a timestamp and lets you restore any of them.
- Friday can also *propose* an addition mid-conversation when you give her an explicit, lasting instruction (e.g. "remember that you always..."). She never applies it herself — you'll see a confirmation banner and have to click Save.
- Every ~10 messages, Friday may also suggest optional refinements based on how the conversation's been going. These show up in the Personality panel and are never applied unless you drag them into your notes and save.
