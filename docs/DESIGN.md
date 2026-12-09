# Design

## Problem

Certificates are often inspected with `openssl x509 -text` or one-off web tools.
Understanding a bundle (root, intermediate, leaf) and the impact of one certificate
expiring requires manual tracing.

## World-first capability

**Offline certificate blast-radius simulation.** Paste a PEM bundle, select any
certificate, and CertScope reports every dependent certificate that chains to it.
No comparable offline web tool in the surveyed set offers this interactive cascade
view. See `docs/PRIOR_ART.md`.

## Implementation notes

- Parsing uses Node's built-in `crypto.X509Certificate`; no OpenSSL runtime needed.
- Chains are built with `checkIssued`.
- Risk scoring considers expiry, weak RSA/EC keys, missing SANs, self-signed leaves,
  and incomplete chains.
- Hostname and private-key checks use `checkHost` and `checkPrivateKey`.
- Blast radius uses issuer/dependent relationships derived from the chain.

## Safety

- No network access; no telemetry.
- Strict CSP; no CDNs.
- Private keys pasted for matching are used only in memory and never stored.
