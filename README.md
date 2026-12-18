# CertScope

Offline X.509 certificate workbench.

![tests](https://img.shields.io/badge/tests-10%20passing-brightgreen)
![runtime deps](https://img.shields.io/badge/runtime%20deps-0-blue)
![network](https://img.shields.io/badge/network-offline-lightgrey)
![license](https://img.shields.io/badge/license-MIT-green)

One Node process. Zero npm dependencies. Zero network calls.

## What it does

Parse PEM bundles, build chains, score risk, check hostnames and private-key matches, and simulate the blast radius of an expiring or removed certificate.

## Visual proof

![CertScope dashboard](docs/screenshots/overview.png)

## Quick start

```bash
cd certscope
npm test           # 10 tests, node --test
npm run lint       # syntax check
npm start          # http://127.0.0.1:8140
```

## Key features

- Parse PEM bundles and base64 DER certificates
- Validity timeline with per-certificate risk score
- Chain view with completeness status
- Hostname verification against SAN / CN
- Private-key matching (check that a key belongs to a certificate)
- Blast-radius simulator for expiry and removal
- Light and dark themes, keyboard shortcuts, 360px layout, strict CSP

## Why it matters

## Contributing
See CONTRIBUTING.md.

Existing certificate tools often require network access or only work with single files. CertScope is fully offline and handles bundles — so you can see the full blast radius when one certificate expires.

## License

MIT
