# Pre-Compiled Zero-Discovery Context: TB-01 Remove Game Client & HTML Artifacts

- **Target Workspace:** `geometry/src/game-client/` & Repo Root
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) engineered for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, TB-01 serves as the **Headless Infrastructure Prerequisite (Step 0)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE TB-01 SITS                                    │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ [STEP 0: Headless Decoupling] ──► Purge Three.js / WebGL / Canvas / Troika DOM leaks   │
│                                                                                        │
│ 1. Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)          │
│ 2. Steps 6–10: Linguistic Morphology (*Ktiv Male/Kaser*, Qeri/Ketiv)                   │
│ 3. Steps 11–18: Matrix Optics & Topology (Rashei/Sofei/Toch, Toroidal Wrap, D4 Group)   │
│ 4. Steps 19–25: Cryptanalytic Profiling (Frequency Chi-Square, IoC, Kasiski, KL Div)  │
│ 5. Steps 26–30: Key Recovery (Turing Crib Dragging, Implied Regularity)                │
│ 6. Steps 31–40: Historical Ciphers (Monoalphabetic, Polygraphic, Rotor, Transposition) │
│ 7. Steps 41–45: Filtration & Discovery (Hebrew Soundex, Negative Selection Sieve)     │
│ 8. Steps 46–50: Persistence & Export (Branching Tree, JSON Recipes, Unified SDK)       │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Upstream Producers: Core repository filesystem & package manifests                     │
│ Downstream Consumers: All 50 lifecycle steps requiring a 100% headless runtime         │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

Without expunging the browser-specific WebGL/Troika/Three.js game client, test runners executing `bun test` crash due to asynchronous CommonJS loading (`require("three") async module is unsupported`) and missing canvas DOM contexts, preventing headless SDK automation.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` require a seamless headless experience across Node.js, Bun, and serverless environments with zero DOM, canvas, or WebGL polyfill requirements.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { CipherSDK, newPhrase } from "@geometry/matrix-sdk";

// 1. Headless SDK Instantiation with In-Memory Storage
const sdk = new CipherSDK({
  storage: ":memory:",
  enableLogging: false
});

// 2. Pure Mathematical Construction & Chaining
const phrase = newPhrase("בראשית ברא אלהים");
const wordGroup = phrase.toWordGroup();

// 3. Modulo Arithmetic Safe Hebrew Ring Z/22Z Ergonomics
// Safe modulo formula: ((n % 22) + 22) % 22
const shiftedGroup = wordGroup.mapWords(word =>
  word.map(val => ((val + 3) % 22 + 22) % 22)
);

// 4. Diagnostic Inspection & Serialization
console.log(shiftedGroup.toString());
console.log(JSON.stringify(shiftedGroup.toJSON(), null, 2));
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every file and boundary exported in `@geometry/matrix-sdk` must adhere to rigorous TSDoc documentation:
- Mathematical equations in LaTeX (e.g. Ring $\mathbb{Z}/22\mathbb{Z}$: $((n \pmod{22}) + 22) \pmod{22}$).
- Algorithmic time and space complexities ($O(1)$, $O(N)$).
- Explicit parameter validations and return value guarantees.
- Runnable `@example` code blocks for developer copy-paste ergonomics.

---

## 4. Pre-Extracted Target Files & Purge Manifest

### Files and Directories to Purge:
- `geometry/src/game-client/` (all files: `components-2d/`, `interaction/`, `scene/`, `state-machines/`, `core-bridge/`, `boot.ts`, `troika-three-text.d.ts`)
- `geometry/demo-game-client.ts`
- `geometry/cipher_game.html`

### Files to Modify:
- `package.json`: Remove `"demo:game": "bun run ./geometry/demo-game-client.ts"` from `scripts`.

### Residual Import Verification:
Audit and verify zero remaining references to `game-client` in:
- `geometry/index.ts`
- `geometry/cli.ts`
- `geometry/server.ts`
- `geometry/facade-exports.test.ts`

---

## 5. Pre-Extracted Type Contracts & Ring Invariants

Ring $\mathbb{Z}/22\mathbb{Z}$ safe modulo arithmetic guarantee:
```typescript
/**
 * Computes canonical positive modulo within the standard 22-letter Hebrew alphabet ring Z/22Z.
 *
 * @param n - Raw integer index or offset
 * @returns Canonical residue in the interval [0, 21]
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero DOM/WebGL Invariants:** No code in the `@geometry/matrix-sdk` path may reference `document`, `window`, `HTMLCanvasElement`, `WebGLRenderer`, or Three.js objects.
2. **Zero-any Mandate:** Zero `: any`, `as any`, or `<any>`.
3. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
4. **Deterministic Cleanliness:** Test runs execute in pure headless Bun CLI without warning noise.

---

## 7. Exact File Paths
- Files to delete:
  - `geometry/src/game-client/`
  - `geometry/demo-game-client.ts`
  - `geometry/cipher_game.html`
- Manifest to edit:
  - `package.json`
- Verification test file:
  - `geometry/calculator.test.ts`
