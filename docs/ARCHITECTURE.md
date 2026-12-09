# Architecture

- `src/engine.js` — parsing, risk scoring, chain building, host/key checks, blast radius.
- `src/server.js` — HTTP API and static assets.
- `src/cli.js` — serve command.
- `src/demo.js` — embedded demo bundle.
- `static/` — browser UI with timeline, details, chain, and blast simulator.
- `tests/fixtures/` — sample certificates for deterministic tests.
