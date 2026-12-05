# TICKET-09: Paradigm 2 — Homophonic Substitution & Syllabic Nomenclators

## Epic & Target Package
- **Epic:** Phase 9 — Paradigm 2: Homophonic Substitution & Syllabic Nomenclators
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Tracker:** `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Phase 9, Tasks 9.1 - 9.3)
- **Spine Reference:** `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-37, TB-38, TB-39)

## Bounded Scope & Objectives
Implement the three historical paradigms of homophonic and nomenclator cryptography in Steps 31–35 of the 50-step deciphering lifecycle: Ibn Durayhim's stochastic homophonic mapping (assigning multiple cipher tokens proportional to letter frequency to flatten unigram distributions), the Renaissance Diplomatic Hybrid Nomenclator (combining individual letter homophones with word/phrase codebook integers), and the Rossignol Syllabic Cancelling Nomenclator (the Great Cipher of Louis XIV featuring hundreds of syllabic numerical codes combined with preceding-code cancellation traps). Operates 100% offline within `@geometry/matrix-sdk` over Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`) and extended token spaces.

### Key Deliverables:
1. **Homophonic Stochastic Mapping (Ibn Durayhim) (TB-37):** `homophonicStochasticMapping` mapping characters to homophonic token sets proportional to frequency, with deterministic seeded pseudo-random selection for reproducible encryption and deterministic reverse lookup for decryption.
2. **Hybrid Syllabic Codebook (Diplomatic Nomenclator) (TB-38):** `hybridSyllabicCodebook` supporting hybrid two-tier encoding: greedy longest-prefix matching for word codebook tokens and homophonic substitution for residual letters.
3. **Syllabic Cancelling Nomenclator (The Great Cipher of Louis XIV) (TB-39):** `syllabicCancellingNomenclator` implementing the 587-element syllabic codebook of Antoine & Bonaventure Rossignol, including trap null codes and the retroactive cancellation command code that deletes the immediately preceding syllable.

## Target File Paths (FaaC Quads)
- `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.types.ts`
- `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.test.ts`
- `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.ts`
- `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/index.ts`
- `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/hybrid-syllabic-codebook.types.ts`
- `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/hybrid-syllabic-codebook.test.ts`
- `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/hybrid-syllabic-codebook.ts`
- `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/index.ts`
- `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/syllabic-cancelling-nomenclator.types.ts`
- `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/syllabic-cancelling-nomenclator.test.ts`
- `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/syllabic-cancelling-nomenclator.ts`
- `geometry/src/ciphers/paradigm-2/syllabic-cancelling-nomenclator/index.ts`

## Acceptance Criteria
- [ ] Homophonic mapping generates flattened ciphertext distributions where $\chi^2$ distance to uniform distribution is minimized.
- [ ] Decryption is 100% deterministic: every homophone uniquely maps back to its source letter.
- [ ] Hybrid codebook executes greedy longest-match tokenization before falling back to individual letter homophones.
- [ ] Cancelling nomenclator correctly processes cancellation codes by purging the preceding syllable from output.
- [ ] Zero `: any`, zero `@ts-ignore`, and clean compilation under `bun x tsc -p ./geometry/tsconfig.json --noEmit`.

## Reviewing Skills
- `bdd-specification` (Stochastic invariant tests and state machine cancellation verifications)
- `curry-howard` (Type schemas for codebooks and homophone tables)
- `clean-architecture` (Domain separation of nomenclators and tokenizers)

## Generated Issues (Red-Green Cycles)
- [Issue 01: TB-37 Homophonic Stochastic Mapping Quad](./issues/01-homophonic-mapping/issue.md)
  - [TB-01: Homophonic Stochastic Mapping Quad](./issues/01-homophonic-mapping/tb-01-homophonic-mapping/plan.md)
- [Issue 02: TB-38 Hybrid Syllabic Codebook Quad](./issues/02-hybrid-syllabic-codebook/issue.md)
  - [TB-01: Hybrid Syllabic Codebook Quad](./issues/02-hybrid-syllabic-codebook/tb-01-hybrid-syllabic-codebook/plan.md)
- [Issue 03: TB-39 Syllabic Cancelling Nomenclator Quad](./issues/03-cancelling-nomenclator/issue.md)
  - [TB-01: Syllabic Cancelling Nomenclator Quad](./issues/03-cancelling-nomenclator/tb-01-cancelling-nomenclator/plan.md)
