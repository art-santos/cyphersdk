# Pre-Compiled Zero-Discovery Context: TB-152 SQLite Fractal Run & Branch History Repository Quad

- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`).
In the **50-step deciphering lifecycle**, `fractalHistoryRepo` operates at **Step 38o (Paradigm 8: Hermetic & Kabbalistic Mathematics)**. It implements local relational persistence for fractal runs and branch exploration, enabling recursive genealogical tracing of discovered word sequences and $O(1)$ memoization pruning.

---

## 2. Developer Experience (DevEx) & Canonical Usage
```typescript
import { FractalHistoryRepository, type LineageStep } from "@geometry/matrix-sdk";

// 1. Initialize local SQLite repository
const repo = new FractalHistoryRepository({ dbPath: ":memory:" });
await repo.initialize();

// 2. Create a fractal run
const run = await repo.createRun({
  targetKeys: ["ברא", "שית"],
  maxDepthConfigured: 3
});

// 3. Query complete lineage history backwards from a target leaf
const lineage: readonly LineageStep[] = await repo.getLineageHistory(winningNodeId);
for (const step of lineage) {
  console.log(`Generation ${step.generationStep}: Depth ${step.depth} [${step.cantorAddress}]`);
  console.log(`Words: ${step.words.map(w => w.wordHebrew).join(" ")}`);
}

// 4. Check if a branch is sterile (memoized pruning)
const isDead = await repo.isBranchSterile(matrixHash);
if (isDead) {
  // Skip branch without recalculating!
}
```

---

## 3. Documentation Law: Mandatory TSDoc Standards
Every public function, class, and interface must include comprehensive TSDoc comments detailing:
- The 3-tier relational schema (`fractal_run`, `fractal_branch_node`, `fractal_word_sequence`).
- The recursive CTE lineage traversal query.
- Complexity: $O(\text{depth})$ for lineage queries, $O(1)$ for hash lookups.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`fractal-history-repo.types.ts`)
```typescript
export interface FractalRunRecord {
  readonly id: string;
  readonly targetKeys: readonly string[];
  readonly status: "running" | "converged" | "exhausted";
  readonly maxDepthConfigured: number;
  readonly winningNodeId?: string;
  readonly totalNodesEvaluated: number;
  readonly totalWordsCataloged: number;
  readonly executionTimeMs?: number;
  readonly createdAt: string;
}

export interface BranchNodeRecord {
  readonly id: string;
  readonly runId: string;
  readonly parentNodeId?: string;
  readonly depth: number;
  readonly cantorAddress: string;
  readonly seedWord1: string;
  readonly seedWord2?: string;
  readonly seedAvatar: string;
  readonly seedPermutationIndex: number;
  readonly matrixHash: string;
  readonly isSterile: boolean;
  readonly createdAt: string;
}

export interface WordSequenceRecord {
  readonly id: string;
  readonly nodeId: string;
  readonly rayId: string;
  readonly stepIndex: number;
  readonly wordHebrew: string;
  readonly lemma: string;
  readonly strongsNumber?: string;
  readonly definition?: string;
  readonly gematria: number;
  readonly isCoherentPhrase: boolean;
}

export interface LineageStep {
  readonly generationStep: number;
  readonly nodeId: string;
  readonly depth: number;
  readonly cantorAddress: string;
  readonly seedAvatar: string;
  readonly words: readonly WordSequenceRecord[];
}

export interface FractalHistoryRepoInterface {
  initialize(): Promise<void>;
  createRun(params: { readonly targetKeys: readonly string[]; readonly maxDepthConfigured: number }): Promise<FractalRunRecord>;
  insertBranchNode(node: Omit<BranchNodeRecord, "id" | "createdAt">): Promise<BranchNodeRecord>;
  recordWordSequences(words: readonly Omit<WordSequenceRecord, "id">[]): Promise<void>;
  getLineageHistory(nodeId: string): Promise<readonly LineageStep[]>;
  isBranchSterile(matrixHash: string): Promise<boolean>;
  close(): Promise<void>;
}
```

---

## 5. Architectural Guardrails & Invariants
1. **Zero-any mandate:** Strictly zero `: any` or `as any`.
2. **Local SQLite Only:** Zero network requests, 100% offline via `@libsql/client` or `bun:sqlite`.
3. **Deep Freezing:** All returned records frozen with `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/`
  - Types: `geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/fractal-history-repo.types.ts`
  - Tests: `geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/fractal-history-repo.test.ts`
  - Logic: `geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/fractal-history-repo.ts`
  - Barrel: `geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/index.ts`
