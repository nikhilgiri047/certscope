# certscope

> **Most certificate tools give you a status. certscope gives you the chain behind it.**

Offline X.509 certificate workbench: parse PEM bundles, build chains, score risk, check hostnames, and simulate expiry or CA cascade impact. Zero dependencies. Runs entirely offline.

**Who it's for:** platform and security engineers auditing TLS certificates, SREs planning certificate renewals, and teams checking a bundle before it reaches production.

<p align="center">
  <a href="https://github.com/nikhilgiri047/certscope/actions/workflows/ci.yml"><img src="https://github.com/nikhilgiri047/certscope/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://github.com/nikhilgiri047/certscope/releases"><img src="https://img.shields.io/github/v/release/nikhilgiri047/certscope?color=7c3aed&label=release" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e.svg" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runtime-Node.js%2018%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <img src="https://img.shields.io/badge/dependencies-zero-0ea5e9" alt="Zero dependencies" />
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" alt="CertScope dashboard: PEM bundle with risk scores, chain view, and expiry timeline" width="100%" />
</p>

### The 3 view modes

Run certscope on any PEM bundle and receive:

- **Chain view** — visual timeline of certificate validity, completeness status, and trust anchor
- **Risk scoring** — per-certificate risk from expiry runway, key strength, and chain gaps
- **Blast-radius simulator** — preview what breaks when a certificate or CA is removed

### What you'll get

Audit a certificate bundle and receive:

- **Validity timeline** — per-certificate expiry dates with risk color coding
- **Chain completeness** — trust anchor check, intermediate verification, and gap detection
- **Hostname verification** — SAN and CN matching against provided hostname
- **Private-key matching** — confirm a private key belongs to a specific certificate
- **Blast-radius** — modules/certificates that break when a CA is removed
- **Per-certificate risk score** — from expiry runway, key strength, and chain gaps
- **Light and dark themes** and keyboard shortcuts
- **Strict CSP** — no network calls, no telemetry

## Contents

- [Why certscope?](#why-certscope)
- [Key features](#key-features)
- [Quick start](#quick-start)
- [Example output](#example-output)
- [The 3 view modes](#the-3-view-modes)
- [How it works](#how-it-works)
- [API](#api)
- [Dashboard](#dashboard)
- [Limitations](#limitations)
- [Documentation](#documentation)
- [FAQ](#faq)
- [Getting help](#getting-help)
- [Contributing](#contributing)
- [License](#license)
- [Roadmap](#roadmap)

## Why certscope?

OpenSSL commands are powerful and hard to remember. certscope gives you a visual workbench that parses PEM bundles, builds the chain, checks hostnames, matches private keys, and shows what breaks when a certificate or CA expires — all in one Node process with no network calls.

| | certscope | Typical alternative |
| --- | :---: | :---: |
| Visual chain and expiry timeline | Yes | OpenSSL text output |
| Simulates expiry and CA cascade impact | Yes | No |
| Works offline with zero dependencies | Yes | Needs OpenSSL tooling |
| Private-key matching to certificate | Yes | Manual verification |

## Key features

- Parse PEM bundles and base64 DER certificates
- Validity timeline with per-certificate risk score
- Chain view with completeness status and trust anchor checks
- Hostname verification against SAN and CN
- Private-key matching to confirm a key belongs to a certificate
- Blast-radius simulator for expiry and CA removal
- Light and dark themes, keyboard shortcuts, strict CSP
- Zero runtime dependencies; runs entirely offline

## Quick start

**Requirements:** Node.js 18+. Zero runtime dependencies.

1. Install:

   ```bash
   npm install certscope
   ```

2. Start the dashboard:

   ```bash
   npm start
   ```

   A local server starts on port 8140 with a PEM bundle loaded and risk scores displayed.

3. Analyze from the CLI:

   ```bash
   npx certscope serve --port 8140
   ```

## Example output

```
CertScope v1.0.0
Bundle: bundle.pem (3 certificates)
Chain: Complete (trust anchor valid)
Risk score: 12/100 (Low)

Certificate 1: root CA
  Expires: 2030-01-01 (Valid for 3 years)
  Risk: Low (expiry runway: 4 years)
  Key strength: 4096 bits
  Hostname match: N/A (root CA)

Certificate 2: intermediate CA
  Expires: 2028-06-01 (Valid for 2 years)
  Risk: Medium (expiry runway: 2 years)
  Key strength: 2048 bits
  Hostname match: n/a

Certificate 3: leaf certificate
  Expires: 2025-12-01 (Expires in 3 months)
  Risk: High (expiry runway: 3 months)
  Key strength: 2048 bits
  Hostname: api.example.com ✅ Match
```

## The 3 view modes

**Chain view** — visual timeline of certificate validity, completeness status, and trust anchor. Shows each certificate in the bundle with its expiry date, risk level, and relationship to other certificates.

**Risk scoring** — per-certificate risk from expiry runway, key strength, and chain gaps. Higher risk = closer to expiry or weaker key.

**Blast-radius simulator** — preview what breaks when a certificate or CA is removed. Shows the cascade of trust failures.

## How it works

The analysis is deterministic and explainable. Core building blocks:

- X.509 chain validation and trust anchor checks
- Risk scoring from expiry runway, key strength, and chain gaps
- Blast-radius graph for CA removal
- Hostname verification against SAN and CN

Every result is computed locally. No cloud calls, no telemetry, no hidden heuristics.

## API

```js
import { parseBundle, validateHostname, matchKey, blastRadius } from 'certscope';

const bundle = parseBundle(pemString);
const chainValid = validateHostname(bundle, 'api.example.com');
const keyMatch = matchKey(bundle.certs[0], privateKeyFile);
const radius = blastRadius(bundle, 'intermediate CA');

console.log(radius.modulesAffected, radius.weeksUntilExpiry);
```

Advanced helpers are available on the same instance: `generateChain, getCertRisk, getChainGaps, verifyKeyUsage`.

## Dashboard

The local dashboard (`ui/dashboard.html`) shows the PEM bundle with risk scores, chain view, and blast-radius simulator. It supports light and dark themes and keyboard shortcuts. It runs fully offline: no CDNs, no network calls.

## Limitations

- Input must be PEM bundle or base64 DER certificates.
- Risk scoring is based on expiry runway, key strength, and chain gaps only.
- The dashboard shows sample data; load your own bundle to see real numbers.
- Private-key matching requires the key file to be provided in PEM format.

## Documentation

- [`docs/`](docs/) — architecture, API, and benchmarks (API.md, ARCHITECTURE.md, BENCHMARKS.md, DESIGN.md)
- [PRIOR_ART.md](PRIOR_ART.md) — prior art and where this project adds value
- [SECURITY.md](SECURITY.md) — how to report a vulnerability
- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup and pull request rules
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards

## FAQ

**Does it run in a browser?** The dashboard is plain HTML/CSS/JS and works offline. The certscope engine runs on Node.js.

**Can I use it in CI?** Yes. Call the API functions in a Node script and fail the build on a high risk score.

**Does it send data anywhere?** No. All computation runs on your machine.

**Why not just use OpenSSL?** OpenSSL gives you text output. certscope gives you a visual workbench with risk scores, chain view, and blast-radius simulation.

## Getting help

- Open an [issue](https://github.com/nikhilgiri047/certscope/issues) for bugs or feature requests.
- Start a [discussion](https://github.com/nikhilgiri047/certscope/discussions) for questions.
- See [SECURITY.md](SECURITY.md) to report a vulnerability privately.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, run the test suite, and keep changes focused.

```bash
npm install
npm test
```

## License

MIT &copy; [nikhilgiri047](https://github.com/nikhilgiri047/certscope). See [LICENSE](LICENSE). This project is free to use, modify, and distribute.

## Roadmap

- [ ] GitHub Action for CI certificate checks
- [ ] Source map integration for code signing verification
- [ ] VS Code extension with inline certificate details
- [ ] More risk factors (OCSP stapling, SMIME, code signing)

## Star this repo

If certscope helps you audit your TLS certificates, please star the repo. It helps others discover the project.

## Star history

<p align="center">
  <a href="https://star-history.com/#nikhilgiri047/certscope&Date"><img src="https://api.star-history.com/svg?repos=nikhilgiri047/certscope&type=Date" alt="Star history chart" width="600" /></a>
</p>
