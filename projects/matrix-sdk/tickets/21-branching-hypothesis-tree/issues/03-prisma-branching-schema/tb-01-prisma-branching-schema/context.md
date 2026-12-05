# Pre-Compiled Zero-Discovery Context: TB-119 Prisma Transformation Event Schema Modeling

- **Target Workspace**: `@geometry/matrix-sdk` (`src/temporal/prisma-schema/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Prisma Schema Modeling operates at **Step 46 (Persistence & Export: Relational Schema Modeling for Branching Tree)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE Prisma Schema Modeling SITS                  │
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
│   ├── Step 46: Branching Hypothesis Tree (Relational Schema) ◄── [THIS COMPONENT]     │
│   ├── Step 47: Frobenius Velocity & Convergence Tracking                               │
│   ├── Step 48: Executable Deciphering Recipes (JSON Workflows)                         │
│   ├── Step 49: Fractal Visualizers & Standalone Window Launcher                        │
│   └── Step 50: Unified Master CipherSDK Client (cyphersdk)                             │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   └── BranchingHistoryEngine DAG specifications                                        │
│ Downstream Consumers:                                                                  │
│   ├── PrismaHistoryRepo (persistent SQLite queries)                                    │
│   ├── LibSqlSessionProvisioner (auto-DDL database bootstrap)                           │
│   └── Unified CipherSDK Session Manager                                                │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

The relational schema formalizes persistent DAG event sourcing. Each record preserves the snapshot of a matrix transformation in the 22-letter Hebrew alphabet Ring $\mathbb{Z}/22\mathbb{Z}$, with self-referential parent links (`parentEventId`) that enable instantaneous reconstitution of any historical branch timeline.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  parseTransformationEventDto,
  serializeTransformationEventRecord,
  type TransformationEventDto,
  type TransformationEventRecord,
} from "@geometry/matrix-sdk";

// 1. Validating and Parsing Raw Database Rows
const rawRow = {
  id: "evt-01",
  cipherId: "qumran-scroll-07",
  branchName: "main",
  parentEventId: null,
  stateId: "st-001",
  sequenceNumber: 0,
  scopeType: "matrix",
  transformationName: "turningGrilleMaskRotation",
  matrixPayload: JSON.stringify([
    [1, 2, 3],
    [4, 5, 6],
  ]),
  metadata: JSON.stringify({ angle: 90 }),
  createdAt: new Date().toISOString(),
};

// Parse into strongly-typed domain record
const record: TransformationEventRecord = parseTransformationEventDto(rawRow);
console.log(record.transformationName); // "turningGrilleMaskRotation"
console.log(record.matrixPayload[0]); // readonly [1, 2, 3]

// 2. Serializing Domain Record to Database Row DTO
const dto: TransformationEventDto = serializeTransformationEventRecord(record);
console.log(typeof dto.matrixPayload); // "string" (JSON)
console.log(typeof dto.metadata); // "string" (JSON)

// 3. Schema DDL Inspection & DevEx Helpers
import { PRISMA_SCHEMA_DEFINITIONS, SQLITE_MIGRATION_DDL } from "@geometry/matrix-sdk";
console.log(SQLITE_MIGRATION_DDL.length > 0); // true (ready for LibSQL execution)
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and function in `prisma-schema.types.ts` and `prisma-schema.ts` must be decorated with comprehensive TSDoc comments containing:
- Mathematical DAG structure ($G = (V, E)$ with relational foreign keys).
- Safe Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- Algorithmic complexity ($O(1)$ for row serialization/parsing, $O(m \times n)$ for matrix payload extraction).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`prisma-schema.types.ts`)

```typescript
import { Schema } from "effect";

/**
 * Thrown when database payload contains invalid JSON or schema violations.
 */
export class SchemaValidationError extends Schema.TaggedError<SchemaValidationError>()(
  "SchemaValidationError",
  {
    field: Schema.String,
    message: Schema.String,
    rawPayload: Schema.optional(Schema.Unknown),
  }
) {}

/**
 * Raw database DTO representing a transformation event row in SQLite.
 */
export interface TransformationEventDto {
  readonly id: string;
  readonly cipherId: string;
  readonly branchName: string;
  readonly parentEventId: string | null;
  readonly stateId: string;
  readonly sequenceNumber: number;
  readonly scopeType: string;
  readonly transformationName: string;
  readonly matrixPayload: string; // JSON serialized string
  readonly metadata: string; // JSON serialized string
  readonly createdAt: string | Date;
}

/**
 * Raw database DTO representing a branch row in SQLite.
 */
export interface BranchDto {
  readonly id: string;
  readonly cipherId: string;
  readonly name: string;
  readonly headEventId: string | null;
  readonly createdAt: string | Date;
}

/**
 * Parsed domain transformation event record.
 */
export interface TransformationEventRecord {
  readonly id: string;
  readonly cipherId: string;
  readonly branchName: string;
  readonly parentEventId: string | null;
  readonly stateId: string;
  readonly sequenceNumber: number;
  readonly scopeType: "matrix" | "phrase" | "word";
  readonly transformationName: string;
  readonly matrixPayload: readonly (readonly number[])[];
  readonly metadata: Readonly<Record<string, unknown>>;
  readonly createdAt: Date;
}

/**
 * Parsed domain branch descriptor.
 */
export interface BranchRecord {
  readonly id: string;
  readonly cipherId: string;
  readonly name: string;
  readonly headEventId: string | null;
  readonly createdAt: Date;
}

/**
 * Converts a raw DTO into a strongly typed domain record.
 */
export type ParseTransformationEventDtoFn = (
  dto: TransformationEventDto
) => TransformationEventRecord;

/**
 * Serializes a domain record into a database-ready DTO.
 */
export type SerializeTransformationEventRecordFn = (
  record: TransformationEventRecord
) => TransformationEventDto;
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **Offline Invariant**: Must run 100% offline using local SQLite (`file:./data/...` or `file::memory:`).
4. **Relational Integrity**: `parentEventId` self-relation on `TransformationEventRecord` ensures foreign key validation.
5. **Payload Freezing**: Parsed matrix payloads are frozen with `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `src/temporal/prisma-schema/`
  - Types: `src/temporal/prisma-schema/prisma-schema.types.ts`
  - Tests: `src/temporal/prisma-schema/prisma-schema.test.ts`
  - Pure Implementation: `src/temporal/prisma-schema/prisma-schema.ts`
  - Barrel Export: `src/temporal/prisma-schema/index.ts`
- Target Database Schema: `prisma/schema.prisma`
- Neighboring References:
  - `src/temporal/branching-history/branching-history.types.ts`
