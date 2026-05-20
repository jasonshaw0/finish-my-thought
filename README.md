# Finish My Thought

Finish My Thought is a browser-only human-AI turn-based drawing game. Draw an incomplete sketch, equation, symbol, diagram, map, or other visual idea, then let Gemini take the next turn in a similar rough mouse-drawn style.

Repository: [jasonshaw0/finish-my-thought](https://github.com/jasonshaw0/finish-my-thought)

Live site: [https://jasonshaw0.github.io/finish-my-thought/](https://jasonshaw0.github.io/finish-my-thought/)

Screenshot: coming soon.

## Features

- Mouse drawing canvas with pen, eraser, colors, brush size, and smoothing modes
- Gemini API key settings stored in-browser only
- Curated Gemini model selection
- AI continuation turn for drawings, symbols, diagrams, and handwritten math
- Style preservation and creativity sliders
- Optional one-question clarification flow
- Rollback the most recent AI turn
- Undo, redo, clear canvas, and export PNG

## Run Locally

```bash
npm install
npm run dev
```

Then open the local Vite URL shown in your terminal.

Useful checks:

```bash
npm run build
npm run lint
npm test
```

## How To Use

1. Open the app.
2. Enter a Gemini API key in Settings.
3. Choose a mode and model settings.
4. Draw something incomplete on the canvas.
5. Click **AI Turn**.
6. Use **Rollback AI** if you do not like the continuation.
7. Export a PNG when you want to keep the result.

## Security Note

This is a browser-only prototype. Your Gemini API key is used directly from the browser on your device. Do not commit API keys, paste them into source files, or share screenshots that reveal secrets.

The app stores the key in `localStorage` only if you enable **Save key locally**. Otherwise, the key is kept in React state for the current session.

## Deployment

This repo includes a GitHub Pages workflow at `.github/workflows/deploy.yml`. It builds the Vite app and deploys `dist` with GitHub Actions.

GitHub Pages is configured for this repository:

- Repo: [jasonshaw0/finish-my-thought](https://github.com/jasonshaw0/finish-my-thought)
- Site: [https://jasonshaw0.github.io/finish-my-thought/](https://jasonshaw0.github.io/finish-my-thought/)

The Vite production base path is configured for `/finish-my-thought/`.
