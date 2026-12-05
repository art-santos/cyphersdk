# Pre-Compiled Zero-Discovery Context: TB-38 Hybrid Syllabic Codebook Quad (Diplomatic Nomenclator)

- **Target Workspace:** `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Hybrid Syllabic Codebook (Diplomatic Nomenclator) occupies **Step 32** within **Steps 31–35 (Paradigm 2: Homophonic Substitution & Syllabic Nomenclators)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE DIPLOMATIC NOMENCLATOR SITS                   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling (IoC and entropy detect hybrid token distributions)│
│            ▼                                                                           │
│ Steps 31–35: Paradigm 2 — Homophonic Substitution & Syllabic Nomenclators:             │
│   ├── Step 31: Homophonic Stochastic Mapping (Ibn Durayhim)                            │
│   ├── Step 32: Hybrid Syllabic Codebook (Diplomatic Nomenclator) (THIS COMPONENT)      │
│   └── Step 33: Syllabic Cancelling Nomenclator (The Great Cipher of Louis XIV)         │
│            ▼                                                                           │
│ Steps 41–45: Linguistic Filtration (Negative Selection Sieve & Lexicon Verification)   │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `Phrase` & `WordGroup` (Steps 1–5): Supplies text strings and token sequences.
- `calculateFrequencyDistribution` (Step 19): Characterizes mixed word/letter token frequency distributions.

### Downstream Consumers:
- Negative Selection Sieve (Steps 41–45): Filters decoded hybrid nomenclator messages against lexical trees.
- Branching Hypothesis Tree (Steps 46–50): Records codebook candidate assignments.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  hybridSyllabicCodebook, 
  decryptHybridCodebook, 
  DiplomaticNomenclatorCipher, 
  NomenclatorCodebook 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Overloads
const codebook: NomenclatorCodebook = {
  words: {
    "מלך": 1001,      // King
    "שלום": 1002,     // Peace
    "ברית": 1003      // Covenant
  },
  letters: {
    "א": [10, 11],
    "ב": [12],
    "ת": [13, 14]
  }
};

const cipher = new DiplomaticNomenclatorCipher(codebook, { seed: 123 });

// 2. Encryption (Greedy Word Tokenization + Letter Homophones)
const plaintext = "מלך ברית";
const tokens = cipher.encrypt(plaintext);               // e.g. [1001, 1003]
const decrypted = cipher.decrypt(tokens);               // "מלך ברית" (Exact roundtrip)

// 3. Fallback to Letter Homophones for Unlisted Words
const unlisted = "אב";
const unlistedTokens = cipher.encrypt(unlisted);         // e.g. [11, 12]
console.log(cipher.decrypt(unlistedTokens));             // "אב"

// 4. Native Iterable Ergonomics
// Iterates over all codebook entries (both words and letter pools)
for (const entry of cipher) {
  console.log(`Type: ${entry.type}, key: ${entry.key}, tokens: [${entry.tokens.join(', ')}]`);
}

// 5. Inspection & Diagnostic Formatters
console.log(cipher.toString());     // "DiplomaticNomenclatorCipher(words=3, letters=3, totalTokens=8)"
const json = cipher.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `hybrid-syllabic-codebook.types.ts` and `hybrid-syllabic-codebook.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`).
- Algorithmic time and space complexity ($O(N \cdot W_{\max})$ for greedy longest prefix matching).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Algorithms

### 1. Two-Tier Codebook Partition
Let codebook $\mathcal{C} = \mathcal{C}_{\text{words}} \cup \mathcal{C}_{\text{letters}}$ over token space $\mathcal{T}$.
- $\mathcal{T}_{\text{words}} = \{\mathcal{C}_{\text{words}}(w) \mid w \in \text{Words}\}$
- $\mathcal{T}_{\text{letters}} = \bigcup_{c \in \Sigma} \mathcal{C}_{\text{letters}}(c)$
Invariant: $\mathcal{T}_{\text{words}} \cap \mathcal{T}_{\text{letters}} = \emptyset$.

### 2. Greedy Longest-Prefix Tokenization
At string index $i$:
1. Search $\mathcal{C}_{\text{words}}$ for the longest substring $w$ starting at $i$.
2. If found, emit $\mathcal{C}_{\text{words}}(w)$ and advance $i \leftarrow i + |w|$.
3. Otherwise, take character $c = \text{str}[i]$, sample $t \sim \mathcal{U}(\mathcal{C}_{\text{letters}}(c))$, emit $t$, and advance $i \leftarrow i + 1$.

### 3. Deterministic Inversion
For token $t \in \mathcal{T}$:
$$\text{Dec}(t) = \begin{cases} w & \text{if } t \in \mathcal{T}_{\text{words}} \text{ with } \mathcal{C}_{\text{words}}(w) = t \\ c & \text{if } t \in \mathcal{T}_{\text{letters}} \text{ with } t \in \mathcal{C}_{\text{letters}}(c) \end{cases}$$

---

## 5. Pre-Extracted Type Contracts (`hybrid-syllabic-codebook.types.ts`)

```typescript
export interface NomenclatorCodebook {
  readonly words: Readonly<Record<string, number>>;
  readonly letters: Readonly<Record<string, readonly number[]>>;
}

export interface HybridCodebookOptions {
  readonly seed?: number;
  readonly spaceToken?: number;
}

export interface NomenclatorEntry {
  readonly type: 'word' | 'letter';
  readonly key: string;
  readonly tokens: readonly number[];
}

export interface DiplomaticNomenclatorCipherInterface extends Iterable<NomenclatorEntry> {
  readonly wordsCount: number;
  readonly lettersCount: number;
  readonly totalTokens: number;

  encrypt(plaintext: string): readonly number[];
  decrypt(ciphertext: readonly number[]): string;
  hasWord(word: string): boolean;
  hasChar(char: string): boolean;
  toString(): string;
  toJSON(): Record<string, unknown>;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Disjoint Token Invariant:** Token numbers between words and letters must never collide. Throw `TokenCollisionError` on overlap.
4. **Deterministic Decryption:** `decrypt(encrypt(text)) === text` must hold for all inputs.
5. **Deep Immutability:** All returned objects and arrays deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/`
  - Types: `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/hybrid-syllabic-codebook.types.ts`
  - Tests: `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/hybrid-syllabic-codebook.test.ts`
  - Pure Implementation: `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/hybrid-syllabic-codebook.ts`
  - Barrel Export: `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/index.ts`
