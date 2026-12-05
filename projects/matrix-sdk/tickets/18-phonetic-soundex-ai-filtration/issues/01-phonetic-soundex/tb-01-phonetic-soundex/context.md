# Pre-Compiled Zero-Discovery Context: TB-101 Hebrew Phonetic Soundex Quad

- **Target Workspace:** `geometry/src/linguistics/phonetic-soundex/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `phoneticSoundex` operates at **Step 42 (Linguistic Filtration & Hebrew Anatomical Phonetic Soundex)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE phoneticSoundex SITS                          │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│                                                                                        │
│ Steps 6–35: Morphology, Optics, Profiling, Rotor & Hermetic Transformations             │
│                                                                                        │
│ Steps 36–40: Historical Ciphers (Magic Squares & Algebraic Operators)                   │
│                                                                                        │
│ Steps 41–45: Filtration & Discovery                                                    │
│   ├── Step 41: [Combinatorics] ──► Unique permutations, vowel interleaving, 231 gates   │
│   ├── Step 42: [Linguistic Filtration]                                                 │
│   │   ├── [Phonetic Soundex] ──► 5 biological articulation organs (G, P, L, D, B)      │
│   │   ├── [Lexical Dictionary] ──► Context.Tag offline Tanakh root lookup              │
│   │   ├── [AI Evaluator] ──► Local heuristic / offline semantic evaluation             │
│   │   └── [Filter Valid Words] ──► Multi-tier filtration cascade                       │
│   ├── Step 43: [Negative Sieve] ──► Elimination sieve, keystone hubs, inversion matcher│
│   └── Steps 44–45: [Positive Pattern Engine] ──► Algebraic & geometric invariants      │
│                                                                                        │
│ Steps 46–50: Branching Hypothesis Tree, Recipes, Visualizers, Unified Client           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers & Downstream Consumers
- **Upstream Producers:** Candidate Hebrew word tokens from combinatorial permutations (`uniquePermutations`), rotor decryptions, or geometric ray extractions.
- **Downstream Consumers:**
  - `HebrewDictionary`: Performs phonetic cluster lookups when exact dictionary matching fails.
  - `filterValidWords`: Uses soundex codes as Tier 2 filtration criteria.
  - `WordGroup.filterValid`: Filters candidate phrases based on phonetic plausibility.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { phoneticSoundex, soundexDistance } from "@geometry/matrix-sdk";

// 1. Generate 4-Character Hebrew Phonetic Soundex Code
const code1 = phoneticSoundex("שלום");                   // "D100" (Shin -> Dental, Lamed -> Lingual, Mem -> Labial)
const code2 = phoneticSoundex("שלוו");                   // "D100" (Phonetic homophone/variant)

// 2. Compare Phonetic Proximity
const match = code1 === code2;                           // true
const distance = soundexDistance("משה", "משו");          // 0 (identical phonetic organ cluster)

// 3. Normalized Handling of Sofit (Final) Characters
const regularMem = phoneticSoundex("מים");
const finalMem = phoneticSoundex("מימ");
console.log(regularMem === finalMem);                     // true (sofit forms share identical organ codes)
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- Sefer Yetzirah 5 biological speech organ classification (Gutturals, Palatals, Linguals, Dentals, Labials).
- Consecutive duplicate reduction and 4-character padding algorithm.
- Algorithmic complexity ($O(L)$ where $L$ is word length).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`phonetic-soundex.types.ts`)

```typescript
/**
 * Speech organ classification based on biological point of articulation:
 * G = Guttural (Throat / א, ה, ח, ע)
 * P = Palatal (Palate / ג, י, כ, ך, ק)
 * L = Lingual (Tongue / ד, ט, ל, נ, ן, ת)
 * D = Dental (Teeth / ז, ס, צ, ץ, ר, ש)
 * B = Labial (Lips / ב, ו, מ, ם, פ, ף)
 */
export type SpeechOrganCode = "G" | "P" | "L" | "D" | "B";

/**
 * Phonetic mapping record associating Hebrew graphemes with speech organ codes.
 */
export type HebrewOrganMap = Readonly<Record<string, SpeechOrganCode>>;

/**
 * Public function contract for Hebrew phonetic soundex generation.
 */
export type PhoneticSoundexFn = (word: string) => string;

/**
 * Public function contract for phonetic distance calculation.
 */
export type SoundexDistanceFn = (a: string, b: string) => number;
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Orthographic Sofit Equivalence:** Final letters (ך, ם, ן, ף, ץ) must map to the exact same biological organ code as their standard forms (כ, מ, נ, פ, צ).
2. **Consecutive Duplicate Collapse:** Adjacent identical speech organ codes must be collapsed into a single character before padding.
3. **Padded 4-Character Guarantee:** Returned soundex codes must be strictly 4 characters in length.
4. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/linguistics/phonetic-soundex/`
  - Types: `geometry/src/linguistics/phonetic-soundex/phonetic-soundex.types.ts`
  - Tests: `geometry/src/linguistics/phonetic-soundex/phonetic-soundex.test.ts`
  - Implementation: `geometry/src/linguistics/phonetic-soundex/phonetic-soundex.ts`
  - Barrel Export: `geometry/src/linguistics/phonetic-soundex/index.ts`
