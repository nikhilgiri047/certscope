# Benchmarks

Machine: Windows 11 (MINGW64), Node v22.23.2, x64, 8 logical CPUs.
Input: embedded demo bundle (4 certificates).

| Metric | Value |
|---|---:|
| Median (50 runs) | 0.372 ms |
| Mean | 0.558 ms |
| Min | 0.321 ms |
| Max | 4.993 ms |

Method: `scripts/benchmark.js` calls `analyzeBundle` 50 times after warm-up and
records `performance.now()`. Numbers are for this machine and input.
