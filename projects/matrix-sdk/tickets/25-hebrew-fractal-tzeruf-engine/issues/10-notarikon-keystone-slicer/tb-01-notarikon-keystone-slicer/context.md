# Pre-Compiled Zero-Discovery Context: TB-147 Notarikon Keystone Slicer Quad

- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`).
In the **50-step deciphering lifecycle**, `notarikonKeystoneSlicer` operates at **Step 38j (Paradigm 8: Hermetic & Kabbalistic Mathematics)**. It extracts acronymic initial and terminal letter sequences from discovered multi-word phrases, validating whether the phrase boundary forms an authentic covenantal keystone seal.

---

## 2. Developer Experience (DevEx) & Canonical Usage
```typescript
import { extractNotarikon, type NotarikonResult } from "@geometry/matrix-sdk";

// 1. Extract Sofei Tevot (terminal letters)
const sofei: NotarikonResult = extractNotarikon(["בראשית", "ברא", "אלהים"], "sofei-tevot");
console.log(sofei.letters); // ["ת", "א", "ם"]
console.log(sofei.word);    // "תאם" (or reversed "אמת" - Emet)
console.log(sofei.gematria); // 441

// 2. Extract Rashei Tevot (initial letters)
const rashei = extractNotarikon(["נאם", "יהוה", "אמת"], "rashei-tevot");
console.log(rashei.word); // "ניא"

// 3. Inspection formatters
console.log(sofei.toString()); // "NotarikonResult(mode=sofei-tevot, word=תאם, gematria=441)"
```

---

## 3. Documentation Law: Mandatory TSDoc Standards
Every public function and type must include comprehensive TSDoc comments detailing:
- The classical Notarikon acronymic rule (Rashei Tevot vs Sofei Tevot).
- Complexity: $O(W \cdot L)$ linear time where $W$ is word count.
- Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`notarikon-keystone-slicer.types.ts`)
```typescript
export type NotarikonMode = "rashei-tevot" | "sofei-tevot" | "tocho";

export interface NotarikonResult {
  readonly mode: NotarikonMode;
  readonly sourceWords: readonly string[];
  readonly letters: readonly string[];
  readonly word: string;
  readonly vector: readonly number[];
  readonly gematria: number;
  toString(): string;
  toJSON(): Record<string, unknown>;
}

export type ExtractNotarikonFn = (
  words: readonly string[],
  mode?: NotarikonMode
) => NotarikonResult;
```

---

## 5. Architectural Guardrails & Invariants
1. **Zero-any mandate:** Strictly zero `: any` or `as any`.
2. **Deep Freezing:** All returned records frozen with `Object.freeze()`.
3. **Empty Handling:** Words with length 0 are ignored or trigger domain validation.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/`
  - Types: `geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/notarikon-keystone-slicer.types.ts`
  - Tests: `geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/notarikon-keystone-slicer.test.ts`
  - Logic: `geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/notarikon-keystone-slicer.ts`
  - Barrel: `geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/index.ts`
