# Pre-Compiled Zero-Discovery Context: TB-117 Git-Like Branching History Engine Quad (fork/checkout)

- **Target Workspace**: `@geometry/matrix-sdk` (`src/temporal/branching-history/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `BranchingHistoryEngine` operates at **Step 46 (Persistence & Export: Branching Hypothesis Tree)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE BranchingHistoryEngine SITS                   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5:   Ingestion & Normalization (Phrase, WordGroup, CipherWord)                 │
│ Steps 6–10:  Linguistic Morphology (Ktiv Male/Kaser, Qeri/Ketiv)                       │
│ Steps 11–18: Matrix Optics & Topology (Rashei/Sofei, Toroidal wrap, D4 Dihedral)      │
│ Steps 19–25: Cryptanalytic Profiling (Frequency Chi-Sq, IoC, Kasiski, Autocorrelation) │
│ Steps 26–30: Key Recovery (Turing Crib Dragging, Implied Key Regularity)               │
│ Steps 31–40: Historical Cipher Paradigms 1–8 (Monoalphabetic through Hermetic Grids)   │
│ Steps 41–45: Filtration & Discovery (Soundex, Negative Sieve, Positive Patterns)       │
│                                                                                        │
│ Steps 46–50: Persistence, Export & Unified SDK Client                                  │
│   ├── Step 46: Branching Hypothesis Tree (fork/checkout DAG) ◄── [THIS COMPONENT]     │
│   ├── Step 47: Frobenius Velocity & Convergence Tracking                               │
│   ├── Step 48: Executable Deciphering Recipes (JSON Workflows)                         │
│   ├── Step 49: Fractal Visualizers & Standalone Window Launcher                        │
│   └── Step 50: Unified Master CipherSDK Client (cyphersdk)                             │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   └── Any matrix transformation (Shift, Rotation, Permutation, Decimation)             │
│ Downstream Consumers:                                                                  │
│   ├── In-Memory History Repo (`Ref`-backed event store)                                │
│   ├── LibSQL Persistent Repository (SQLite DAG persistence)                            │
│   └── Unified CipherSDK (`cipher.fork()`, `cipher.checkout()`)                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

`BranchingHistoryEngine` provides Git-like directed acyclic graph (DAG) version control semantics over transformation states. When deciphering ambiguous ciphertext, cryptanalysts can branch alternative deciphering hypotheses (e.g. testing Atbash vs. Caesar shift 3) simultaneously without cross-branch pollution.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { BranchingHistoryEngine, type TransformationEventRecord } from "@geometry/matrix-sdk";

// 1. Flexible Construction & Default Initialization
const engine = new BranchingHistoryEngine({ cipherId: "isaiah-scroll-01" });
console.log(engine.currentBranch); // "main"
console.log(engine.head); // null (clean initial state)

// 2. Recording Transformations on Active Branch
const rootEvent = engine.recordTransformation({
  stateId: "state-001",
  scopeType: "matrix",
  transformationName: "atbashSubstitution",
  matrixPayload: [
    [21, 20, 19],
    [18, 17, 16],
  ],
  metadata: { key: "atbash", alphabet: "hebrew-22" },
});

// 3. Git-Like Branching (fork & checkout)
engine.fork("hypothesis-caesar"); // forks from current head on "main"
engine.checkout("hypothesis-caesar"); // switches active timeline
console.log(engine.currentBranch); // "hypothesis-caesar"

// 4. Divergent Workflows Without State Leaks
engine.recordTransformation({
  stateId: "state-002-caesar",
  scopeType: "matrix",
  transformationName: "caesarShift",
  matrixPayload: [
    [1, 2, 3],
    [4, 5, 6],
  ],
  metadata: { shift: 3 },
});

// Checkout back to main
engine.checkout("main");
const mainHistory = engine.getBranchHistory(); // only contains rootEvent
const caesarHistory = engine.getBranchHistory("hypothesis-caesar"); // contains rootEvent + caesarEvent

// 5. Native Iterable Ergonomics & Diagnostics
for (const branch of engine) {
  console.log(`Branch: ${branch.name}, Events: ${branch.eventCount}`);
}

console.log(engine.toString()); // "BranchingHistoryEngine(cipher: isaiah-scroll-01, active: main, branches: 2)"
console.log(engine.toDebugTable()); // Formatted ASCII DAG representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `branching-history.types.ts` and `branching-history.ts` must be decorated with comprehensive TSDoc comments containing:
- Mathematical DAG structure ($G = (V, E)$ where vertices are transformation events and edges denote parent-child ancestry).
- Algorithmic complexity ($O(1)$ for fork/checkout/record, $O(d)$ where $d$ is branch depth for history traversal).
- Parameter descriptions and return value guarantees.
- Safe Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`branching-history.types.ts`)

```typescript
import { Schema } from "effect";

/**
 * Thrown when attempting to checkout or query a branch that does not exist in the DAG.
 */
export class BranchNotFoundError extends Schema.TaggedError<BranchNotFoundError>()(
  "BranchNotFoundError",
  {
    branchName: Schema.String,
    message: Schema.String,
  }
) {}

/**
 * Thrown when attempting to fork a branch name that already exists.
 */
export class BranchAlreadyExistsError extends Schema.TaggedError<BranchAlreadyExistsError>()(
  "BranchAlreadyExistsError",
  {
    branchName: Schema.String,
    message: Schema.String,
  }
) {}

/**
 * Immutable historical record of a single matrix or text transformation step.
 */
export interface TransformationEventRecord {
  /** Unique UUID identifier of the event. */
  readonly id: string;
  /** Identifier of the cipher artifact under analysis. */
  readonly cipherId: string;
  /** Name of the branch to which this event belongs. */
  readonly branchName: string;
  /** UUID of the parent event in the DAG, or null for root event. */
  readonly parentEventId: string | null;
  /** Unique hash or identifier of the resulting matrix state. */
  readonly stateId: string;
  /** Monotonically increasing sequence number within the branch. */
  readonly sequenceNumber: number;
  /** Scope of transformation: matrix, phrase, or word. */
  readonly scopeType: "matrix" | "phrase" | "word";
  /** Descriptive name of the cryptographic operation executed. */
  readonly transformationName: string;
  /** Snapshot of the 2D matrix state in Ring Z/22Z. */
  readonly matrixPayload: readonly (readonly number[])[];
  /** Arbitrary cryptographic parameters, keys, and metrics. */
  readonly metadata: Readonly<Record<string, unknown>>;
  /** Timestamp when the transformation was recorded. */
  readonly createdAt: Date;
}

/**
 * Summary descriptor of a branch in the hypothesis tree.
 */
export interface BranchInfo {
  /** Name of the branch (e.g. "main", "hypothesis-atbash"). */
  readonly name: string;
  /** Event ID of the current head of the branch, or null if empty. */
  readonly headEventId: string | null;
  /** Event ID of the root commit of this branch. */
  readonly rootEventId: string | null;
  /** Branch creation timestamp. */
  readonly createdAt: Date;
  /** Total number of transformation events on this branch lineage. */
  readonly eventCount: number;
}

/**
 * Configuration options for initializing a BranchingHistoryEngine.
 */
export interface BranchingHistoryEngineOptions {
  /** Identifier of the cipher artifact. */
  readonly cipherId: string;
  /** Optional initial branch name (defaults to "main"). */
  readonly initialBranchName?: string;
}

/**
 * Public interface defining the complete contract of the BranchingHistoryEngine domain entity.
 */
export interface BranchingHistoryEngineInterface extends Iterable<BranchInfo> {
  /** Identifier of the cipher artifact under analysis. */
  readonly cipherId: string;
  /** Currently active branch name. */
  readonly currentBranch: string;
  /** Head event of the currently active branch, or null if empty. */
  readonly head: TransformationEventRecord | null;
  /** Total number of active branches. */
  readonly branchCount: number;

  /**
   * Returns metadata for all registered branches.
   */
  listBranches(): readonly BranchInfo[];

  /**
   * Forks a new hypothesis branch originating from the current head of the active branch.
   */
  fork(branchName: string): BranchInfo;

  /**
   * Switches active branch context to the target branch.
   */
  checkout(branchName: string): void;

  /**
   * Appends an immutable transformation event to the currently active branch.
   */
  recordTransformation(
    event: Omit<TransformationEventRecord, "id" | "sequenceNumber" | "createdAt" | "branchName" | "parentEventId" | "cipherId">
  ): TransformationEventRecord;

  /**
   * Reconstructs the complete chronological chain of transformations from the root to the specified branch head.
   */
  getBranchHistory(branchName?: string): readonly TransformationEventRecord[];

  /**
   * Retrieves the head event of the specified branch (defaults to active branch).
   */
  getHead(branchName?: string): TransformationEventRecord | null;

  /**
   * Formats the engine as a clean diagnostic string.
   */
  toString(): string;

  /**
   * Returns an ASCII DAG diagnostic table.
   */
  toDebugTable(): string;
}
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **Deep Immutability**: All returned event records and matrix payloads are frozen with `Object.freeze()`.
4. **Safe Ring Modulo Arithmetic**: All matrix payloads respect Hebrew alphabet boundary:
   $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
5. **Deterministic DAG Lineage**: Traversing parent links must never loop and must deterministically terminate at root.

---

## 6. Exact File Paths
- Target Component Directory: `src/temporal/branching-history/`
  - Types: `src/temporal/branching-history/branching-history.types.ts`
  - Tests: `src/temporal/branching-history/branching-history.test.ts`
  - Pure Implementation: `src/temporal/branching-history/branching-history.ts`
  - Barrel Export: `src/temporal/branching-history/index.ts`
- Neighboring References:
  - `src/temporal/frobenius-norm/frobenius-norm.types.ts`
  - `src/domain/errors/index.ts`
