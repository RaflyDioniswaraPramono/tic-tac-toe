# ⚡ Tic-Tac-Toe — Neon-Free, Drama-Free

> A cozy two-player Tic-Tac-Toe built with **Next.js (App Router) + React + TypeScript + Tailwind CSS**.
> Pick your icons, take turns, glow-less but glorious. Your whole session survives a page reload.

```
   ┌───┬───┬───┐
   │ ⚡ │   │ 🔥 │     Two players. One board. Zero mercy.
   ├───┼───┼───┤
   │   │ ⚡ │   │     First to line up three icons wins the round.
   ├───┼───┼───┤
   │ 🔥 │   │ ⚡ │     Scores, icons and mid-game progress? Saved.
   └───┴───┴───┘
```

---

## ✨ Why this one's different

Most Tic-Tac-Toe demos are a grid and a `alert("X wins")`. This one is a tiny, complete product:

- **🎮 Real two-player turns** — X always opens the first round; after that the opening turn **alternates every new game** so nobody gets an unfair streak.
- **🧩 Swappable icon sets** — bored of `✕ / ◯`? Switch to ⚡/🔥, 🚀/🛸, 🐳/🐙, 🍕/🍔, 🌸/🍀 or 😎/🤖 with one click. The board, scoreboard and turn card all re-skin instantly.
- **🏆 Live scoreboard** — tracks wins for each player plus draws across rounds.
- **💾 Session persistence** — scores, chosen icons _and_ the in-progress board are stored in `localStorage`, so a refresh never wipes your match. Hit **Reset Scores** to burn it all back to factory defaults.
- **📱 Responsive by design** — two columns on medium/large screens (settings panel + play area), one clean column on phones.
- **🪄 Micro-interactions** — pop-in marks, winning-line highlight, and a `prefers-reduced-motion` escape hatch for accessibility.

---

## 🚀 Quick start

**Prerequisites:** Node.js 18+ (Node 20/22 recommended) and npm.

```bash
# 1. install dependencies
npm install

# 2. run the dev server
npm run dev
#    → open http://localhost:3000

# 3. produce a production build
npm run build

# 4. serve the production build
npm start
```

### All scripts

| Script          | What it does                      |
| --------------- | --------------------------------- |
| `npm run dev`   | Start the dev server (Turbopack)  |
| `npm run build` | Type-check + build for production |
| `npm start`     | Serve the production build        |
| `npm run lint`  | Run ESLint over the codebase      |

---

## 🧠 How the game thinks

All rules live in [`lib/game.ts`](lib/game.ts) — pure, framework-free functions that are trivial to test or reuse.

- The board is a flat array of **9 cells** (`null | "X" | "O"`), indexed row-major.
- `WIN_LINES` enumerates the 8 winning triples (3 rows, 3 columns, 2 diagonals).
- `evaluateBoard(board)` returns `{ winner, line, isDraw, isOver }`:
    - **winner** — the player who completed a line, plus the exact `line` indices so the UI can highlight them.
    - **isDraw** — board full with no winner.
    - **isOver** — `winner !== null || isDraw`; once true the board locks.
- The current turn is _derived_, not stored: `moves % 2 === 0 ? starter : other(starter)`. Fewer states, fewer bugs.
- Scores are tallied in a single `useEffect` that fires exactly once when a round flips to `isOver`.

Icon theming lives in [`lib/themes.ts`](lib/themes.ts) as a list of `{ id, label, X, O }` pairs; the game logic only ever knows `"X"` and `"O"`, while the UI maps them to whatever glyphs the chosen theme provides.

---

## 💾 Persistence model

Everything is stored under one key so save/restore is atomic:

**Key:** `tictactoe:save`

```jsonc
{
    "board": ["X", null, "O", null, null, null, null, null, null], // 9 cells
    "starter": "X", // who opens the round
    "scores": { "X": 1, "O": 0, "draws": 0 }, // running tally
    "themeId": "arcade", // selected icon set
}
```

- Written on **every** state change (move, new game, icon switch, score change).
- Restored once on mount (client-side, to avoid SSR/hydration mismatches).
- **Reset Scores** deletes the key and returns every value to its default (`0` scores, empty board, `X` starts, `classic` icons).
- Corrupt or malformed payloads are detected and ignored safely.

---

## 🗂 Project structure

```
tic-tac-toe/
├─ app/
│  ├─ layout.tsx        # Root layout + metadata (title/description)
│  ├─ page.tsx          # Route "/" — renders the game
│  └─ globals.css       # Tailwind v4 entry + full design system & responsive rules
├─ components/
│  └─ TicTacToe.tsx     # The whole game UI (client component) + persistence
├─ lib/
│  ├─ game.ts           # Pure rules engine: board, win lines, evaluation, scores
│  └─ themes.ts         # Icon-set definitions (X/O glyph pairs)
├─ public/              # Static assets
├─ next.config.ts
├─ tsconfig.json
└─ package.json
```

---

## 🎨 Design notes

- **Classic, calm palette** — warm off-white background, white surfaces, hairline borders; **X = blue**, **O = red**, draws = neutral grey. No neon, no noise.
- **Two-grid layout** on ≥768px:
    - **Grid 1 (panel):** _Score Board_, _Game Setting_ (New Game / Reset Scores), _Board Icons_.
    - **Grid 2 (play area):** the turn card stacked directly above the board — both share the same width so they always align.
- **One column** below 768px, ordered panel → play area.
- The board is locked to a square via `aspect-ratio: 1/1` with `minmax(0, 1fr)` tracks, so filling cells never distorts it.

---

## ☁️ Deploying to Vercel

Zero-config — Vercel detects Next.js automatically.

1. Push this folder to a Git repository (GitHub/GitLab/Bitbucket).
2. In Vercel: **Add New → Project**, import the repo.
3. Framework preset: **Next.js** (build `npm run build`, output `.next`).
4. Deploy. Every push to `main` redeploys; PRs get preview URLs.

Or from the CLI:

```bash
npm i -g vercel
vercel          # preview deployment
vercel --prod   # production deployment
```

---

## 🧪 Ideas / roadmap

- [ ] Undo last move
- [ ] Optional simple AI opponent (minimax) for solo play
- [ ] Sound effects toggle
- [ ] Share-a-match URL (encode board in the query string)

---

## 📄 License

MIT — play with it, fork it, ship it.

---

_Built with ♥ and a healthy respect for the humble `useEffect`._
