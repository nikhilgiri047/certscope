# Prior Art and Gap Analysis: CertScope

CertScope sits next to established tools in this space. This page describes what common
alternatives cover and where CertScope adds value.

## Capability comparison

| Capability | CertScope | Typical alternative |
| --- | :---: | :---: |
| Visual chain and expiry timeline | Yes | OpenSSL text output |
| Simulates expiry and CA cascade impact | Yes | No |
| Works offline with zero dependencies | Yes | Needs OpenSSL tooling |

## The gap this project closes

OpenSSL commands are powerful and hard to remember. CertScope gives you a visual workbench that parses PEM bundles, builds the chain, checks hostnames, matches private keys, and shows what breaks when a certificate or CA expires — all in one Node process with no network calls.

## What is intentionally out of scope

- No hosted service, user accounts, or cloud sync.
- No telemetry: all analysis runs locally on your machine.
- Input formats and languages are limited to those listed in the README.

## Status

This gap analysis is reviewed with each release. Comments and corrections are welcome in
[Discussions](https://github.com/nikhilgiri047/certscope/discussions).
