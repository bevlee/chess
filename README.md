# Pattern Lab

A local-first chess workspace built with Svelte 5, Vite, Lichess Chessground, chess.js, and Stockfish 19 Lite. No backend or API keys are needed.

## Run

Requires Node.js 24 or newer.

```sh
npm install
npm run dev
```

Open the URL printed by Vite. To verify and build:

```sh
npm run check
npm test
npm run build
```

Deploy the contents of `dist/` to a static host (including an Oracle VM running Nginx or Caddy). Serve `.wasm` as `application/wasm` and JavaScript as `text/javascript`. The engine files are copied from the pinned npm dependency on installation; no CDN is required. The interface optionally loads Google Fonts and falls back to system fonts.

## Sicilian workshop

The default view opens the Grand Prix Attack. Two original lines cover a kingside buildup against a fianchetto and adaptation to an early ...e6/...d5–d4 central advance. Each has seventeen explained half-moves (through White’s ninth move), full-line recall, and two plan questions. These are selected instructional continuations, not forced sequences or a complete repertoire. The four Smith–Morra lessons remain available: offering the gambit, coordinating development, handling a declined gambit, and recognizing the Siberian counterattack. Start in **Learn** at move one and follow the complete introductory sample line, with explanations and board arrows. Then **Recall moves** tests the same line on the board with your choice of automatic Black replies or playing both sides yourself. Moves outside the selected line return to the current position for another try; other legal moves are not automatically called bad chess. **Choose a plan** presents three strategic goals at selected positions, with tailored feedback and a retry before moving on. The board and engine are locked during plan questions. Hints, retries and completed player moves are counted in recall. **Explore** allows other legal continuations and engine analysis. The Siberian trap is demonstration-only for move recall, followed by a conceptual question about Black’s threats.

During Learn and Recall, **Who plays Black?** lets you choose **Auto-play the opponent** (the default) or **I play both sides**. The preference stays in this browser. Automatic replies follow the lesson line; they pause in Explore and plan quizzes. In manual Recall, the lesson checks Black’s moves too. Switching the option cancels pending automatic replies without restarting the line. Guided demonstration and exploration allow stepping through both sides. Adaptive bots, automatic assessment of strategic plans, mixed review scheduling and a comprehensive opening repertoire are not implemented.

`node scripts/make-mockup.mjs` generates `mockups/smith-morra.html`, a standalone visual preview with lesson selection and guided stepping. Use the main app for free board play and Stockfish analysis.

Deployment hostname: `chess.bevsoft.com`. The Bev Deploy configuration is in `skaffold.yaml`, `k8s/`, and `deploy/`; see `deploy/README.md` for the release and verification procedure.

## Use

- Drag or click pieces to make legal moves. Promotions offer all four choices.
- Training mode hides analysis until you reveal it. Write your candidate move, opponent's best reply, and continuation first.
- Stockfish analyzes for five seconds and shows up to three candidate lines. Scores are always from White's perspective. Click a line to play its first move.
- Go back and play another move to retain both branches. Select branches in the variation notebook.
- Load standard FEN positions or import a mainline PGN game. PGN annotation variations are not imported.
- Save positions and notes in this browser. This does not synchronize across devices, and saved positions do not include the variation tree.
- Right-drag to draw arrows. The two tactical examples are starting exercises, not an automated puzzle grading system.

## Hardware and engine

The app uses the approximately 1.8 MB **single-threaded Lite** WASM engine. Analysis runs on the visitor's CPU, in a Web Worker. It needs a modern WebAssembly-capable browser; it does not require a GPU, SharedArrayBuffer, or cross-origin isolation headers. The Lite network is weaker than full Stockfish. The hash table is configured to 32 MiB; total process memory is higher.

With browser analysis, the Oracle server serves static files only. Its CPU architecture does not affect engine compatibility. For optional native server analysis later, Stockfish is CPU based and supports x86-64 and ARM builds. A practical starting allocation for one analyst is 1–2 CPU threads and a 128–256 MiB hash table, with additional memory for the engine, OS and web service; these are starting settings, not fixed minimum requirements. Shared or fractional CPUs take longer to reach the same depth. Concurrent searches need resource limits and a queue.

The machine inspected during setup was **Griffin**, AMD Ryzen 5 7640HS (6 cores / 12 threads), with 24 GiB RAM. It is comfortably sufficient. The Oracle instance was not inspected; no Oracle machine details or SSH destination were available in this checkout.

Opening reference: [Starting Out: Sicilian Grand Prix Attack by Gawain Jones](https://www.simonandschuster.biz/books/Starting-Out-Sicilian-Grand-Prix-Attack/Gawain-Jones/9781857445473). All new move notes and quiz explanations are original.

Sources: [Chessground](https://github.com/lichess-org/chessground), [Stockfish.js browser engine](https://github.com/nmrugg/stockfish.js/tree/v19.0.1), [Stockfish hardware FAQ](https://official-stockfish.github.io/docs/stockfish-wiki/Stockfish-FAQ.html), [Stockfish installation](https://official-stockfish.github.io/docs/stockfish-wiki/Download-and-usage.html).

## Licensing

This project is GPL-3.0-or-later; see LICENSE. Chessground is GPL-3.0-or-later, Stockfish.js is GPL-3.0, and chess.js is BSD-2-Clause. Chessground's embedded Cburnett pieces are provided through its assets. See THIRD_PARTY.md for notices and source locations. When distributing the app and engine, provide the corresponding source and license notices under their applicable terms.

## Verification limits

Automated checks cover Svelte compilation, legal move destinations, tactical examples, score conversion, analysis cancellation, and a real bundled-WASM UCI search. An interactive browser session has not been exercised.
