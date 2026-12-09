# CertScope

**Offline X.509 certificate workbench.** Parse PEM bundles, build chains, score
risk, check hostnames and private-key matches, and simulate the blast radius of an
expiring or removed certificate. One Node process, zero network.

```
$ certscope serve
# open http://127.0.0.1:8140
```

## World-first

Offline certificate blast-radius simulation: select a certificate in a bundle and
see every dependent certificate that would become invalid if it expired or was
removed. See `docs/PRIOR_ART.md` and `docs/DESIGN.md`.

## Quickstart

```bash
cd certscope
npm test          # 10 tests
npm run lint      # node --check
npm start         # http://127.0.0.1:8140
```

## Features

- Parse PEM bundles (and base64 DER).
- Validity timeline and risk score.
- Chain view with completeness status.
- Hostname and private-key matching.
- Blast-radius simulator.
- Light/dark themes, keyboard shortcuts, 360px layout, strict CSP.

## Docker

```bash
docker compose up --build
```

## Docs

- `docs/DESIGN.md`
- `docs/ARCHITECTURE.md`
- `docs/API.md`
- `docs/PRIOR_ART.md`
- `docs/BENCHMARKS.md`

## License

MIT.
