# ticktak2

Tic-Tac-Toe in vanilla JS with a Node.js static server. Three AI difficulty levels (easy, medium, hard/unbeatable minimax).

## Run locally

```bash
npm start
```

Then open http://localhost:3000.

## Deploy to Vercel

The app is 100% client-side, so it deploys as a static site. The Node server (`server.js`) is for local dev only — Vercel ignores it and serves `public/` directly via `vercel.json`.

- Import the repo at https://vercel.com/new, or run `vercel` from the project root.
- No build step, no env vars needed.
