# Pre-Compiled Zero-Discovery Context: TB-10 `cyphersdk.newPhrase` Factory Quad

- **Target Workspace:** `geometry/src/core/new-phrase-factory/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) engineered for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `newPhrase` is the **Canonical Text Ingestion & Parsing Entrypoint (Step 1)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE newPhrase SITS                                │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ [STEP 1: Text Ingestion & Tokenization]                                                │
│    `cyphersdk.newPhrase("בְּרֵאשִׁית בָּרָא")` ──► Ingests text, strips niqqud,         │
│    normalizes sofit characters, and produces a strongly-typed `Phrase` instance       │
│                                                                                        │
│ 2. Decomposes into:                                                                    │
│    ├── `Phrase`: Dual text and 2D matrix representation                                │
│    ├── `WordGroup`: 2D batch collection entity                                         │
│    └── `CipherWord`: 1D numerical character vectors                                    │
│                                                                                        │
│ 3. Downstream Consumers of Ingested Phrases:                                           │
│    ├── Morphological Engine: Plene/Defective spelling variant generation               │
│    ├── Matrix Optics: Acrostic (Rashei) and Telestic (Sofei) letter isolation          │
│    └── Classical Ciphers: Atbash, Caesar shifts, Hill matrix transformations          │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

`newPhrase` serves as the primary gateway into the cryptographic engine. It tokenizes natural language sentences on whitespace, sanitizes cantillation marks and vowels (niqqud `[\u0591-\u05C7]`), handles final letter normalization (sofit), and converts characters to canonical 1-based ordinals ($1 \le w_i \le 22$) or 0-based residues in Ring $\mathbb{Z}/22\mathbb{Z}$.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` interact with `newPhrase` as the most frequent starting call in the library, requiring zero setup and robust configuration defaults.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { newPhrase } from "@geometry/matrix-sdk";

// 1. Basic Ingestion (Automatic Niqqud Stripping & Tokenization)
const p1 = newPhrase("בְּרֵאשִׁית בָּרָא אֱלֹהִים");
console.log(p1.wordCount); // 3
console.log(p1.toMatrix()); // [[2, 20, 1, 21, 10, 22], [2, 20, 1], [1, 12, 5, 10, 13]]

// 2. Advanced Normalization Options (Sofit Unification)
const p2 = newPhrase("מלך שלם", {
  normalizeSofit: true // Maps ך -> כ, ם -> מ
});

// 3. Multi-Alphabet Mode Selection
const latinPhrase = newPhrase("HELLOWORLD", { mode: "latin" });
const greekPhrase = newPhrase("ΑΒΓΔ", { mode: "greek" });

// 4. Safe Hebrew Modulo Ring Z/22Z Operation
// Safe modulo formula: ((n % 22) + 22) % 22
const matrix = p1.toMatrix();
const safeFirstLetter = ((matrix[0][0] % 22) + 22) % 22; // 2 (Bet)

// 5. Direct Conversion to Downstream Primitives
const group = p1.toWordGroup(); // WordGroup instance
for (const word of group) {
  console.log(word.values); // CipherWord numerical values
}
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every function and interface in `new-phrase-factory/` must feature exhaustive TSDoc comments containing:
- Algorithmic parsing logic: Unicode sanitization Regex `[\u0591-\u05C7]`, whitespace splitting `/\s+/`, and ordinal mapping.
- Ring arithmetic specification: $w_i \in \{1, \dots, 22\}$ or Ring $\mathbb{Z}/22\mathbb{Z}$: $((n \pmod{22}) + 22) \pmod{22}$.
- Asymptotic time and space complexities ($O(N)$ where $N$ is text character length).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`new-phrase-factory.types.ts`)

```typescript
import type { Phrase } from "../phrase/index.ts";

/**
 * Supported alphabet parsing modes.
 */
export type AlphabetMode = "hebrew" | "latin" | "greek";

/**
 * Configuration options for the newPhrase factory.
 */
export interface NewPhraseOptions {
  /** Target alphabet mode (default: "hebrew"). */
  readonly mode?: AlphabetMode;
  /** Whether to strip Hebrew vowels/accents [\u0591-\u05C7] (default: true). */
  readonly stripNiqqud?: boolean;
  /** Whether to normalize final sofit letters (ך -> כ, etc.) (default: false). */
  readonly normalizeSofit?: boolean;
}

/**
 * Pure factory contract for ingesting text into a Phrase instance.
 */
export type NewPhraseFn = (
  text: string,
  options?: NewPhraseOptions
) => Phrase;
```

---

## 5. Architectural Guardrails & Invariants

1. **Deterministic Lexing:** Consecutive whitespace tokens are collapsed uniformly (`/\s+/`).
2. **Safe Ring Arithmetic:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
3. **Deep Immutability:** Returned `Phrase` instances contain frozen matrices (`Object.freeze`).
4. **Zero-any Mandate:** Zero `: any`, `as any`, or `<any>`.
5. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/core/new-phrase-factory/`
  - Types: `geometry/src/core/new-phrase-factory/new-phrase-factory.types.ts`
  - Tests: `geometry/src/core/new-phrase-factory/new-phrase-factory.test.ts`
  - Pure Implementation: `geometry/src/core/new-phrase-factory/new-phrase-factory.ts`
  - Barrel Export: `geometry/src/core/new-phrase-factory/index.ts`
- Neighboring Reference:
  - `geometry/src/core/phrase/index.ts`
  - `geometry/src/core/word-group/index.ts`
