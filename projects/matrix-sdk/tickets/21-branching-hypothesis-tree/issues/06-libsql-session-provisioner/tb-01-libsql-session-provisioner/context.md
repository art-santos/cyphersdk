# Pre-Compiled Zero-Discovery Context: TB-122 Dynamic LibSQL Session Provisioner Quad

- **Target Workspace**: `@geometry/matrix-sdk` (`src/temporal/libsql-session-provisioner/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `LibSqlSessionProvisioner` operates at **Step 46 (Persistence & Export: Dynamic Session Provisioning & Database Bootstrapping)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE LibSqlSessionProvisioner SITS                 │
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
│   ├── Step 46: Dynamic Session Provisioner (Isolated SQLite) ◄── [THIS COMPONENT]     │
│   ├── Step 47: Frobenius Velocity & Convergence Tracking                               │
│   ├── Step 48: Executable Deciphering Recipes (JSON Workflows)                         │
│   ├── Step 49: Fractal Visualizers & Standalone Window Launcher                        │
│   └── Step 50: Unified Master CipherSDK Client (cyphersdk)                             │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   └── Prisma Schema DDL Statements (`SQLITE_MIGRATION_DDL`)                            │
│ Downstream Consumers:                                                                  │
│   ├── PrismaHistoryRepo (consumes provisioned LibSQL Client instance)                  │
│   └── Unified CipherSDK Client (`CipherSDK.openSession({ cipherId })`)                │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

The dynamic session provisioner manages SQLite database lifecycles. It provides strict filesystem isolation by allocating distinct database files per cipher artifact (e.g. `./data/ciphers/cipher-qumran.db`), automatically bootstrapping tables and indices without manual migration scripts, and managing safe shutdown handles.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  provisionLibSqlSession,
  type LibSqlSession,
  type SessionProvisionOptions,
} from "@geometry/matrix-sdk";

// 1. Dynamic File-Backed Session Provisioning
const session: LibSqlSession = await provisionLibSqlSession({
  cipherId: "isaiah-scroll-44",
  baseDir: "./data/ciphers",
});

console.log(session.cipherId); // "isaiah-scroll-44"
console.log(session.dbPath); // "./data/ciphers/cipher-isaiah-scroll-44.db"
console.log(session.isInMemory); // false

// Execute queries directly against provisioned client
const result = await session.client.execute("SELECT count(*) as count FROM transformation_events");
console.log(result.rows[0]?.count); // 0 (tables ready immediately)

// 2. Ephemeral In-Memory Session for Fast Testing
const memSession = await provisionLibSqlSession({
  cipherId: "test-cipher",
  inMemory: true,
});
console.log(memSession.isInMemory); // true

// 3. Resource Cleanup
await session.close();
await memSession.close();
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and function in `libsql-session-provisioner.types.ts` and `libsql-session-provisioner.ts` must be decorated with comprehensive TSDoc comments containing:
- Mathematical DAG structure ($G = (V, E)$ persistence).
- Safe Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- Algorithmic complexity ($O(1)$ database file initialization and connection pooling).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`libsql-session-provisioner.types.ts`)

```typescript
import { Schema } from "effect";
import type { Client } from "@libsql/client";

/**
 * Thrown when session database provisioning or DDL execution fails.
 */
export class SessionProvisionError extends Schema.TaggedError<SessionProvisionError>()(
  "SessionProvisionError",
  {
    cipherId: Schema.String,
    message: Schema.String,
    cause: Schema.optional(Schema.Unknown),
  }
) {}

/**
 * Configuration options for provisioning a LibSQL session.
 */
export interface SessionProvisionOptions {
  /** Identifier of the cipher artifact under analysis. */
  readonly cipherId: string;
  /** Directory path where database files are stored (default: "./data/ciphers"). */
  readonly baseDir?: string;
  /** If true, provisions an in-memory SQLite database (default: false). */
  readonly inMemory?: boolean;
}

/**
 * Handle representing an active, provisioned LibSQL database session.
 */
export interface LibSqlSession {
  /** Identifier of the cipher artifact. */
  readonly cipherId: string;
  /** Filesystem path or in-memory URI of the SQLite database. */
  readonly dbPath: string;
  /** True if session is running purely in memory. */
  readonly isInMemory: boolean;
  /** Active LibSQL client ready for queries. */
  readonly client: Client;
  /** Shuts down the client connection and flushes write buffers. */
  readonly close: () => Promise<void>;
}

/**
 * Dynamic session provisioning function type.
 */
export type ProvisionLibSqlSessionFn = (
  options: SessionProvisionOptions
) => Promise<LibSqlSession>;
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **100% Offline**: Zero external network or daemon requirements.
4. **Idempotent Directory Creation**: Directory `./data/ciphers` must be created automatically (`mkdir -p`) if absent.
5. **Clean Resource Teardown**: `close()` must release connection handles without hanging processes.

---

## 6. Exact File Paths
- Target Component Directory: `src/temporal/libsql-session-provisioner/`
  - Types: `src/temporal/libsql-session-provisioner/libsql-session-provisioner.types.ts`
  - Tests: `src/temporal/libsql-session-provisioner/libsql-session-provisioner.test.ts`
  - Pure Implementation: `src/temporal/libsql-session-provisioner/libsql-session-provisioner.ts`
  - Barrel Export: `src/temporal/libsql-session-provisioner/index.ts`
- Neighboring References:
  - `src/temporal/prisma-schema/prisma-schema.types.ts`
  - `src/temporal/prisma-history-repo/prisma-history-repo.types.ts`
