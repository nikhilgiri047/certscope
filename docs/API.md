# API

- `GET /api/health`
- `GET /api/demo` — demo PEM bundle.
- `POST /api/analyze` — `{ pem }` → records, chains, summary.
- `POST /api/host-check` — `{ pem, hostname }` → match result.
- `POST /api/match-key` — `{ pem, keyPem }` → match result.
- `POST /api/blast` — `{ pem, targetIndex }` → target and affected certificates.
