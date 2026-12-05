# TICKET-06: Cryptanalytic Profiling (Chi-squared, IoC, Kasiski, Autocorrelation, KL Divergence)

## Epic & Target Package
- **Epic:** Phase 6 — Cryptanalytic Profiling
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Tracker:** `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Phase 6, Tasks 6.1 - 6.5)
- **Spine Reference:** `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-21, TB-22, TB-23, TB-24, TB-25)

## Bounded Scope & Objectives
Author the foundational statistical and information-theoretic profiling suite for cryptographic text analysis within `@geometry/matrix-sdk`. Operating 100% offline alongside linear algebra engines (`ml-matrix`, `mathjs`) and per-cipher SQLite storage (`@libsql/client`), the profiling engine characterizes unknown ciphertexts across five mathematical dimensions in Steps 19–25 of the 50-step deciphering lifecycle: character distribution with Pearson's chi-squared goodness-of-fit ($\chi^2$), Index of Coincidence ($\text{IoC}$), Kasiski $n$-gram distance examination for period discovery, shift-coincidence autocorrelation ($A(\tau)$) for periodic rotor detection where Kasiski fails, and Shannon entropy ($H(X)$) coupled with Kullback-Leibler divergence ($D_{KL}$) against baseline classical Hebrew and multilingual corpora.

### Key Deliverables:
1. **Frequency Distribution & $\chi^2$ Goodness-of-Fit (TB-21):** `calculateFrequencyDistribution` computing counts, relative frequencies, and Pearson $\chi^2$ distance against canonical language frequency tables (Hebrew 22-letter, English 26-letter, Greek 24-letter).
2. **Index of Coincidence ($\text{IoC}$) (TB-22):** `calculateIndexOfCoincidence` evaluating Friedman's unigraph coincidence probability to classify texts as monoalphabetic, polyalphabetic, or random noise.
3. **Kasiski Key Length Examination (TB-23):** `calculateKasiskiKeyLength` extracting repeated $n$-grams ($n \ge 3$), calculating pairwise position intervals, and factoring greatest common divisors (GCDs) to deduce keyword length $L$.
4. **Autocorrelation Shift-Coincidence Function (TB-24):** `calculateAutocorrelation` computing $A(\tau) = \sum \mathbb{I}(v_i = v_{i+\tau})$ across lags $\tau \in [1, \text{maxLag}]$ to detect cyclic periods in short ciphertexts.
5. **Entropy & KL Divergence Scorer (TB-25):** `calculateEntropyAndDivergence` calculating Shannon entropy $H(X)$ in bits and relative entropy $D_{KL}(P_{\text{observed}} \parallel Q_{\text{biblical}})$ to evaluate decryption plausibility against classical Hebrew corpora.

## Target File Paths (FaaC Quads)
- `geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.types.ts`
- `geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.test.ts`
- `geometry/src/ciphers/profiling/frequency-analysis/calculate-frequency-distribution.ts`
- `geometry/src/ciphers/profiling/frequency-analysis/index.ts`
- `geometry/src/ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.types.ts`
- `geometry/src/ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.test.ts`
- `geometry/src/ciphers/profiling/index-of-coincidence/calculate-index-of-coincidence.ts`
- `geometry/src/ciphers/profiling/index-of-coincidence/index.ts`
- `geometry/src/ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.types.ts`
- `geometry/src/ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.test.ts`
- `geometry/src/ciphers/profiling/kasiski-examination/calculate-kasiski-key-length.ts`
- `geometry/src/ciphers/profiling/kasiski-examination/index.ts`
- `geometry/src/ciphers/profiling/autocorrelation/calculate-autocorrelation.types.ts`
- `geometry/src/ciphers/profiling/autocorrelation/calculate-autocorrelation.test.ts`
- `geometry/src/ciphers/profiling/autocorrelation/calculate-autocorrelation.ts`
- `geometry/src/ciphers/profiling/autocorrelation/index.ts`
- `geometry/src/ciphers/profiling/entropy-divergence/calculate-entropy-divergence.types.ts`
- `geometry/src/ciphers/profiling/entropy-divergence/calculate-entropy-divergence.test.ts`
- `geometry/src/ciphers/profiling/entropy-divergence/calculate-entropy-divergence.ts`
- `geometry/src/ciphers/profiling/entropy-divergence/index.ts`

## Acceptance Criteria
- [ ] All 5 profiling components follow strict Function-as-a-Component (FaaC) structure with dedicated `.types.ts`, `.test.ts`, `.ts`, and `index.ts`.
- [ ] Safe Ring $\mathbb{Z}/22\mathbb{Z}$ arithmetic and normalized probability vector invariants are strictly enforced: `((n % 22) + 22) % 22`.
- [ ] Chi-squared goodness-of-fit calculates exact deviations and degree-of-freedom statistics.
- [ ] Index of coincidence accurately distinguishes monoalphabetic ($\text{IoC} \approx 0.068 - 0.077$) from polyalphabetic/random distributions ($\approx 0.038 - 0.045$).
- [ ] Kasiski detector correctly extracts repeated substrings and computes interval GCD frequency rankings.
- [x] Autocorrelation correctly detects key periods on periodic polyalphabetic streams without requiring identical $n$-grams.
- [ ] Entropy scorer returns Shannon entropy in bits ($H \le \log_2(m)$) and non-negative KL divergence with epsilon smoothing.
- [ ] Zero TypeScript errors (`bun x tsc -p ./geometry/tsconfig.json --noEmit`), zero `: any`, and 100% green test assertions across all suites.

## Reviewing Skills
- `bdd-specification` (Outside-in behavioral test formulation)
- `curry-howard` (Type signatures and schema contracts)
- `clean-architecture` (Domain boundary separation)

## Generated Issues (Red-Green Cycles)
- [Issue 01: TB-21 Frequency Distribution & Chi-Squared Goodness-of-Fit](./issues/01-frequency-analysis/issue.md)
  - [TB-01: Frequency Distribution & Chi-Squared](./issues/01-frequency-analysis/tb-01-frequency-analysis/plan.md)
- [Issue 02: TB-22 Index of Coincidence Evaluation](./issues/02-index-of-coincidence/issue.md)
  - [TB-01: Index of Coincidence Evaluation](./issues/02-index-of-coincidence/tb-01-index-of-coincidence/plan.md)
- [Issue 03: TB-23 Kasiski Key Length Examination](./issues/03-kasiski-examination/issue.md)
  - [TB-01: Kasiski Key Length Examination](./issues/03-kasiski-examination/tb-01-kasiski-examination/plan.md)
- [Issue 04: TB-24 Autocorrelation Shift-Coincidence Function](./issues/04-autocorrelation/issue.md)
  - [TB-01: Autocorrelation Shift-Coincidence Function](./issues/04-autocorrelation/tb-01-autocorrelation/plan.md)
- [Issue 05: TB-25 Entropy & KL Divergence Scorer](./issues/05-entropy-divergence/issue.md)
  - [TB-01: Entropy & KL Divergence Scorer](./issues/05-entropy-divergence/tb-01-entropy-divergence/plan.md)
