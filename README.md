# Squishy Chess

Pastel chess with squishy, blobby characters instead of pieces. Built as a tablet-first PWA. Works in landscape and portrait.

## Stack

- Node 24 (see `.nvmrc`), TypeScript, React 19, Vite, Tailwind CSS 4
- [chess.js](https://github.com/jhlywa/chess.js) for rules and move legality (no hand-rolled move generation)
- `vite-plugin-pwa` for the manifest and service worker (offline, installable)
- Fredoka (display) and Nunito (body) fonts, self-hosted via Fontsource (Latin subset, declared in `src/index.css`) so they work offline
- pnpm, Oxlint

## Features

- Play as Blush or Blueberry against the computer, with Sleepy, Easy, Tricky, Clever and Master difficulty (Play options, saved on the device)
- Auto, Light and Dark themes (Auto follows the device)
- Auto / Portrait / Landscape screen choices in Play options, saved on this device. Auto follows device rotation; explicit choices request a screen lock where supported.
- Pass-and-play with a friend on the same device; Undo takes back one move
- Move history with Blush/Blueberry columns, standard chess notation and full move descriptions for assistive technology
- Keyboard navigation: one Tab stop on the board, arrow keys to move, Enter/Space to play, Escape to clear selection
- Install app button in Play options, shown only when the browser offers installation. It calls the browser's install prompt directly, because Chrome's menu can wrongly say "already installed" when several apps share one github.io origin

## Getting started

```bash
pnpm install
pnpm dev        # dev server, exposed on the LAN for testing on a tablet
pnpm build      # typecheck + production build
pnpm preview    # serve the production build
pnpm typecheck
pnpm lint
pnpm test       # saved-game regression checks
```

The service worker only runs in production builds. To test install and offline behaviour, use `pnpm build && pnpm preview`.

## Hosting

Built with a relative `base`, so it works from a GitHub Pages project subpath without config. Deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`. In the repo settings, set Pages > Source to "GitHub Actions".

## Structure

```
src/
  App.tsx                 layout, side panel, controls
  components/Board.tsx    tap-to-move board, highlights, promotion picker
  components/WinCelebration.tsx  confetti and the You win card
  components/Piece.tsx    renders a piece image from src/assets/pieces
  engine.ts               connects the app to the shared chess-engine worker
  hooks/useGame.ts        game state derived from a move list (undo = pop)
  assets/pieces/          12 transparent WebP pieces, named <colour><type> (e.g. wq = Blush queen)
public/                   app icons (192, 512 and a padded maskable 512)
```

## Design notes

- Tap to select, tap a dot to move. No drag, which is unreliable on touch and fiddly for small hands.
- You choose to play as Blush (pink, white pieces, moves first) or Blueberry (blue, black pieces, moves second). The computer takes the other side.
  - Choosing Blueberry makes the computer open, and the board is drawn with your pieces at the bottom.
  - Changing side or starting a new game resets the board, and asks first if a game is in progress.
  - Undo takes back your last move and the computer's reply. As Blueberry, the computer's opening move cannot be undone.
- Winning by checkmate triggers a celebration (confetti, a bouncing king and a Play again card). It respects `prefers-reduced-motion`, and replaying the same mate after an Undo celebrates again.
- Flip only turns the view round. It does not change who plays which colour.
- The computer is the shared [chess-engine](https://github.com/Lanthanum89/chess-engine) package (also used by Football Chess), pinned to a release tag in `package.json` and run in a Web Worker so the board stays smooth while it thinks. Levels, from gentlest:
  - **Sleepy**: mostly random moves.
  - **Easy** (default): looks one move ahead and often slips.
  - **Tricky**: two moves ahead, a few slips.
  - **Clever**: three moves ahead, no deliberate slips.
  - **Master**: up to six moves ahead within about a second and a half.
- Every level always takes a mate in one. Difficulty is chosen under Play options and saved in `localStorage`. Changing it mid-game applies from the computer's next reply.
- Tune the levels in the engine repo (`src/levels.ts`), then bump the tag in `package.json`. Stockfish was ruled out as far too strong and a large precache asset.
- Pieces are raster art (WebP, 256x256, bottom-aligned). To swap a piece, replace its file in `src/assets/pieces` keeping the name and size. Piece heights are deliberately compressed (pawn ~74% of king) so faces stay readable on small squares.
- Game state is just the list of moves played. The position is rebuilt with chess.js on each change, which is cheap and makes undo trivial.

## Roadmap

- [x] Persist the game and chosen side in `localStorage`
- [ ] Sounds and haptics
- [ ] Move animations between squares
- [ ] Alternative themes and character skins
- [ ] Pass-and-play auto-flip option

## Licence

MIT. See [LICENSE](LICENSE).

Games and the chosen computer/pass-and-play mode save automatically on this device after moves, undo, and new-game actions. Existing saves migrate to computer mode without losing moves. Restoring replays the move history so captures, castling, repetition, and undo remain correct. Invalid or unavailable storage falls back to a playable new game. Play options contain opponent, difficulty, side, theme, and installation; the promotion picker uses fluid columns with visible piece names.

In Auto, layout follows the window and the app requests `any` orientation on launch and resume to override a landscape default retained by an older Android installation. Portrait and Landscape request the selected screen orientation directly from the tap. If the browser requires fullscreen, the app enters fullscreen and retries; Auto exits fullscreen opened for rotation. Startup and resume never enter fullscreen automatically. Failed requests offer a retry and the exact browser error under Rotation details. Portrait also stacks the layout; if a browser cannot rotate into Landscape, the board stays usable until you turn the device. New choices persist in `squishy-screen-mode`; older `squishy-orientation` values are ignored so stale settings do not unexpectedly lock the app. It also checks for service-worker updates when returning to the app or reconnecting. On short landscape screens the board stays visible while the control column scrolls separately. The playful gradients, rounded panels, and tactile buttons are retained.
