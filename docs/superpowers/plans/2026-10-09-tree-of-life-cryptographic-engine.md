# Tree of Life Cryptographic Engine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a deterministic graph-theoretic cryptographic engine mapping the 22 letters of the Hebrew/Samaritan alphabet ($\mathbb{Z}/22\mathbb{Z}$) onto the 10/11-node Tree of Life graph to analyze word edge-walks, compute node visitation vectors, evaluate bilateral reflection ciphers, and discover structural word correlations.

**Architecture:** Implement a dedicated feature directory (`src/features/tree-of-life/`) strictly adhering to the monorepo's Curry-Howard architecture (`models.ts`, `schema.ts`, `service.ts`, `spec.ts`, `README.md`). The engine provides pure functional graph algorithms for 10-node and 11-node (Da'at active) topologies, incidence matrix vectorization, bilateral reflection permutations, and lexical word correlation, exposed through `CipherSDK` and integrated into the `workspace/revelation-22-21/` reporting pipeline.

**Tech Stack:** TypeScript (strict mode, zero `any`), Bun Test, Effect Schema, `@geometry/matrix-sdk`.

**Spec:** Monorepo specification in `AGENTS.md`, `workspace/revelation-22-21/`, and Jewish mathematical graph cryptanalysis derived from *Sefer Yetzirah* (22 letter-paths, 231 gates) and Cordovero's *Pardes Rimonim* (Gate 25 *Sha'ar ha-Temurot*, Gate 27 *Sha'ar ha-Tzeruf*).

## Global Constraints

- **Quotient Ring $\mathbb{Z}/22\mathbb{Z}$:** Letter-to-path mappings must preserve Euclidean reduction: $((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$.
- **Zero Type-Checking Suppressions:** No `@ts-ignore`, `@ts-expect-error`, `@ts-nocheck`.
- **Zero `any` Types:** All graph nodes, edge vectors, and analysis results must be strictly typed.
- **Max File Size:** No file exceeding 400 lines (strict semantic decomposition).
- **Curry-Howard Colocation:** No barrel `index.ts` files in the feature directory; consumers import directly from `tree-of-life.service.ts`.

## Review Focus

- **Input with vocalized Niqqud or Samaritan glyphs:** Words passed with Hebrew vowels (`[\u0591-\u05C7]`) or Samaritan characters (`U+0800..U+0815`) must normalize seamlessly to the 22 path letters.
- **Disjoint / Disconnected Word Walks:** Words with no overlapping endpoints between successive letters must cleanly return `isContiguousWalk: false` without throwing exceptions.
- **Self-Loop / Repeated Letters:** Words with repeated identical letters (e.g., `תָּמַם` with duplicate `מ`) must increment node degrees accurately in the visitation vector.
- **Da'at (11-Node) Topological Re-routing:** Words that are disjoint under the 10-node topology must properly detect bridge connectivity when `topology: "11-node"` is active.
- **Bilateral Invariant Letters:** Letters on the central vertical axis (e.g., Keter–Tiferet or Yesod–Malkhut) must reflect into themselves under bilateral reflection involution.

---

### Task 1: The Axioms — Pure Domain Models for Tree of Life Graph

**Files:**
- Create: `src/features/tree-of-life/tree-of-life.models.ts`
- Test: `src/features/tree-of-life/tree-of-life.spec.ts`

**Interfaces:**
- Produces:
  - `SefiraId`: Enum or union type `'Keter' | 'Chokhmah' | 'Binah' | 'Chesed' | 'Gevurah' | 'Tiferet' | 'Netzach' | 'Hod' | 'Yesod' | 'Malkhut' | 'Daat'`
  - `TreeTopology`: `'10-node' | '11-node'`
  - `Pillar`: `'Left' | 'Center' | 'Right'`
  - `TreeEdge`: `{ ordinal: number; letter: string; samaritan: string; nodeA: SefiraId; nodeB: SefiraId; pathIndex: number; category: 'Mother' | 'Double' | 'Simple' }`
  - `NodeVisitationVector`: `Record<SefiraId, number>`
  - `TreeWalkSegment`: `{ letter: string; fromNode: SefiraId; toNode: SefiraId; edge: TreeEdge }`
  - `WordTreeAnalysis`: `{ word: string; normalizedHebrew: string; samaritan: string; pathIndices: readonly number[]; pathSum: number; nodesTouched: readonly SefiraId[]; nodeVector: NodeVisitationVector; isContiguousWalk: boolean; isClosedCircuit: boolean; pillarCounts: Record<Pillar, number>; mirrorWord: string }`
  - `WordCorrelationResult`: `{ wordA: string; wordB: string; sharedNodes: readonly SefiraId[]; jaccardIndex: number; geodesicDistance: number; isDirectlyLinked: boolean; commonPivots: readonly SefiraId[] }`

- [ ] **Step 1: Write the failing type contract test**

```typescript
// src/features/tree-of-life/tree-of-life.spec.ts
import { describe, expect, it } from "bun:test";
import type { TreeEdge, WordTreeAnalysis, SefiraId } from "./tree-of-life.models.ts";

describe("Tree of Life Domain Axioms", () => {
  it("enforces type contracts for 10 Sefirot and 22 canonical letter edges", () => {
    const dummyEdge: TreeEdge = {
      ordinal: 0,
      letter: "א",
      samaritan: "\u0800",
      nodeA: "Chokhmah",
      nodeB: "Binah",
      pathIndex: 11,
      category: "Mother",
    };
    expect(dummyEdge.ordinal).toBe(0);
    expect(dummyEdge.pathIndex).toBe(11);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test src/features/tree-of-life/tree-of-life.spec.ts`
Expected: FAIL with module `./tree-of-life.models.ts` not found.

- [ ] **Step 3: Implement domain types in `src/features/tree-of-life/tree-of-life.models.ts`**

Define zero-dependency algebraic types and interfaces for Sefirot nodes, 22 edges, walk analysis, and word correlation records.

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test src/features/tree-of-life/tree-of-life.spec.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/features/tree-of-life/tree-of-life.models.ts src/features/tree-of-life/tree-of-life.spec.ts
git commit -m "feat(tree-of-life): define pure domain types and graph models"
```

---

### Task 2: The I/O Propositions — Effect Validation Schemas

**Files:**
- Create: `src/features/tree-of-life/tree-of-life.schema.ts`
- Modify: `src/features/tree-of-life/tree-of-life.spec.ts`

**Interfaces:**
- Consumes: `TreeTopology` from `./tree-of-life.models.ts`
- Produces:
  - `AnalyzeWordOnTreeInputSchema`: `Schema.Struct({ word: Schema.String, topology: Schema.optional(Schema.Literal("10-node", "11-node")) })`
  - `CorrelateWordsOnTreeInputSchema`: `Schema.Struct({ wordA: Schema.String, wordB: Schema.String, topology: Schema.optional(Schema.Literal("10-node", "11-node")) })`
  - Inferred types: `AnalyzeWordOnTreeInput`, `CorrelateWordsOnTreeInput`

- [ ] **Step 1: Write the failing schema validation test**

```typescript
// in src/features/tree-of-life/tree-of-life.spec.ts
import { Schema } from "effect";
import { AnalyzeWordOnTreeInputSchema, CorrelateWordsOnTreeInputSchema } from "./tree-of-life.schema.ts";

it("validates input payloads through Effect schema", () => {
  const parsed = Schema.decodeUnknownSync(AnalyzeWordOnTreeInputSchema)({ word: "פתר" });
  expect(parsed.word).toBe("פתר");
  expect(parsed.topology).toBeUndefined();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test src/features/tree-of-life/tree-of-life.spec.ts`
Expected: FAIL with module `./tree-of-life.schema.ts` not found.

- [ ] **Step 3: Implement schemas in `src/features/tree-of-life/tree-of-life.schema.ts`**

Author Effect Schemas for boundary inputs with zero business logic.

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test src/features/tree-of-life/tree-of-life.spec.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/features/tree-of-life/tree-of-life.schema.ts src/features/tree-of-life/tree-of-life.spec.ts
git commit -m "feat(tree-of-life): author Effect validation schemas for word inputs"
```

---

### Task 3: The Constructive Proof — Graph Topology, Bilateral Mirror, and Word Analysis

**Files:**
- Create: `src/features/tree-of-life/tree-of-life.service.ts`
- Modify: `src/features/tree-of-life/tree-of-life.spec.ts`

**Interfaces:**
- Consumes:
  - `TreeEdge`, `WordTreeAnalysis`, `WordCorrelationResult`, `SefiraId` from `./tree-of-life.models.ts`
  - `hebrewToSamaritan`, `stripNiqqud` from `../samaritan-alphabet/samaritan.service.ts`
- Produces:
  - `CANONICAL_TREE_EDGES_10: readonly TreeEdge[]` (22 letters mapped to endpoints)
  - `CANONICAL_TREE_EDGES_11: readonly TreeEdge[]` (11-node Da'at bridge)
  - `SEFIRA_PILLARS: Readonly<Record<SefiraId, Pillar>>`
  - `BILATERAL_SEFIRA_MIRROR: Readonly<Record<SefiraId, SefiraId>>`
  - `BILATERAL_LETTER_MIRROR: Readonly<Record<string, string>>`
  - `analyzeWordOnTree(word: string, topology?: TreeTopology): WordTreeAnalysis`
  - `correlateWordsOnTree(wordA: string, wordB: string, topology?: TreeTopology): WordCorrelationResult`

- [ ] **Step 1: Write the failing tests for word trajectory, contiguity, and bilateral reflection**

```typescript
// in src/features/tree-of-life/tree-of-life.spec.ts
import {
  analyzeWordOnTree,
  correlateWordsOnTree,
  BILATERAL_LETTER_MIRROR,
} from "./tree-of-life.service.ts";

it("analyzes Emet (אמת) spanning top to bottom with PathSum 66", () => {
  const analysis = analyzeWordOnTree("אֱמֶת");
  expect(analysis.normalizedHebrew).toBe("אמת");
  expect(analysis.samaritan).toBe("\u0800\u080C\u0815");
  expect(analysis.pathIndices).toEqual([11, 23, 32]);
  expect(analysis.pathSum).toBe(66);
  expect(analysis.nodesTouched).toContain("Chokhmah");
  expect(analysis.nodesTouched).toContain("Binah");
  expect(analysis.nodesTouched).toContain("Malkhut");
});

it("detects contiguous walk and base circuit for Patar (פתר)", () => {
  const analysis = analyzeWordOnTree("פָּתַר");
  expect(analysis.isContiguousWalk).toBe(true);
  expect(analysis.isClosedCircuit).toBe(true);
});

it("correlates Patar and Remez via shared pivot joint", () => {
  const correlation = correlateWordsOnTree("פָּתַר", "רֶמֶז");
  expect(correlation.isDirectlyLinked).toBe(true);
  expect(correlation.commonPivots.length).toBeGreaterThan(0);
  expect(correlation.jaccardIndex).toBeGreaterThan(0);
});

it("computes bilateral reflection mirror words", () => {
  const analysis = analyzeWordOnTree("א"); // Chokhmah <-> Binah (horizontal)
  expect(analysis.mirrorWord).toBe("א"); // Invariant horizontal mirror
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test src/features/tree-of-life/tree-of-life.spec.ts`
Expected: FAIL with module `./tree-of-life.service.ts` not found.

- [ ] **Step 3: Implement graph logic in `src/features/tree-of-life/tree-of-life.service.ts`**

1. Build the immutable 22-edge graph tables for 10-node and 11-node layouts.
2. Implement bilateral mirror involution table (`BILATERAL_LETTER_MIRROR`).
3. Implement `analyzeWordOnTree`:
   - Strips Niqqud, resolves each letter to `TreeEdge`.
   - Calculates path indices $[11 \dots 32]$ and `pathSum`.
   - Computes node visitation vector $\vec{V}_W$.
   - Evaluates contiguity (intersection between edge endpoints).
   - Detects cycles ($|E| = |V_{\text{sub}}|$, Eulerian component).
   - Resolves `mirrorWord` by mapping letters through bilateral reflection.
4. Implement `correlateWordsOnTree`:
   - Computes Jaccard vertex index.
   - Calculates shortest graph distance (BFS on active vertices).
   - Finds intersection pivot nodes.

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test src/features/tree-of-life/tree-of-life.spec.ts`
Expected: PASS with all tests green.

- [ ] **Step 5: Commit**

```bash
git add src/features/tree-of-life/tree-of-life.service.ts src/features/tree-of-life/tree-of-life.spec.ts
git commit -m "feat(tree-of-life): implement graph walk analysis, bilateral reflection, and word correlation"
```

---

### Task 4: Informal Specification & Local Documentation

**Files:**
- Create: `src/features/tree-of-life/README.md`

**Interfaces:**
- Documents: Domain bounds, graph adjacency matrices, 22-path table, bilateral symmetry involution, and Da'at key modulation.

- [ ] **Step 1: Author `src/features/tree-of-life/README.md`**

Document the formal graph theory, edge endpoints, incidence matrix formulas, and usage examples.

- [ ] **Step 2: Verify formatting and link integrity**

Run: `bun test src/features/tree-of-life/tree-of-life.spec.ts`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add src/features/tree-of-life/README.md
git commit -m "docs(tree-of-life): author comprehensive graph-theoretic specification"
```

---

### Task 5: SDK Integration & Unified Method Registration

**Files:**
- Modify: `src/unified-sdk/methods/matrix.methods.ts`
- Modify: `src/features/tree-of-life/tree-of-life.spec.ts`

**Interfaces:**
- Consumes: `analyzeWordOnTree`, `correlateWordsOnTree` from `../features/tree-of-life/tree-of-life.service.ts`
- Produces: Exposes `analyzeWordOnTree` and `correlateWordsOnTree` directly on `cyphersdk`.

- [ ] **Step 1: Write failing test asserting SDK accessibility**

```typescript
// in src/features/tree-of-life/tree-of-life.spec.ts
import { cyphersdk } from "../../sdk.ts";

it("exposes Tree of Life methods on unified CipherSDK instance", () => {
  expect(typeof cyphersdk.analyzeWordOnTree).toBe("function");
  expect(typeof cyphersdk.correlateWordsOnTree).toBe("function");
  const res = cyphersdk.analyzeWordOnTree("אמן");
  expect(res.pathSum).toBe(58);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test src/features/tree-of-life/tree-of-life.spec.ts`
Expected: FAIL with `cyphersdk.analyzeWordOnTree` is undefined.

- [ ] **Step 3: Register methods in `src/unified-sdk/methods/matrix.methods.ts`**

Import and add `analyzeWordOnTree` and `correlateWordsOnTree` to `matrixSdkMethods`.

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test src/features/tree-of-life/tree-of-life.spec.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/unified-sdk/methods/matrix.methods.ts src/features/tree-of-life/tree-of-life.spec.ts
git commit -m "feat(sdk): expose Tree of Life methods on CipherSDK"
```

---

### Task 6: Reporting Pipeline Integration (`REVELATION_22_21_REPORT.txt` & `WORDS_FOUND.md`)

**Files:**
- Modify: `workspace/revelation-22-21/runner.ts`
- Test: `workspace/revelation-22-21/runner.test.ts`

**Interfaces:**
- Consumes: `analyzeWordOnTree`, `correlateWordsOnTree` from `../../src/features/tree-of-life/tree-of-life.service.ts`
- Produces: Tree of Life analysis cards and correlation metrics for *Patar*, *Remez*, *Ne'um*, *Maran*, *Emet*, and *Amen* in generated reports.

- [ ] **Step 1: Write test asserting Tree of Life reporting properties in solution**

```typescript
// in workspace/revelation-22-21/runner.test.ts
import { solveRevelation2221 } from "./index.ts";

it("generates Tree of Life graph analysis for keystone words in solution", () => {
  const sol = solveRevelation2221();
  expect(sol.treeOfLifeAnalysis).toBeDefined();
  expect(sol.treeOfLifeAnalysis.patar.pathSum).toBeGreaterThan(0);
  expect(sol.treeOfLifeAnalysis.patarRemezCorrelation.isDirectlyLinked).toBe(true);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test workspace/revelation-22-21/runner.test.ts`
Expected: FAIL with `treeOfLifeAnalysis` undefined.

- [ ] **Step 3: Update `runner.ts` to compute Tree of Life metrics and format them into reports**

1. Add `treeOfLifeAnalysis` field to `Revelation2221Solution`.
2. Compute `analyzeWordOnTree` for *Patar*, *Remez*, *Ne'um*, *Maran*, *Emet*, and *Amen*.
3. Compute `correlateWordsOnTree("פתר", "רמז")`.
4. Add Section 5B / Tree of Life cards to `formatDynamicReport` and `generateWordsFoundMarkdown`.

- [ ] **Step 4: Run pipeline and tests to verify it passes**

Run: `bun run workspace/revelation-22-21/runner.ts && bun test workspace/revelation-22-21/runner.test.ts`
Expected: PASS, reports regenerated with Tree of Life Sefirotic walk data.

- [ ] **Step 5: Commit**

```bash
git add workspace/revelation-22-21/runner.ts workspace/revelation-22-21/runner.test.ts workspace/revelation-22-21/REVELATION_22_21_REPORT.txt workspace/revelation-22-21/WORDS_FOUND.md
git commit -m "feat(reports): integrate Tree of Life graph metrics and correlation cards into Revelation reports"
```
