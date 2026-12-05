# Pre-Compiled Zero-Discovery Context: TB-121 LibSQL / Prisma Persistent History Repository Quad

- **Target Workspace**: `@geometry/matrix-sdk` (`src/temporal/prisma-history-repo/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `PrismaHistoryRepo` operates at **Step 46 (Persistence & Export: Persistent SQLite / LibSQL History Layer)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE PrismaHistoryRepo SITS                        │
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
│   ├── Step 46: Branching Hypothesis Tree (Persistent SQLite) ◄── [THIS COMPONENT]     │
│   ├── Step 47: Frobenius Velocity & Convergence Tracking                               │
│   ├── Step 48: Executable Deciphering Recipes (JSON Workflows)                         │
│   ├── Step 49: Fractal Visualizers & Standalone Window Launcher                        │
│   └── Step 50: Unified Master CipherSDK Client (cyphersdk)                             │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   ├── BranchingHistoryEngine / Cipher Pipeline Transformations                         │
│   └── Prisma Schema DTO Definitions (`TransformationEventDto`)                         │
│ Downstream Consumers:                                                                  │
│   ├── Unified CipherSDK Persistent Session Mode                                        │
│   ├── Offline Research Audit Logs & Checkpoint Resumption                              │
│   └── LibSqlSessionProvisioner                                                         │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

`PrismaHistoryRepo` implements the `HistoryRepo` Effect-TS service backed by embedded LibSQL SQLite (`@libsql/client`). It serializes matrix transformations in Ring $\mathbb{Z}/22\mathbb{Z}$ to relational tables, performs indexed DAG parent walks, and ensures persistent investigation sessions survive application shutdowns without external database server daemons.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { Effect, Layer } from "effect";
import {
  HistoryRepo,
  createPrismaHistoryRepoLayer,
  type TransformationEventRecord,
} from "@geometry/matrix-sdk";

// 1. Configure Persistent SQLite Layer (File or In-Memory)
const PersistentLayer = createPrismaHistoryRepoLayer({
  databaseUrl: "file:./data/ciphers/cipher-enoch-01.db", // or "file::memory:?cache=shared"
});

// 2. Execute Cryptanalysis Pipeline Against Persistent SQLite
const program = Effect.gen(function* () {
  const repo = yield* HistoryRepo;

  // Persist event to SQLite
  const event = yield* repo.recordEvent({
    cipherId: "cipher-enoch-01",
    branchName: "main",
    stateId: "st-albam-root",
    scopeType: "matrix",
    transformationName: "albamReciprocalSubstitution",
    matrixPayload: [
      [11, 12, 13],
      [14, 15, 16],
    ],
    metadata: { paradigm: 1, key: "albam" },
  });

  // Query SQLite indexed branch history
  const history = yield* repo.getEventsByBranch("main");
  console.log(`Persisted events: ${history.length}`);

  return event;
});

const savedRecord = await Effect.runPromise(
  program.pipe(Effect.provide(PersistentLayer))
);
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and function in `prisma-history-repo.types.ts` and `prisma-history-repo.ts` must be decorated with comprehensive TSDoc comments containing:
- Mathematical DAG structure ($G = (V, E)$ stored via relational rows and indices).
- Safe Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- Algorithmic complexity ($O(1)$ indexed write, $O(d)$ indexed query across sequence numbers).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`prisma-history-repo.types.ts`)

```typescript
import { Context, Effect, Layer, Option, Schema } from "effect";
import type { HistoryRepoService, HistoryRepoError } from "../in-memory-history-repo/in-memory-history-repo.types.js";
import type { TransformationEventRecord, BranchInfo } from "../branching-history/branching-history.types.js";

/**
 * Thrown when persistent database I/O fails.
 */
export class PersistenceStorageError extends Schema.TaggedError<PersistenceStorageError>()(
  "PersistenceStorageError",
  {
    operation: Schema.String,
    message: Schema.String,
    cause: Schema.optional(Schema.Unknown),
  }
) {}

/**
 * Configuration options for persistent LibSQL / SQLite repository.
 */
export interface PrismaHistoryRepoConfig {
  /** Database URL: "file:./data/ciphers/cipher-01.db" or "file::memory:?cache=shared". */
  readonly databaseUrl: string;
  /** Optional custom cipher identifier scope. */
  readonly cipherId?: string;
}

/**
 * Factory function creating a Layer providing HistoryRepo backed by LibSQL SQLite.
 */
export type CreatePrismaHistoryRepoLayerFn = (
  config: PrismaHistoryRepoConfig
) => Layer.Layer<import("../in-memory-history-repo/in-memory-history-repo.types.js").HistoryRepo>;
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **100% Offline**: Requires zero remote database connections; operates entirely on local embedded SQLite via `@libsql/client`.
4. **Effect Error Channel**: All SQLite errors caught and mapped to `HistoryRepoError` or `PersistenceStorageError`.
5. **Deep Freezing**: All retrieved records and matrix arrays are frozen with `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `src/temporal/prisma-history-repo/`
  - Types: `src/temporal/prisma-history-repo/prisma-history-repo.types.ts`
  - Tests: `src/temporal/prisma-history-repo/prisma-history-repo.test.ts`
  - Pure Implementation: `src/temporal/prisma-history-repo/prisma-history-repo.ts`
  - Barrel Export: `src/temporal/prisma-history-repo/index.ts`
- Neighboring References:
  - `src/temporal/in-memory-history-repo/in-memory-history-repo.types.ts`
  - `src/temporal/prisma-schema/prisma-schema.types.ts`
