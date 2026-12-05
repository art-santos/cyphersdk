# Workflow Spec: Parallel SDK Context & DevEx Plan Regeneration

## 1. Executive Summary & Core Mandate

This workflow governs the mass, parallel upgrade of all **24 Bounded Tickets, 130+ Issues, and 137 Tri-Artifact Suites (`plan.md`, `context.md`, `ci.md`)** under `projects/matrix-sdk/tickets/`. 

### The Core Defect Being Resolved:
Previous iterations of plans generated sparse, generic, or boilerplate task lists that lacked:
1. **SDK Architectural Context:** Agents did not know where the component operates within the `@geometry/matrix-sdk` client and the **50-step deciphering lifecycle**.
2. **Developer Experience (DevEx) & API Ergonomics:** Plans lacked canonical code examples, constructor overloads, static factories, iterable semantics, fluent chaining, and string/JSON formatters.
3. **The Documentation Law:** Methods lacked mandatory TSDoc annotations requiring mathematical algorithms, complexity metrics, and runnable `@example` blocks.
4. **Rigorous BDD Scenarios:** Test tasks were single sentences rather than explicit Given-When-Then behavioral specifications.
5. **Curry-Howard Theorem Formalization:** Skeletons lacked explicit compile-time gates (`bun x tsc --noEmit` exits 0), frozen signatures, and embedded `// IMPLEMENTER INSTRUCTIONS:`.

---

## 2. The 6 Non-Negotiable Standards for Every Plan & Context

Every single `context.md`, `plan.md`, `ci.md`, and `issue.md` regenerated across all 24 tickets MUST fulfill these 6 standards:

### Standard 1: Deep SDK Architectural Context & 50-Step Lifecycle Position
Every `context.md` MUST explicitly state:
- What `@geometry/matrix-sdk` is: In-memory embedded client SDK (`CipherSDK`) with isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).
- The component's exact position in the **50-step deciphering lifecycle**:
  - *Steps 1–5 (Ingestion & Normalization):* `Phrase`, `WordGroup`, `CipherWord`.
  - *Steps 6–10 (Linguistic Morphology):* *Ktiv Male/Kaser*, Qeri/Ketiv.
  - *Steps 11–18 (Matrix Optics & Topology):* Rashei/Sofei/Toch Tevot, Toroidal wrap $(r \pmod n, c \pmod n)$, Dihedral $D_4$.
  - *Steps 19–25 (Cryptanalytic Profiling):* Frequency $\chi^2$, IoC, Kasiski, Autocorrelation, KL Divergence.
  - *Steps 26–30 (Key Recovery):* Turing Crib Dragging, implied key regularity.
  - *Steps 31–40 (Historical Ciphers):* Monoalphabetic, Polygraphic, Polyalphabetic, Rotors, Fractionation, Transposition, Hermetic Grids, Magic Squares.
  - *Steps 41–45 (Filtration & Discovery):* Hebrew Soundex, Negative Sieve, Positive Pattern Invariants.
  - *Steps 46–50 (Persistence & Export):* Branching tree (`fork/checkout`), JSON recipes, SVG mandalas, Chladni plates, Unified `CipherSDK`.
- Upstream producers and downstream consumers.

### Standard 2: Developer Experience (DevEx) & API Ergonomics
Every `context.md` MUST provide:
- A runnable **Canonical Usage Example** showcasing the developer experience.
- Flexible construction overloads (e.g. from numbers, vectors, strings, matrices, or factory methods).
- Fluent, immutable chaining methods returning fresh instances.
- Native array/iterable ergonomics (e.g. `for...of`, `[...instance]`, `.at(index)`).
- Inspection and diagnostic string formatters (`.toString()`, `.toJSON()`, `.toDebugTable()`).

### Standard 3: The Documentation Law (Mandatory TSDoc Annotations)
In accordance with the SDK Law:
> *"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."*
Plans must instruct subagents to write rich TSDoc on every method and interface, including:
- Mathematical formula and ring constraints (e.g. $\mathbb{Z}/22\mathbb{Z}$).
- Time and space complexity ($O(N)$, $O(rows \times cols)$).
- Parameter documentation and return guarantees.
- Runnable `@example` block.

### Standard 4: BDD Outside-In Behavioral Scenarios (Phase 1 RED)
Every `plan.md` Task 1 MUST define:
- Explicit Given-When-Then test scenarios.
- Black-box contract verification.
- Immutability and defensive copying assertions.
- Boundary conditions (negative modulo, dimension mismatches, empty inputs, singular matrices).
- Predictable RED failure verification (`bun test` exits with code 1).

### Standard 5: Curry-Howard Isomorphism & Compiling Skeletons (Phase 2 Skeletons)
Every `plan.md` Task 2 MUST define:
- Exact type contracts in `<fn>.types.ts` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
- Compiling class/function skeleton in `<fn>.ts` with `Effect.die("Curry-Howard stub")` or typed error throws.
- Embedded `// IMPLEMENTER INSTRUCTIONS:` detailing the required proof.
- Mandatory compile-time proof gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (**FROZEN SIGNATURES**).

### Standard 6: Pure Functional Logic & Deterministic Gates (Phase 3 GREEN & CI)
Every `plan.md` Task 3 & 4 MUST define:
- Pure functional implementation driving all BDD tests to 100% green without modifying frozen signatures.
- Standard `ci.md` gates:
  - Gate 1: TypeScript compilation (`bun x tsc -p ./geometry/tsconfig.json --noEmit`).
  - Gate 2: Test runner (`bun test <test-file>`).
  - Gate 3: Static quality audit (zero `: any`, zero `@ts-ignore`).
  - Section `## 2. CI Completion Definition of Done` with the combined command for automated runner execution.

---

## 3. Parallel Batch Partitioning Architecture (5 Parallel Workers)

The 24 Tickets and 137 Tracer Bullets are partitioned across 5 concurrent subagent workers:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ MASTER ORCHESTRATOR: sdk-plan-parallel-update-orchestrator                              │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ Spawns 5 Parallel Subagents via `task`
      ┌─────────────────┬───────────────────┼───────────────────┬──────────────────┐
      ▼                 ▼                   ▼                   ▼                  ▼
┌───────────┐     ┌───────────┐       ┌───────────┐       ┌───────────┐      ┌───────────┐
│ BATCH 1   │     │ BATCH 2   │       │ BATCH 3   │       │ BATCH 4   │      │ BATCH 5   │
│ Worker 1  │     │ Worker 2  │       │ Worker 3  │       │ Worker 4  │      │ Worker 5  │
│ Tickets   │     │ Tickets   │       │ Tickets   │       │ Tickets   │      │ Tickets   │
│ 01–05     │     │ 06–10     │       │ 11–15     │       │ 16–20     │      │ 21–24     │
│ (20 TBs)  │     │ (23 TBs)  │       │ (46 TBs)  │       │ (27 TBs)  │      │ (21 TBs)  │
└───────────┘     └───────────┘       └───────────┘       └───────────┘      └───────────┘
```

### Batch Scope Details:

1. **Batch 1 (Tickets 01–05 | TB-01 to TB-20): Foundations, Optics & Topology**
   - Ticket 01: Cleanup Frontend Artifacts
   - Ticket 02: Global Axioms & Domain Errors (`Schema.TaggedError`)
   - Ticket 03: Core Vectors (`CipherWord`, `WordGroup`, `Phrase`, `newPhrase`)
   - Ticket 04: Hebrew Morphology (*Ktiv Male/Kaser*, Qeri/Ketiv)
   - Ticket 05: Matrix Optics (Rashei/Sofei/Toch Tevot, Toroidal wrap, $D_4$ Dihedral group)

2. **Batch 2 (Tickets 06–10 | TB-21 to TB-43): Profiling, Cribs & Block Ciphers**
   - Ticket 06: Cryptanalytic Profiling (Frequency $\chi^2$, IoC, Kasiski, Autocorrelation, KL Divergence)
   - Ticket 07: Turing Crib Dragging & Key Recovery
   - Ticket 08: Paradigm 1 (Monoalphabetic & Involutions: Caesar, Atbash, Albam, Achbi, Atbah, Kama Sutra, Affine)
   - Ticket 09: Paradigm 2 (Homophonic & Nomenclators: Ibn Durayhim, Diplomatic, Great Cipher)
   - Ticket 10: Paradigm 3 (Polygraphic & Matrix: Playfair, Two-Square, Four-Square, Hill Cipher)

3. **Batch 3 (Tickets 11–15 | TB-44 to TB-89): Polyalphabetic, Rotors, Fractionating & Hermetic Grids**
   - Ticket 11: Paradigm 4 (Polyalphabetic: Trithemius, Vigenère, Beaufort, Porta, Autokey, Gronsfeld, Alberti, OTP)
   - Ticket 12: Paradigm 5 (Mechanical Rotors: Jefferson, Wheatstone, M-209, Enigma, SIGABA, Lorenz, Purple, Chaocipher)
   - Ticket 13: Paradigm 6 (Fractionating: Polybius, Bifid, Trifid, ADFGVX, Nihilist, Tap Code, Pollux, Morbit, Straddling, VIC)
   - Ticket 14: Paradigm 7 (Transposition: Scytale, Columnar, Double Columnar, Myszkowski, Übchi, Route, Rail Fence, Cardan Grille)
   - Ticket 15: Paradigm 8 (Hermetic Grids: Beale, Running Key, Bacon, Pigpen, Enochian, Shem HaMephorash, Miluy, Ne'elam, Haka'ah, Dilug, Aiq Beker)

4. **Batch 4 (Tickets 16–20 | TB-90 to TB-116): Magic Squares, Streams, Soundex & Pattern Engine**
   - Ticket 16: Magic Squares & Positive-Integer CSP Solver (`Grid`, Siamese, Dürer, Strachey, Seal Builder)
   - Ticket 17: Combinatorics & Lazy Streams (Gilgul permutations, Vowel interleaving, 231 Gates, Effect Stream $O(1)$)
   - Ticket 18: Hebrew Phonetic Soundex & Local AI Filtration (Dictionary Tag, AI Evaluator, `WordGroup.filterValid()`)
   - Ticket 19: Negative Selection Sieve (Candidate Elimination, Keystone Hubs, Inversion Matcher, Template Exporter)
   - Ticket 20: Positive Pattern Engine (Grand Totals, Traces, Pole Rotation, Number Theory, Symmetries, Eulerian Circuits, Fingerprints)

5. **Batch 5 (Tickets 21–24 | TB-117 to TB-137): Branching Tree, Recipes, Visualizers & Unified Client**
   - Ticket 21: Branching Hypothesis Tree & LibSQL Persistence (`fork/checkout`, Frobenius Norm, Prisma Event Store)
   - Ticket 22: Executable Deciphering Recipes (JSON Schema, Pipeline Executor, Export/Import)
   - Ticket 23: Rule-of-Thirds Fractal Visualizers (Power Points, Chladni Sand Plate, Two.js Mandala, Window Launcher)
   - Ticket 24: Unified SDK Client (`CipherSDK`, `cyphersdk`, Differential Cryptanalysis, Packaging, Public Seam Verification)

---

## 4. Execution Command

To execute this workflow and spawn the 5 parallel batch workers:

```bash
opencode run --auto --agent sdk-plan-parallel-update-orchestrator \
  "Execute SDK_PLAN_PARALLEL_UPDATE_WORKFLOW.md: Spawn 5 parallel sdk-plan-batch-updater subagents across Batches 1 to 5 to comprehensively upgrade all tickets, issues, and tri-artifact plans (context.md, plan.md, ci.md) with deep SDK context, 50-step deciphering lifecycle positioning, DevEx canonical usage examples, the Documentation Law, BDD scenarios, and Curry-Howard compiling skeletons."
```
