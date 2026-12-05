# Pre-Compiled Zero-Discovery Context: TB-09 `Phrase` Multi-Alphabet Translation Quad

- **Target Workspace:** `geometry/src/core/phrase/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) engineered for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `Phrase` is the **Primary Multi-Alphabet Text & Matrix Entity (Steps 1–5: Ingestion & Normalization)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE Phrase SITS                                   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Text Ingestion & Parsing:                                                           │
│    `cyphersdk.newPhrase(...)` parses raw text and instantiates `Phrase`                │
│                                                                                        │
│ 2. Dual-Layer Representation:                                                          │
│    `Phrase` unifies 2D text matrices with 2D numerical vectors via `WordGroup`         │
│                                                                                        │
│ 3. Multi-Alphabet & Directional Translation:                                           │
│    ├── `translateTo('greek')`: Direct Cartesian order to Greek isopsephy uncials      │
│    └── `convertToHebrew()`: Semitic order reversal ([1, 2] -> [2, 1]) to Hebrew       │
│                                                                                        │
│ 4. Downstream Consumers of Phrase:                                                     │
│    ├── Matrix Optics: isolateFirstLetter (Rashei), isolateLastLetter (Sofei)           │
│    ├── Morphological Engine: Ktiv Male / Kaser expansion and Qeri-Ketiv branching     │
│    └── Deciphering Pipelines: Monoalphabetic and Polyalphabetic substitutions          │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

`Phrase` bridges discrete character representations across different linguistic writing traditions. In particular, it handles the fundamental directional distinction between **Cartesian left-to-right (Greek/Latin)** and **Semitic right-to-left (Hebrew)**:
- Greek isopsephy translation preserves Cartesian column order $(w_0, \dots, w_{k-1})$.
- Hebrew conversion inverts character sequence within each row $(w_0, w_1) \mapsto (w_1, w_0)$ to reflect right-to-left reading orthography.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect flexible construction, chainable transformations, native iterable ergonomics, and seamless alphabet translations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { Phrase, WordGroup } from "@geometry/matrix-sdk";

// 1. Flexible Construction Overloads
const phrase1 = new Phrase("בראשית ברא", [[2, 20, 1, 21, 10, 22], [2, 20, 1]]);
const phrase2 = Phrase.fromText("בראשית ברא");
const phrase3 = Phrase.fromWordGroup(new WordGroup([[2, 20, 1, 21, 10, 22], [2, 20, 1]]));

// 2. Multi-Alphabet Translation Ergonomics
const greekText = phrase1.translateTo("greek"); // Direct Cartesian Greek uncials
const hebrewText = phrase1.convertToHebrew();   // Semitic reversed Hebrew characters

// 3. Modulo Ring Z/22Z Safe Operations
// Safe Hebrew modulo formula: ((n % 22) + 22) % 22
const shiftedPhrase = phrase1.mapMatrix(val => ((val + 1) % 22 + 22) % 22);

// 4. WordGroup & Matrix Conversions
const wordGroup = phrase1.toWordGroup(); // WordGroup instance
const matrix = phrase1.toMatrix();       // readonly (readonly number[])[]

// 5. Native Iterable Ergonomics
for (const word of phrase1) {
  console.log("Word vector:", word.values); // Yields CipherWord instances
}

// 6. Inspection & Serialization
console.log(phrase1.toString()); // "Phrase(2 words: 'בראשית ברא')"
console.log(phrase1.toJSON());   // { text: "...", matrix: [...] }
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every method and property in `phrase/` must feature exhaustive TSDoc comments containing:
- Mathematical directional transformation formulas:
  - Cartesian direct: $(w_0, \dots, w_{k-1}) \mapsto (\sigma(w_0), \dots, \sigma(w_{k-1}))$.
  - Semitic reversal: $(w_0, \dots, w_{k-1}) \mapsto (\sigma(w_{k-1}), \dots, \sigma(w_0))$.
  - Ring $\mathbb{Z}/22\mathbb{Z}$ arithmetic: $((n \pmod{22}) + 22) \pmod{22}$.
- Asymptotic time and space complexities ($O(rows \times cols)$).
- Parameter descriptions and immutable return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`phrase.types.ts`)

```typescript
import type { CipherWord } from "../cipher-word/index.ts";
import type { WordGroup } from "../word-group/index.ts";

/**
 * Supported alphabet translation targets.
 */
export type AlphabetTarget = "greek" | "hebrew" | "latin";

/**
 * Public interface defining the complete contract of the Phrase domain entity.
 */
export interface PhraseInterface extends Iterable<CipherWord> {
  /** The normalized textual representation of the phrase. */
  readonly text: string;
  /** Internal raw 2D numerical matrix (deep frozen). */
  readonly matrix: readonly (readonly number[])[];
  /** Total number of words in the phrase. */
  readonly wordCount: number;
  /** Total character count across all words. */
  readonly letterCount: number;
  /** True if the phrase contains zero words. */
  readonly isEmpty: boolean;

  /**
   * Translates the numerical matrix to the target alphabet string.
   * Greek applies direct Cartesian ordering; Hebrew applies Semitic reversal.
   */
  translateTo(target: AlphabetTarget): string;

  /**
   * Inverts row order ([1, 2] -> [2, 1]) and maps ordinals to Hebrew characters.
   */
  convertToHebrew(): string;

  /**
   * Converts the internal matrix into a high-ergonomics WordGroup collection.
   */
  toWordGroup(): WordGroup;

  /**
   * Returns a deeply frozen copy of the 2D numerical matrix.
   */
  toMatrix(): readonly (readonly number[])[];

  /**
   * Applies a pure mapping function over all matrix cell values.
   * Resulting residues satisfy Ring Z/22Z: ((n % 22) + 22) % 22.
   */
  mapMatrix(fn: (val: number, row: number, col: number) => number): PhraseInterface;

  /**
   * Diagnostic string representation.
   */
  toString(): string;

  /**
   * JSON serialization format.
   */
  toJSON(): {
    readonly text: string;
    readonly matrix: readonly (readonly number[])[];
  };
}
```

---

## 5. Architectural Guardrails & Invariants

1. **Directional Invariant:** Hebrew translation inverts Cartesian left-to-right character arrays within each word (`[1, 2]` becomes `[2, 1]`). Greek translation preserves left-to-right order.
2. **Deep Immutability:** Internal matrices are frozen with `Object.freeze()`.
3. **Safe Ring Arithmetic:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, or `<any>`.
5. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/core/phrase/`
  - Types: `geometry/src/core/phrase/phrase.types.ts`
  - Tests: `geometry/src/core/phrase/phrase.test.ts`
  - Pure Implementation: `geometry/src/core/phrase/phrase.ts`
  - Barrel Export: `geometry/src/core/phrase/index.ts`
- Neighboring Reference:
  - `geometry/src/core/cipher-word/index.ts`
  - `geometry/src/core/word-group/index.ts`
