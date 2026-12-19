<div align="center">
  <img src="docs/banner.svg" alt="CertScope banner" width="100%" />
</div>

<p align="center">
  <a href="https://github.com/nikhilgiri047/certscope/actions/workflows/ci.yml"><img src="https://github.com/nikhilgiri047/certscope/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://github.com/nikhilgiri047/certscope/releases"><img src="https://img.shields.io/github/v/release/nikhilgiri047/certscope?color=7c3aed&label=release" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e.svg" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runtime-Node.js%2018%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <a href="https://github.com/nikhilgiri047/certscope/stargazers"><img src="https://img.shields.io/github/stars/nikhilgiri047/certscope?style=social" alt="GitHub stars" /></a>
</p>

<h3 align="center">An offline X.509 certificate workbench: parse, verify, score, and simulate expiry impact.</h3>

<p align="center">Offline X.509 certificate workbench: parse PEM bundles, build chains, score risk, check hostnames, and simulate expiry or CA cascade impact.</p>

<p align="center">
  <a href="#quick-start"><strong>Quick start</strong></a> &middot;
  <a href="#key-features"><strong>Features</strong></a> &middot;
  <a href="#how-it-works"><strong>How it works</strong></a> &middot;
  <a href="https://github.com/nikhilgiri047/certscope/discussions"><strong>Discussions</strong></a>
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" alt="CertScope dashboard" width="100%" />
</p>

## Why CertScope?

OpenSSL commands are powerful and hard to remember. CertScope gives you a visual workbench that parses PEM bundles, builds the chain, checks hostnames, matches private keys, and shows what breaks when a certificate or CA expires — all in one Node process with no network calls.

| | CertScope | Typical alternative |
| --- | :---: | :---: |
| Visual chain and expiry timeline | Yes | OpenSSL text output |
| Simulates expiry and CA cascade impact | Yes | No |
| Works offline with zero dependencies | Yes | Needs OpenSSL tooling |

## Who it's for

- Platform and security engineers auditing TLS certificates
- SREs planning certificate renewals
- Teams checking a bundle before it reaches production

## Key features

- Parse PEM bundles and base64 DER certificates
- Validity timeline with a per-certificate risk score
- Chain view with completeness status
- Hostname verification against SAN and CN
- Private-key matching to confirm a key belongs to a certificate
- Blast-radius simulator for expiry and CA removal
- Light and dark themes, keyboard shortcuts, strict CSP

## Quick start

**Requirements:** Node.js 18+. Zero runtime dependencies.

```bash
npm install
npm test
npm start
```

A local dashboard opens on port 8140 with a PEM bundle loaded and risk scores displayed.

## Usage

```bash
node src/cli.js serve --port 8140
npm run lint
```

## How it works

The analysis is deterministic and explainable. Core building blocks:

- X.509 chain validation and trust anchor checks
- Risk scoring from expiry runway, key strength, and chain gaps
- Blast-radius graph for CA removal

Every result is computed locally. No cloud calls, no telemetry, no hidden heuristics.

## Documentation

- [`docs/`](docs/) — architecture, API, and benchmarks (API.md, ARCHITECTURE.md, BENCHMARKS.md, DESIGN.md)
- [PRIOR_ART.md](PRIOR_ART.md) — prior art and where this project adds value
- [SECURITY.md](SECURITY.md) — how to report a vulnerability
- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup and pull request rules
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, run the test suite, and keep changes focused.

## License

MIT &copy; [nikhilgiri047](https://github.com/nikhilgiri047/certscope). See [LICENSE](LICENSE).
