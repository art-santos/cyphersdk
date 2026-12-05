# Pre-Compiled Zero-Discovery Context: TB-139 Quad-Avatar Tetragrammaton Generator Quad

- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`).
In the **50-step deciphering lifecycle**, `quadAvatarTetragrammaton` operates at **Step 38b (Paradigm 8: Hermetic & Kabbalistic Mathematics)**. It generates the primary spiritual attractor states of the Tetragrammaton, allowing users to seed the fractal matrix with any of the 4 Lurianic world expansions.

---

## 2. Developer Experience (DevEx) & Canonical Usage
```typescript
import { generateTetragrammatonAvatar, type AvatarRecord } from "@geometry/matrix-sdk";

// 1. Generate the AV (72) Expansion
const avAvatar: AvatarRecord = generateTetragrammatonAvatar("AV");
console.log(avAvatar.gematria); // 72
console.log(avAvatar.text);     // "יוד הי ויו הי"
console.log(avAvatar.world);    // "Atzilut"

// 2. Generate the SAG (63) Expansion
const sagAvatar = generateTetragrammatonAvatar("SAG");
console.log(sagAvatar.gematria); // 63
console.log(sagAvatar.text);     // "יוד הי ואו הי"

// 3. Inspection formatters
console.log(avAvatar.toString()); // "AvatarRecord(AV, gematria=72, world=Atzilut)"
```

---

## 3. Documentation Law: Mandatory TSDoc Standards
Every public function and type must include comprehensive TSDoc comments detailing:
- The Kabbalistic world and Sephardic significance of each avatar.
- Invariant gematria proofs: AV=72, SAG=63, MAH=45, BAN=52.
- Algorithmic complexity: $O(1)$ constant time lookup.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`quad-avatar-tetragrammaton.types.ts`)
```typescript
export type TetragrammatonAvatarType = "AV" | "SAG" | "MAH" | "BAN";

export interface AvatarRecord {
  readonly avatar: TetragrammatonAvatarType;
  readonly gematria: number;
  readonly world: "Atzilut" | "Beriah" | "Yetzirah" | "Assiyah";
  readonly text: string;
  readonly letterVector: readonly number[];
  toString(): string;
  toJSON(): Record<string, unknown>;
}

export type GenerateTetragrammatonAvatarFn = (
  avatar: TetragrammatonAvatarType
) => AvatarRecord;
```

---

## 5. Architectural Guardrails & Invariants
1. **Zero-any mandate:** Zero `: any` or `as any`.
2. **Modulo Safety:** All vector components in $[0..21]$.
3. **Deep Freezing:** All returned records deeply frozen with `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/`
  - Types: `geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.types.ts`
  - Tests: `geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.test.ts`
  - Logic: `geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.ts`
  - Barrel: `geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/index.ts`
