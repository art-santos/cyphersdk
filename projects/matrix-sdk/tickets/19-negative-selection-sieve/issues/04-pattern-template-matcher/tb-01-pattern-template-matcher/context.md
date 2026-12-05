# Pre-Compiled Zero-Discovery Context: TB-109 Working Pattern Template Matcher Quad

- **Target Workspace:** `geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `PatternTemplateMatcher` operates at **Step 43 (Negative Selection Sieve & Working Pattern Template Synthesis)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE PatternTemplateMatcher SITS                   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│                                                                                        │
│ Steps 6–35: Morphology, Optics, Profiling, Rotor & Hermetic Transformations             │
│                                                                                        │
│ Steps 36–40: Historical Ciphers (Magic Squares & Algebraic Operators)                   │
│                                                                                        │
│ Steps 41–45: Filtration & Discovery                                                    │
│   ├── Step 41: [Combinatorics] ──► Unique permutations, vowel interleaving, 231 gates   │
│   ├── Step 42: [Linguistic Filtration] ──► Hebrew Soundex & local dictionary filters  │
│   ├── Step 43: [Negative Sieve]                                                        │
│   │   ├── [Elimination Sieve] ──► Stateful candidate lemma card and trash manager      │
│   │   ├── [Keystone Junctions] ──► Identifies high-degree intersection hubs D(r,c)>=3  │
│   │   ├── [Circuit Inversion] ──► 180° central inversion ray pairs                     │
│   │   └── [Pattern Template] ──► WorkingPatternTemplate export & congruence mask       │
│   └── Steps 44–45: [Positive Pattern Engine] ──► Algebraic & geometric invariants      │
│                                                                                        │
│ Steps 46–50: Branching Hypothesis Tree, Recipes, Visualizers, Unified Client           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers & Downstream Consumers
- **Upstream Producers:** Surviving lemma paths from `EliminationSieve`, keystone hubs, and inversion pairs.
- **Downstream Consumers:**
  - Deciphering Recipe engine (Ticket 22): Working pattern templates are stored as reusable JSON recipes.
  - Fractal Visualizers (Ticket 23): Renders pattern template lines and power points.
  - Unified `CipherSDK` (`cyphersdk.matchTemplate(matrix, template)`).

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  exportPatternTemplate,
  matchPatternTemplate,
  type WorkingPatternTemplate,
  type TemplateMatchResult
} from "@geometry/matrix-sdk";

// 1. Export Surviving Geometric Circuit to WorkingPatternTemplate
const template = exportPatternTemplate({
  id: "template-genesis-33",
  dimensions: [4, 4],
  survivingCards: survivingCards,
  keystoneJunctions: junctions
});

// 2. Serialize / Export to JSON Recipe
const jsonSpec = JSON.stringify(template);

// 3. Test Congruence against a New Matrix Candidate
const candidateMatrix = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, 16]
];

const result: TemplateMatchResult = matchPatternTemplate(candidateMatrix, template);
console.log("Congruence Score:", result.congruenceScore); // e.g. 0.85
console.log("Satisfied Paths:", result.satisfiedPathCount);
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- Geometric circuit topology export algorithm.
- Congruence score calculation ($S = \frac{|\text{satisfied paths}|}{|\text{total paths}|}$).
- Algorithmic complexity ($O(P \cdot L)$ where $P$ is path count and $L$ is path length).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`pattern-template-matcher.types.ts`)

```typescript
import type { Coordinate } from "../../../core/grid/grid.types.ts";
import type { LemmaCard } from "../elimination-sieve/elimination-sieve.types.ts";
import type { KeystoneJunction } from "../keystone-junction-detector/keystone-junction-detector.types.ts";

/**
 * Reusable geometric circuit pattern template specification.
 */
export interface WorkingPatternTemplate {
  readonly id: string;
  readonly dimensions: readonly [rows: number, cols: number];
  readonly paths: readonly {
    readonly id: string;
    readonly coordinates: readonly Coordinate[];
    readonly expectedGematria?: number;
  }[];
  readonly keystones: readonly Coordinate[];
  readonly totalPathCount: number;
}

/**
 * Result of testing a candidate matrix against a pattern template.
 */
export interface TemplateMatchResult {
  readonly templateId: string;
  readonly isCongruent: boolean;
  readonly congruenceScore: number;
  readonly satisfiedPathCount: number;
  readonly missingPathCount: number;
  readonly extractedSums: readonly number[];
}

/**
 * Payload for exporting a working pattern template.
 */
export interface ExportTemplatePayload {
  readonly id: string;
  readonly dimensions: readonly [rows: number, cols: number];
  readonly survivingCards: readonly LemmaCard[];
  readonly keystoneJunctions?: readonly KeystoneJunction[];
}

/**
 * Public function contract for template export.
 */
export type ExportPatternTemplateFn = (
  payload: ExportTemplatePayload
) => WorkingPatternTemplate;

/**
 * Public function contract for template matching.
 */
export type MatchPatternTemplateFn = (
  matrix: readonly (readonly number[])[],
  template: WorkingPatternTemplate
) => TemplateMatchResult;
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **JSON-Serializable Spec:** `WorkingPatternTemplate` must be strictly JSON-serializable without non-serializable fields.
2. **Dimension Verification:** Candidate matrices must strictly match `template.dimensions`.
3. **Deep Immutability:** All template structures and match results are deep-frozen via `Object.freeze()`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/`
  - Types: `geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/pattern-template-matcher.types.ts`
  - Tests: `geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/pattern-template-matcher.test.ts`
  - Implementation: `geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/pattern-template-matcher.ts`
  - Barrel Export: `geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/index.ts`
- **Dependencies:**
  - `geometry/src/core/grid/grid.types.ts`
  - `geometry/src/pattern-engine/negative-sieve/elimination-sieve/index.ts`
  - `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/index.ts`
