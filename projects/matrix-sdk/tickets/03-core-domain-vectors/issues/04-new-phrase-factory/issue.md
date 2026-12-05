# Issue 04: [Core Domain Vectors] Red-Green Cycle: `cyphersdk.newPhrase` Factory Quad

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 3.4
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-10

---

## 1. Problem & Context (Why This Matters)
Raw textual passages from biblical epigraphy, manuscripts, and historical ciphertexts are laden with orthographic noise: Hebrew vowel points (niqqud), cantillation accents (`[\u0591-\u05C7]`), irregular whitespace, and distinct terminal sofit letter variants.

Without a standardized, configurable parsing entry point, every cipher component must repeatedly sanitize strings, leading to redundant lexers and inconsistent numerical mappings. The `@geometry/matrix-sdk` requires an authoritative factory `newPhrase` serving as Step 1 of the **50-step deciphering lifecycle**.

---

## 2. Outcome & User Value (Survives-Without-You)
A pure Function-as-a-Component quad (`new-phrase-factory.types.ts`, `new-phrase-factory.test.ts`, `new-phrase-factory.ts`, `index.ts`) is created under `geometry/src/core/new-phrase-factory/`.

It delivers `newPhrase(text, options)`, the canonical entry point with:
1. **Automated Niqqud Stripping:** Removes vowels and accents `[\u0591-\u05C7]` by default.
2. **Sofit Normalization:** Optionally unifies terminal forms (`ך -> כ`, `ם -> מ`, etc.).
3. **Multi-Alphabet Support:** Maps Hebrew (1..22), Latin (1..26), and Greek (1..24) characters to numerical ordinals.
4. **Ring Arithmetic Integrity:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
5. **The Documentation Law:** Exhaustive TSDoc annotations with parsing algorithms and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `new-phrase-factory.test.ts` covering 7 scenarios: standard Hebrew tokenization, niqqud stripping, sofit normalization, multi-alphabet modes (Latin, Greek), whitespace handling, safe modulo ring arithmetic, and immutability.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `AlphabetMode`, `NewPhraseOptions`, and `NewPhraseFn` in `new-phrase-factory.types.ts` with strict `readonly`. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling function skeleton in `new-phrase-factory.ts` with comprehensive TSDoc and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements pure parsing logic returning a freshly constructed `Phrase` instance.
   - Drives all Phase 1 BDD tests to 100% GREEN without modifying frozen signatures.
   - Authors barrel export in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `newPhrase("בראשית ברא")` returns a `Phrase` with 2 words and correct ordinals.
- [ ] Niqqud characters `[\u0591-\u05C7]` are stripped by default.
- [ ] `normalizeSofit: true` correctly maps final letters to base characters.
- [ ] `mode: "latin"` and `mode: "greek"` produce correct numerical ordinals.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/core/new-phrase-factory/new-phrase-factory.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-new-phrase-factory`
*Path: `issues/04-new-phrase-factory/tb-01-new-phrase-factory/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with factory contracts.
  - `ci.md`: Deterministic automated step gates.
