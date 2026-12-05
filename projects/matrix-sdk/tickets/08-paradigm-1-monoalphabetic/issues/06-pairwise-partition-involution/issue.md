# Issue 06: [Ticket 08] Red-Green Cycle: Pairwise Partition Involution Quad (Kama Sutra)

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 8.6
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-35

---

## 1. Problem & Context (Why This Matters)
Documented in the 4th-century CE *Kama Sutra* of Vatsyayana under secret writing (*mlecchita vikalpa*), pairwise reciprocal substitution is the historical foundation of all symmetric partition involutions. Instead of relying on a fixed linguistic rule (like Atbash, Albam, or Atbah), the Kama Sutra allows communicators to choose an arbitrary pairing of alphabet letters.

Mathematically, any set of disjoint 2-cycles forms an involution permutation $\pi$ where $\pi^2 = \text{id}$. Without a generalized pairwise partition involution component in Step 36 of the deciphering lifecycle, the SDK cannot construct arbitrary reciprocal keys or test arbitrary pairwise substitution hypotheses.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`pairwise-partition-involution.types.ts`, `pairwise-partition-involution.test.ts`, `pairwise-partition-involution.ts`, `index.ts`) is implemented under `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/`.

It delivers `PairwisePartitionInvolutionCipher` and `pairwisePartitionInvolution`, providing:
1. **Mathematical Involution:** Guarantees $\pi(\pi(x)) = x$ for all inputs across any alphabet or Ring $\mathbb{Z}/22\mathbb{Z}$.
2. **Arbitrary Pair Configurations:** Accepts custom string pairs or numerical tuples with strict disjoint verification.
3. **DevEx & Ergonomics:** Fluent pair queries, native iterability over pairs (`for...of`), and diagnostic formatters (`.toString()`, `.toJSON()`).
4. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `pairwise-partition-involution.test.ts` covering all 8 developer scenarios: arbitrary pairings, mathematical involution invariant, overlapping pair error rejection, unmapped fallback handling, string/vector overloads, safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo, native iterable ergonomics, and diagnostic formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `PairwiseOptions` and `PairwisePartitionInvolutionCipherInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and factory function in `pairwise-partition-involution.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements disjoint validation, symmetric bidirectional mapping, and safe fallback handling.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/paradigm-1/pairwise-partition-involution/pairwise-partition-involution.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `PairwisePartitionInvolutionCipher` operates over arbitrary string characters or Ring $\mathbb{Z}/22\mathbb{Z}$ ordinals.
- [ ] Strictly satisfies the mathematical involution theorem: $\text{transform}(\text{transform}(x)) === x$.
- [ ] Throws `OverlappingPairError` when duplicate symbols appear in input pairs under `strictDisjointCheck`.
- [ ] Correctly handles unmapped fallback ('identity' vs 'throw').
- [ ] Native iterability over all partition pairs supported.
- [ ] Both string and numerical vector inputs supported.
- [ ] Diagnostic formatters (`toString()`, `toJSON()`) produce accurate output.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/ciphers/paradigm-1/pairwise-partition-involution/pairwise-partition-involution.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-35 Pairwise Partition Involution Quad (Kama Sutra)
- **Directory:** `tb-01-pairwise-partition-involution/`
- **Target Workspace:** `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/pairwise-partition-involution.types.ts`
  - `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/pairwise-partition-involution.test.ts`
  - `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/pairwise-partition-involution.ts`
  - `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/index.ts`
