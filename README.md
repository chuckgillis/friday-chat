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

## Project structure

```
src/
  App.jsx             — Main layout and state
  useChat.js          — Hook: API calls, conversation history, proposal parsing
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
