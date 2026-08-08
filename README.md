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
  App.jsx          — Main layout and state
  useChat.js       — Hook: API calls and conversation history
  Message.jsx      — Message bubble + typing indicator components
  FridayAvatar.jsx — SVG avatar component
  systemPrompt.js  — Friday's character instructions
  index.css        — Global styles and keyframe animations
```

## Customizing Friday

Edit `src/systemPrompt.js` to change Friday's personality, knowledge, or behavior.
