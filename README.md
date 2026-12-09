# Rust in Bites (`learn-rust-book`)

An interactive, bite-sized self-study companion to [The Rust Programming Language (2024 Edition)](https://doc.rust-lang.org/stable/book/index.html).

## Features
- **All 21 Chapters** distilled into focused 3–5 minute lessons grouped across 4 learning tracks (Foundations, Real-World Rust, Systems & Async, and Mastery & Capstone).
- **Interactive Rust 2024 Playgrounds** — edit and execute Rust snippets directly inside every lesson via `/api/run-rust` (proxied to `play.rust-lang.org/execute`), with inline compiler diagnostics and guided "Try It Yourself" challenges.
- **63 Mini-Quiz Questions** — 3 targeted questions per chapter with instant per-option explanations and score persistence.
- **Local Progress Tracking** — saves completed lessons, best quiz scores, last visited chapter, and Warm Paper / Coal theme preference in `localStorage`.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts
- `npm run dev` — start Next.js dev server
- `npm test` — run Vitest unit tests
- `npm run build` — verify production build & static generation of all 21 chapter routes
- `npm run lint` — run ESLint
