# TICKET-07: Turing Crib Dragging Engine & Automated Key Recovery

## Epic & Target Package
- **Epic:** Phase 7 — Turing Crib Dragging Engine & Automated Key Recovery
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Tracker:** `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Phase 7, Tasks 7.1 - 7.4)
- **Spine Reference:** `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-26, TB-27, TB-28, TB-29)

## Bounded Scope & Objectives
Implement Alan Turing's crib-dragging methodology (Banburismus) adapted for Semitic modular rings and polyalphabetic historical ciphers in Steps 26–30 of the 50-step deciphering lifecycle. Operating 100% offline alongside isolated SQLite storage (`@libsql/client`) and linear algebra engines (`ml-matrix`, `mathjs`), the system slides candidate words (cribs) across ciphertext windows, computes the implied differential key vector in Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`), scores implied key regularity (detecting constant shifts, linear rotor stepping, or dictionary keywords), executes automated dictionary crib attacks across high-probability Hebrew root vocabularies, and exposes a clean facade barrel export.

### Key Deliverables:
1. **Sliding Window Differential Key Extractor (TB-26):** `dragCrib` sliding candidate word vectors across ciphertext offsets $[0, L - k]$, computing differential key vector $\mathbf{k}^{(j)} = ((\mathbf{w}^{(j)} - \mathbf{p}) \pmod m + m) \pmod m$, and checking contradiction rules (Turing crashes).
2. **Implied Key Regularity Scorer (TB-27):** `scoreImpliedKeyRegularity` evaluating implied key vectors for constant values (monoalphabetic Caesar), arithmetic progression (Trithemius/rotor disk), keyword repetition, or linguistic plausibility.
3. **Automated Dictionary Crib Solver (TB-28):** `solveAutomatedCribs` ingesting a dictionary of high-frequency words (e.g. `["למלך", "אמן", "יהוה", "באמת"]`), sweeping all cribs across the ciphertext, filtering high-confidence matches, and assembling complete key hypotheses.
4. **Crib Dragging Facade Barrel Export (TB-29):** Re-exporting all crib-dragging capabilities via `geometry/src/ciphers/crib-dragging/index.ts` with comprehensive end-to-end deciphering validation.

## Target File Paths (FaaC Quads)
- `geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.types.ts`
- `geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.test.ts`
- `geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.ts`
- `geometry/src/ciphers/crib-dragging/crib-dragging-engine/index.ts`
- `geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.types.ts`
- `geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.test.ts`
- `geometry/src/ciphers/crib-dragging/implied-key-regularity/implied-key-regularity.ts`
- `geometry/src/ciphers/crib-dragging/implied-key-regularity/index.ts`
- `geometry/src/ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.types.ts`
- `geometry/src/ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.test.ts`
- `geometry/src/ciphers/crib-dragging/automated-crib-solver/automated-crib-solver.ts`
- `geometry/src/ciphers/crib-dragging/automated-crib-solver/index.ts`
- `geometry/src/ciphers/crib-dragging/index.ts`
- `geometry/src/ciphers/crib-dragging/crib-dragging.test.ts`

## Acceptance Criteria
- [ ] Safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo arithmetic `((n % 22) + 22) % 22` enforced across all key extraction formulas.
- [ ] Crib dragging identifies valid offsets without boundary overflow ($0 \le j \le L - k$).
- [ ] Detects impossible encryption conditions (e.g. non-self-encryption crash or alphabet range violations).
- [ ] Key regularity scorer accurately distinguishes monoalphabetic constants ($k_i = c$), linear step progressions ($k_{i+1} - k_i \equiv \delta \pmod m$), and random noise.
- [ ] Automated solver runs multi-crib batches against unknown ciphertexts and returns ranked candidate keys and decrypted spans.
- [ ] Full FaaC architecture with dedicated barrel re-exports.
- [ ] Zero `: any`, zero `@ts-ignore`, and clean compilation under `bun x tsc -p ./geometry/tsconfig.json --noEmit`.

## Reviewing Skills
- `bdd-specification` (Adversarial test formulation)
- `curry-howard` (Type signatures and mathematical schemas)
- `clean-architecture` (Domain boundary purity)

## Generated Issues (Red-Green Cycles)
- [Issue 01: TB-26 Sliding Window Differential Key Extractor](./issues/01-crib-dragging-engine/issue.md)
  - [TB-01: Sliding Window Differential Key Extractor](./issues/01-crib-dragging-engine/tb-01-crib-dragging-engine/plan.md)
- [Issue 02: TB-27 Implied Key Regularity Scorer](./issues/02-implied-key-regularity/issue.md)
  - [TB-01: Implied Key Regularity Scorer](./issues/02-implied-key-regularity/tb-01-implied-key-regularity/plan.md)
- [Issue 03: TB-28 Automated Dictionary Crib Solver](./issues/03-automated-crib-solver/issue.md)
  - [TB-01: Automated Dictionary Crib Solver](./issues/03-automated-crib-solver/tb-01-automated-crib-solver/plan.md)
- [Issue 04: TB-29 Crib Dragging Facade Barrel Export](./issues/04-crib-dragging-facade/issue.md)
  - [TB-01: Crib Dragging Facade Barrel Export](./issues/04-crib-dragging-facade/tb-01-crib-dragging-facade/plan.md)
