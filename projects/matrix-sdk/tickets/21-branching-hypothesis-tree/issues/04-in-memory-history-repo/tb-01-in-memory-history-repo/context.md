# Pre-Compiled Zero-Discovery Context: TB-120 In-Memory History Repository Quad with Atomic Ref

- **Target Workspace**: `@geometry/matrix-sdk` (`src/temporal/in-memory-history-repo/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `InMemoryHistoryRepo` operates at **Step 46 (Persistence & Export: In-Memory Event Sourcing Layer)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE InMemoryHistoryRepo SITS                      │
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
│   ├── Step 46: Branching Hypothesis Tree (In-Memory Repo) ◄── [THIS COMPONENT]        │
│   ├── Step 47: Frobenius Velocity & Convergence Tracking                               │
│   ├── Step 48: Executable Deciphering Recipes (JSON Workflows)                         │
│   ├── Step 49: Fractal Visualizers & Standalone Window Launcher                        │
│   └── Step 50: Unified Master CipherSDK Client (cyphersdk)                             │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   └── BranchingHistoryEngine / Cipher Pipeline Transformations                         │
│ Downstream Consumers:                                                                  │
│   ├── Unified CipherSDK In-Memory Runtime Mode                                         │
│   ├── Parallel Monte Carlo Hypothesis Search Loops                                     │
│   └── Recipe Pipeline Executor (ephemeral validation runs)                             │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

The in-memory history repository provides an Effect-TS `Context.Tag` and `Layer` backed by an atomic `Ref`. It guarantees high-performance, non-blocking event-sourcing with discrete branch heads, deterministic history replay, and zero filesystem I/O overhead for ephemeral testing and automated parameter searches.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { Effect, Layer } from "effect";
import {
  HistoryRepo,
  InMemoryHistoryRepoLive,
  type TransformationEventRecord,
} from "@geometry/matrix-sdk";

// 1. Composing with Effect Pipeline
const program = Effect.gen(function* () {
  const repo = yield* HistoryRepo;

  // Record root event
  const root = yield* repo.recordEvent({
    cipherId: "isaiah-scroll",
    branchName: "main",
    stateId: "s0",
    scopeType: "matrix",
    transformationName: "caesarShift",
    matrixPayload: [[1, 2], [3, 4]],
    metadata: { shift: 3 },
  });

  // Create isolated branch from main head
  const branchInfo = yield* repo.createBranch("hypothesis-rotary", "main");

  // Record event on new branch
  yield* repo.recordEvent({
    cipherId: "isaiah-scroll",
    branchName: "hypothesis-rotary",
    stateId: "s1-rotary",
    scopeType: "matrix",
    transformationName: "turningGrille",
    matrixPayload: [[5, 6], [7, 8]],
    metadata: { angle: 90 },
  });

  // Query isolated branch history
  const rotaryEvents = yield* repo.getEventsByBranch("hypothesis-rotary");
  const headEvent = yield* repo.getHead("hypothesis-rotary");

  return { root, rotaryEvents, headEvent };
});

// Run with InMemory Layer
const result = await Effect.runPromise(
  program.pipe(Effect.provide(InMemoryHistoryRepoLive))
);
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and function in `in-memory-history-repo.types.ts` and `in-memory-history-repo.ts` must be decorated with comprehensive TSDoc comments containing:
- Mathematical state transition model ($\sigma_{t+1} = \delta(\sigma_t, e_t)$ via atomic `Ref`).
- Safe Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- Algorithmic complexity ($O(1)$ event recording, $O(d)$ branch history traversal).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`in-memory-history-repo.types.ts`)

```typescript
import { Context, Effect, Layer, Option, Ref, Schema } from "effect";
import type { TransformationEventRecord, BranchInfo } from "../branching-history/branching-history.types.js";

/**
 * Thrown when an in-memory repository operation fails.
 */
export class HistoryRepoError extends Schema.TaggedError<HistoryRepoError>()(
  "HistoryRepoError",
  {
    operation: Schema.String,
    message: Schema.String,
    cause: Schema.optional(Schema.Unknown),
  }
) {}

/**
 * Internal state maintained inside the atomic Ref.
 */
export interface HistoryRepoState {
  readonly branches: ReadonlyMap<string, BranchInfo>;
  readonly events: ReadonlyMap<string, TransformationEventRecord>;
  readonly branchEvents: ReadonlyMap<string, readonly string[]>;
}

/**
 * Service contract for the HistoryRepo Effect-TS service.
 */
export interface HistoryRepoService {
  /**
   * Records an event onto the target branch, assigning monotonic sequence number and UUID.
   */
  readonly recordEvent: (
    event: Omit<TransformationEventRecord, "id" | "sequenceNumber" | "createdAt">
  ) => Effect.Effect<TransformationEventRecord, HistoryRepoError>;

  /**
   * Creates a new branch pointing to the head of the origin branch (defaults to active or "main").
   */
  readonly createBranch: (
    branchName: string,
    fromBranch?: string
  ) => Effect.Effect<BranchInfo, HistoryRepoError>;

  /**
   * Retrieves all chronological events belonging to the branch DAG lineage.
   */
  readonly getEventsByBranch: (
    branchName: string
  ) => Effect.Effect<readonly TransformationEventRecord[], HistoryRepoError>;

  /**
   * Retrieves the latest event on the specified branch, or Option.none() if empty.
   */
  readonly getHead: (
    branchName: string
  ) => Effect.Effect<Option.Option<TransformationEventRecord>, HistoryRepoError>;

  /**
   * Lists all branches registered in the repository.
   */
  readonly listBranches: () => Effect.Effect<readonly BranchInfo[], HistoryRepoError>;
}

/**
 * Context Tag identifier for HistoryRepo.
 */
export class HistoryRepo extends Context.Tag("HistoryRepo")<HistoryRepo, HistoryRepoService>() {}
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **Atomic State Updates**: All mutations must occur via `Ref.modify` or `Ref.updateAndGet` to ensure atomic linearizability.
4. **Effect Error Channel**: All operational failures must be typed in the Effect error channel with `HistoryRepoError`.
5. **Deep Immutability**: All returned structures are frozen with `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `src/temporal/in-memory-history-repo/`
  - Types: `src/temporal/in-memory-history-repo/in-memory-history-repo.types.ts`
  - Tests: `src/temporal/in-memory-history-repo/in-memory-history-repo.test.ts`
  - Pure Implementation: `src/temporal/in-memory-history-repo/in-memory-history-repo.ts`
  - Barrel Export: `src/temporal/in-memory-history-repo/index.ts`
- Neighboring References:
  - `src/temporal/branching-history/branching-history.types.ts`
