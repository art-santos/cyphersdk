# Pre-Compiled Zero-Discovery Context: TB-14 Qeri-Ketiv Branching Evaluator Quad

- **Target Workspace:** `geometry/src/linguistics/qeri-ketiv-branching/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) engineered for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `evaluateQeriKetiv` serves as the **Scribal Textual Variance Branching Gate (Step 9: Linguistic Morphology)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE Qeri-Ketiv Branching SITS                     │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Upstream Producers:                                                                 │
│    `Phrase.toWords()` / `WordGroup` representing words of a textual verse              │
│                                                                                        │
│ 2. Step 9: Scribal Variance Evaluation:                                                │
│    `evaluateQeriKetiv(words)` branches textual hypotheses on Masoretic written (Ketiv) │
│    vs. liturgical vocalized (Qeri) readings                                            │
│                                                                                        │
│ 3. Downstream Consumers:                                                               │
│    ├── Steps 21–24: Branching Hypothesis Tree (`fork/checkout` on cipher branches)     │
│    ├── Turing Crib Dragging Engine (trying cribs across both Ketiv & Qeri forms)       │
│    └── Cryptanalytic Profiling (evaluating Chi-Square distributions per branch)        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

In the Masoretic Hebrew text, hundreds of words are preserved with dual readings: the *Ketiv* (what is written on the parchment) and the *Qeri* (what is pronounced liturgically). When deciphering historical ciphers embedded in biblical texts, an enciphered passage may correspond to either the Ketiv or the Qeri form. `evaluateQeriKetiv` branches the phrase into distinct candidate hypotheses.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` use this component to generate hypothesis branches with immutable substitutions and branch IDs.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { evaluateQeriKetiv, type BranchingHypothesis } from "@geometry/matrix-sdk";

// 1. Evaluating a Phrase with Scribal Variants
const words = ["וירא", "את", "הנער", "ההוא"];
const hypotheses: readonly BranchingHypothesis[] = evaluateQeriKetiv(words);

console.log(hypotheses.length); // 2 hypotheses (Ketiv branch and Qeri branch)
console.log(hypotheses[0].branchId); // "branch-ketiv"
console.log(hypotheses[1].branchId); // "branch-qeri-w2"
console.log(hypotheses[1].words); // ["וירא", "את", "הנערה", "ההוא"]

// 2. Custom Scribal Dictionary Overrides
const customBranches = evaluateQeriKetiv(["סוד"], {
  customDictionary: new Map([["סוד", "רז"]])
});

// 3. Safe Hebrew Modulo Ring Z/22Z Character Residues
// Safe modulo formula: ((n % 22) + 22) % 22
const charOrdinal = 14; // Samekh
const residue = ((charOrdinal % 22) + 22) % 22; // 14
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every function and interface in `qeri-ketiv-branching/` must feature comprehensive TSDoc comments containing:
- Masoretic textual variance algorithms: Permutation of substitution tuples $\prod_{i} (1 + k_i)$ where $k_i \in \{0, 1\}$.
- Asymptotic time and space complexities ($O(2^K)$ where $K$ is the count of Qeri-Ketiv candidate words in the phrase).
- Explicit parameter descriptions and immutable return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`qeri-ketiv-branching.types.ts`)

```typescript
/**
 * Individual substitution record for a Qeri-Ketiv branch.
 */
export interface QeriKetivSubstitution {
  /** 0-based word index in the phrase. */
  readonly wordIndex: number;
  /** The written parchment form (Ketiv). */
  readonly ketiv: string;
  /** The liturgical spoken reading (Qeri). */
  readonly qeri: string;
  /** Which reading was applied in this branch hypothesis. */
  readonly applied: "ketiv" | "qeri";
}

/**
 * A branched candidate phrase hypothesis resulting from scribal variance.
 */
export interface BranchingHypothesis {
  /** Unique deterministic identifier for this branch. */
  readonly branchId: string;
  /** Array of words constituting this phrase variation. */
  readonly words: readonly string[];
  /** Substitutions applied to form this branch. */
  readonly substitutions: readonly QeriKetivSubstitution[];
}

/**
 * Configuration options for Qeri-Ketiv branching evaluation.
 */
export interface QeriKetivOptions {
  /** Optional custom scribal dictionary mapping Ketiv -> Qeri. */
  readonly customDictionary?: ReadonlyMap<string, string>;
  /** Maximum number of hypothesis branches to generate (default: 32). */
  readonly maxBranches?: number;
}

/**
 * Pure functional contract for evaluating Qeri-Ketiv textual branches across a phrase.
 */
export type EvaluateQeriKetivFn = (
  words: readonly string[],
  options?: QeriKetivOptions
) => readonly BranchingHypothesis[];
```

---

## 5. Architectural Guardrails & Invariants

1. **Deterministic Branch IDs:** Every branch has a stable identifier (e.g. `base-ketiv`, `branch-qeri-0`).
2. **Safe Ring Arithmetic:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
3. **Deep Immutability:** Returned hypotheses and substitution arrays are frozen with `Object.freeze()`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, or `<any>`.
5. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/linguistics/qeri-ketiv-branching/`
  - Types: `geometry/src/linguistics/qeri-ketiv-branching/qeri-ketiv-branching.types.ts`
  - Tests: `geometry/src/linguistics/qeri-ketiv-branching/qeri-ketiv-branching.test.ts`
  - Pure Implementation: `geometry/src/linguistics/qeri-ketiv-branching/qeri-ketiv-branching.ts`
  - Barrel Export: `geometry/src/linguistics/qeri-ketiv-branching/index.ts`
