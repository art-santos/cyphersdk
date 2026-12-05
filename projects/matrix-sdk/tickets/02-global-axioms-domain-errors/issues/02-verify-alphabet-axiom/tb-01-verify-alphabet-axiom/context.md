# Pre-Compiled Zero-Discovery Context: TB-05 `verifyAlphabetAxiom` Component Quad

- **Target Workspace:** `geometry/src/domain/axioms/verify-alphabet-axiom/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) engineered for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `verifyAlphabetAxiom` operates as the **Alphabet Bijection & Ring Order Validator (Core Foundation)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE verifyAlphabetAxiom SITS                      │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ [FOUNDATIONAL INVARIANTS] ──► verifyAlphabetAxiom validates alphabet mapping tables     │
│                                                                                        │
│ 1. Steps 1–5: Ingestion & Normalization                                                │
│    `Phrase.translateTo('greek')`, `Phrase.convertToHebrew()`, `newPhrase` lexing       │
│                                                                                        │
│ 2. Steps 6–10: Linguistic Morphology                                                   │
│    Hebrew matres lectionis (ו/י) expansion in Ring $\mathbb{Z}/22\mathbb{Z}$           │
│                                                                                        │
│ 3. Steps 31–40: Historical Ciphers                                                     │
│    Caesar, Atbash, Albam, Vigenère, Polybius tables, Rotors across $\mathbb{Z}/m\mathbb{Z}$│
│                                                                                        │
│ 4. Downstream Consumers:                                                               │
│    ├── Multi-Alphabet Translation (Hebrew, Greek Isopsephy, Latin)                     │
│    ├── Classical Monoalphabetic Involutions (Atbash, Albam, Achbi, Atbah)              │
│    └── Fractionation Grids (Polybius 5x5, ADFGVX 6x6, Hermetic Grids)                  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

For any cryptographic alphabet of modulus $m \ge 2$, the mapping $f: \mathcal{D} \to \Sigma$ must be an injective lookup table mapping integral indices to canonical orthographic character tokens without undefined gaps, non-bijective collisions, or invalid ring orders.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` require type-safe alphabet tables with bidirectional lookups (`numToChar`, `charToNum`) and Effect error reporting.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { Effect } from "effect";
import { verifyAlphabetAxiom, type AlphabetTable } from "@geometry/matrix-sdk";

// 1. Defining Standard Hebrew 22-Letter Alphabet Ring Z/22Z
const hebrewTable: AlphabetTable = {
  name: "Hebrew22",
  modulus: 22,
  numToChar: new Map([
    [0, "א"], [1, "ב"], [2, "ג"], [3, "ד"], [4, "ה"],
    [5, "ו"], [6, "ז"], [7, "ח"], [8, "ט"], [9, "י"],
    [10, "כ"], [11, "ל"], [12, "מ"], [13, "נ"], [14, "ס"],
    [15, "ע"], [16, "פ"], [17, "צ"], [18, "ק"], [19, "ר"],
    [20, "ש"], [21, "ת"]
  ]),
  charToNum: new Map([
    ["א", 0], ["ב", 1], ["ג", 2], ["ד", 3], ["ה", 4],
    ["ו", 5], ["ז", 6], ["ח", 7], ["ט", 8], ["י", 9],
    ["כ", 10], ["ל", 11], ["מ", 12], ["נ", 13], ["ס", 14],
    ["ע", 15], ["פ", 16], ["צ", 17], ["ק", 18], ["ר", 19],
    ["ש", 20], ["ת", 21]
  ]),
  zeroIndexed: true
};

// 2. Pure Verification Pipeline via Effect
const program = verifyAlphabetAxiom(hebrewTable, { requireBijection: true });
const verified = Effect.runSync(program);

// 3. Safe Hebrew Modulo Ring Z/22Z Operation
// Safe modulo formula: ((n % 22) + 22) % 22
const charIndex = -1;
const safeResidue = ((charIndex % 22) + 22) % 22; // 21 (Tav)
const tav = verified.numToChar.get(safeResidue); // "ת"
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every exported interface and function in `verify-alphabet-axiom/` must feature comprehensive TSDoc comments containing:
- Mathematical definition: Bijection $f: \mathcal{D} \to \Sigma$ where $\mathcal{D} = \{0, \dots, m-1\}$ or $\{1, \dots, m\}$, $m \ge 2$, $|\Sigma| = m$.
- Algorithmic complexity ($O(m)$ time, $O(1)$ auxiliary space).
- Explicit parameter descriptions and return guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`verify-alphabet-axiom.types.ts`)

```typescript
import type { Effect } from "effect";
import type { InvalidModulusError, UnmappedNumberError } from "../../errors/index.ts";

/**
 * Bidirectional alphabet table specification.
 */
export interface AlphabetTable {
  /** Canonical name of the alphabet (e.g. "Hebrew22", "Greek24"). */
  readonly name: string;
  /** Modulus order m >= 2. */
  readonly modulus: number;
  /** Forward mapping from integer index to character token. */
  readonly numToChar: ReadonlyMap<number, string>;
  /** Reverse mapping from character token to integer index. */
  readonly charToNum: ReadonlyMap<string, number>;
  /** Whether indices are 0-based [0, m-1] or 1-based [1, m]. Default false (1-based). */
  readonly zeroIndexed?: boolean;
}

/**
 * Options configuring alphabet table validation.
 */
export interface AlphabetVerificationOptions {
  /** If true, enforce 0-based indices [0, m-1]; if false, enforce 1-based [1, m]. */
  readonly zeroIndexed?: boolean;
  /** If true, enforce exact bijection (|numToChar| === |charToNum| === modulus). */
  readonly requireBijection?: boolean;
}

/**
 * Pure functional contract for alphabet axiom verification.
 */
export type VerifyAlphabetAxiomFn = (
  table: AlphabetTable,
  options?: AlphabetVerificationOptions
) => Effect.Effect<AlphabetTable, InvalidModulusError | UnmappedNumberError>;
```

---

## 5. Pre-Extracted Neighboring Contracts (`domain-errors`)

```typescript
import { Schema } from "effect";

export class InvalidModulusError extends Schema.TaggedError<InvalidModulusError>()(
  "InvalidModulusError",
  {
    message: Schema.String,
    modulus: Schema.Number,
  }
) {}

export class UnmappedNumberError extends Schema.TaggedError<UnmappedNumberError>()(
  "UnmappedNumberError",
  {
    message: Schema.String,
    value: Schema.Number,
    alphabetName: Schema.optional(Schema.String),
  }
) {}
```

---

## 6. Architectural Guardrails & Invariants

1. **Pure Functional Effect:** Returns `Effect.Effect<AlphabetTable, InvalidModulusError | UnmappedNumberError>`.
2. **Strict Invariant Defense:** Modulus must satisfy $m \ge 2$. Any $m < 2$ immediately yields `InvalidModulusError`.
3. **Safe Ring Arithmetic:** Modulo lookups within Hebrew alphabets must respect Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, or `<any>`.
5. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/domain/axioms/verify-alphabet-axiom/`
  - Types: `geometry/src/domain/axioms/verify-alphabet-axiom/verify-alphabet-axiom.types.ts`
  - Tests: `geometry/src/domain/axioms/verify-alphabet-axiom/verify-alphabet-axiom.test.ts`
  - Pure Implementation: `geometry/src/domain/axioms/verify-alphabet-axiom/verify-alphabet-axiom.ts`
  - Barrel Export: `geometry/src/domain/axioms/verify-alphabet-axiom/index.ts`
- Neighboring Error Reference:
  - `geometry/src/domain/errors/index.ts`
