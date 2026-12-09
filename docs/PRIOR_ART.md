# Prior art

CertScope is an offline X.509 certificate workbench. Comparable tools:

- CertView (VS Code extension) — inspect X.509 certificates, PEM/DER/CSR/CRL/PKCS files
  locally with expiry, SANs, fingerprints, chains, lint checks. Gap: editor-bound;
  no cascade simulation or bundle risk summary. (marketplace.visualstudio.com)
- CertConvert — offline desktop toolbox for converting, chaining, inspecting, and
  generating certificates. Gap: desktop app; no web UI or blast-radius simulation.
  (github.com/jermainewalkes/certconvert)
- Mozilla TLS Observatory / Certificate Explainer — web UI parsing certificate fields.
  Gap: historically hosted; not an offline bundle workbench. (github.com/mozilla/tls-observatory)
- certkit / certinspect / CertMonitor — CLI and library tools for inspecting and
  verifying certificates, chains, keys, and revocation. Gap: command-line focused;
  no interactive expiry cascade simulation. (github.com/sensiblebit/certkit, pypi.org/project/certinspect)
- tlschecker — CLI TLS checker with trust validation and metadata. Gap: network
  endpoint focused; not a paste-and-analyze workbench. (github.com/jbovet/tlschecker)

## What the state of the art does and why we differ

Existing tools inspect individual certificates or verify chains. CertScope adds an
interactive **expiry/CA cascade simulator**: select a certificate in a bundle and see
every dependent certificate that would become invalid if it expired or was removed,
alongside a risk score and hostname/key checks — entirely offline.
