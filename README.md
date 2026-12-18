# CertScope

Offline X.509 certificate workbench. Built for DevOps and security engineers who need to manage PKI across environments without network access.

![CertScope dashboard](docs/screenshots/overview.png)

## Quick start

```bash
cd certscope
npm test           # 10 tests, node --test
npm run lint       # syntax check
npm start          # http://127.0.0.1:8140
```

Expected: a local dashboard opens with PEM bundle loaded and risk scores displayed.

## Why it exists

Existing certificate tools often require network access or only work with single files. CertScope is fully offline and handles bundles — so you can see the full blast radius when one certificate expires, and verify private-key matches across a whole chain.

## Who it's for

- DevOps engineers managing certificates across environments
- Security teams auditing PKI compliance
- DevOps teams rotating certificates without downtime
- Anyone who needs to verify hostname/SAN and private-key matches in bulk

## Key features

- Parse PEM bundles and base64 DER certificates
- Validity timeline with per-certificate risk score
- Chain view with completeness status
- Hostname verification against SAN / CN
- Private-key matching (check that a key belongs to a certificate)
- Blast-radius simulator for expiry and removal
- Light and dark themes, keyboard shortcuts, 360px layout, strict CSP

## Badges

![tests](https://img.shields.io/badge/tests-10%20passing-brightgreen)
![runtime deps](https://img.shields.io/badge/runtime%20deps-0-blue)
![network](https://img.shields.io/badge/network-offline-lightgrey)
![license](https://img.shields.io/badge/license-MIT-green)

## Documentation

- `docs/` — API reference, certificate chain guide, blast radius method

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Security

See [SECURITY.md](SECURITY.md).


## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=nikhilgiri047/certscope&type=Date)](https://star-history.com/#nikhilgiri047/certscope&Date)

## License

MIT