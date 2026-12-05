# Issue 04: [Ticket 08] Red-Green Cycle: Paired Subgroup Involution Quad (Achbi)

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 8.4
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-33

---

## 1. Problem & Context (Why This Matters)
In classical Hebrew and kabbalistic cryptography (*Temurah*), the Achbi system (אחב״ט or אחבי) establishes an alternate modular involution. Unlike Atbash (which reflects the entire alphabet end-to-end) or Albam (which shifts blocks uniformly by 11), Achbi partitions the 22 letters into two 11-letter halves and forms paired symmetric transpositions within each half ($0 \leftrightarrow 7, 1 \leftrightarrow 8, 2 \leftrightarrow 9, 3 \leftrightarrow 10, 4 \leftrightarrow 6$, with $5$ fixed).

Without a dedicated Achbi quad in Step 34 of the deciphering lifecycle, the SDK cannot evaluate medieval Hebrew cipher manuscripts that employ subgroup transpositions.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`paired-subgroup-involution.types.ts`, `paired-subgroup-involution.test.ts`, `paired-subgroup-involution.ts`, `index.ts`) is implemented under `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/`.

It delivers `PairedSubgroupInvolutionCipher` and `pairedSubgroupInvolution`, providing:
1. **Mathematical Involution:** Guarantees $\pi(\pi(x)) = x$ for all inputs across Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`).
2. **Canonical Achbi Pairing:** Maps $G_1$ and $G_2$ transpositions with fixed point isolation ($5$ and $16$).
3. **Multi-Alphabet Support:** Supports custom subgroup partitions.
4. **DevEx & Ergonomics:** Fluent pair queries, native iterability over subgroup pairs (`for...of`), and diagnostic formatters (`.toString()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `paired-subgroup-involution.test.ts` covering all 8 developer scenarios: canonical Achbi pairings, fixed point preservation, mathematical involution invariant, string/vector overloads, custom subgroup configurations, safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo, native iterable ergonomics, and diagnostic formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `SubgroupPair`, `AchbiOptions`, and `PairedSubgroupInvolutionCipherInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and factory function in `paired-subgroup-involution.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements subgroup permutation map, fixed point identity routing, and bi-directional character replacement.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/paradigm-1/paired-subgroup-involution/paired-subgroup-involution.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [x] `PairedSubgroupInvolutionCipher` operates over Ring $\mathbb{Z}/22\mathbb{Z}$ with safe modulo: `((n % 22) + 22) % 22`.
- [x] Strictly satisfies the mathematical involution theorem: $\text{transform}(\text{transform}(x)) === x$.
- [x] Correctly verifies canonical Achbi transformations ("אחבי" -> "חאטג").
- [x] Preserves fixed points (indices 5 and 16 under canonical rules).
- [x] Native iterability over all subgroup pairs supported.
- [x] Both string and numerical vector inputs supported.
- [x] Diagnostic formatters (`toString()`, `toJSON()`) produce accurate output.
- [x] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [x] `bun test geometry/src/ciphers/paradigm-1/paired-subgroup-involution/paired-subgroup-involution.test.ts` exits with code `0`.
- [x] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [x] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-33 Paired Subgroup Involution Quad (Achbi)
- **Directory:** `tb-01-paired-subgroup-involution/`
- **Target Workspace:** `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/paired-subgroup-involution.types.ts`
  - `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/paired-subgroup-involution.test.ts`
  - `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/paired-subgroup-involution.ts`
  - `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/index.ts`
