import {
  SchemaValidationError,
  type BranchDto,
  type BranchRecord,
  type ParseBranchDtoFn,
  type ParseTransformationEventDtoFn,
  type SerializeBranchRecordFn,
  type SerializeTransformationEventRecordFn,
  type TransformationEventDto,
  type TransformationEventRecord,
} from "./prisma-schema.types.ts";

/**
 * SQLite DDL statements defining the relational persistence tables and composite indexes
 * for the branching hypothesis tree event sourcing engine.
 *
 * Mathematical & Relational Invariants:
 * - Direct DAG foreign key: `TransformationEventRecord.parentEventId` references `TransformationEventRecord(id)`
 *   maintaining the causal event hierarchy $G = (V, E)$ with nullable roots $\text{parent}(v_{\text{root}}) = \text{null}$.
 * - Branch Pointer foreign key: `BranchRecord.headEventId` references the active head vertex $\text{head}(B) \in V$.
 * - Composite Indexing: Efficient range traversals for $(cipherId, branchName)$ and $(cipherId, sequenceNumber)$.
 */
export const SQLITE_MIGRATION_DDL: string = `
CREATE TABLE IF NOT EXISTS TransformationEventRecord (
  id TEXT PRIMARY KEY,
  cipherId TEXT NOT NULL,
  branchName TEXT NOT NULL,
  parentEventId TEXT,
  stateId TEXT NOT NULL,
  sequenceNumber INTEGER NOT NULL,
  scopeType TEXT NOT NULL,
  transformationName TEXT NOT NULL,
  matrixPayload TEXT NOT NULL,
  metadata TEXT NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (parentEventId) REFERENCES TransformationEventRecord(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_trans_event_cipher_branch ON TransformationEventRecord(cipherId, branchName);
CREATE INDEX IF NOT EXISTS idx_trans_event_cipher_seq ON TransformationEventRecord(cipherId, sequenceNumber);
CREATE INDEX IF NOT EXISTS idx_trans_event_parent ON TransformationEventRecord(parentEventId);

CREATE TABLE IF NOT EXISTS BranchRecord (
  id TEXT PRIMARY KEY,
  cipherId TEXT NOT NULL,
  name TEXT NOT NULL,
  headEventId TEXT,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (headEventId) REFERENCES TransformationEventRecord(id) ON DELETE SET NULL,
  UNIQUE (cipherId, name)
);

CREATE INDEX IF NOT EXISTS idx_branch_cipher ON BranchRecord(cipherId);
`.trim();

/**
 * Prisma schema canonical definition string matching `prisma/schema.prisma`.
 * Formulates the SQLite schema for downstream tooling and in-memory inspection.
 */
export const PRISMA_SCHEMA_DEFINITIONS: string = `
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model TransformationEventRecord {
  id                 String                      @id @default(uuid())
  cipherId           String
  branchName         String
  parentEventId      String?
  stateId            String
  sequenceNumber     Int
  scopeType          String
  transformationName String
  matrixPayload      String
  metadata           String
  createdAt          DateTime                    @default(now())

  parentEvent        TransformationEventRecord?  @relation("TransformationEventHierarchy", fields: [parentEventId], references: [id], onDelete: SetNull)
  childEvents        TransformationEventRecord[] @relation("TransformationEventHierarchy")

  @@index([cipherId, branchName])
  @@index([cipherId, sequenceNumber])
  @@index([parentEventId])
}

model BranchRecord {
  id          String   @id @default(uuid())
  cipherId    String
  name        String
  headEventId String?
  createdAt   DateTime @default(now())

  @@unique([cipherId, name])
  @@index([cipherId])
}
`.trim();

/**
 * Canonical modulo reduction over the 22-letter Hebrew alphabet ring $\mathbb{Z}/22\mathbb{Z}$.
 * Ensures that all numerical residues remain bounded in $[0, 21]$.
 *
 * Mathematical Definition:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * @param n Any integer coordinate or scalar value.
 * @returns Bounded residue in $\{0, 1, \dots, 21\}$.
 */
export function mod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Parses a raw database DTO row from SQLite into a strongly typed, deeply frozen domain `TransformationEventRecord`.
 *
 * Mathematical & DAG Semantics:
 * Reconstitutes the event vertex $v \in V$ from its serialized projection.
 * Validates that `matrixPayload` contains a 2D numerical array in Ring $\mathbb{Z}/22\mathbb{Z}$
 * and that `metadata` is a valid structured key-value mapping.
 *
 * Algorithmic Complexity:
 * $O(r \times c + k)$ where $r \times c$ is the matrix dimension and $k$ is the number of metadata fields.
 *
 * @param dto Raw SQLite database row DTO.
 * @throws {SchemaValidationError} When JSON deserialization fails or structure violates domain constraints.
 * @returns Fully frozen domain transformation event record.
 *
 * @example
 * ```typescript
 * const dto: TransformationEventDto = {
 *   id: "evt-01",
 *   cipherId: "qumran-scroll-07",
 *   branchName: "main",
 *   parentEventId: null,
 *   stateId: "st-001",
 *   sequenceNumber: 0,
 *   scopeType: "matrix",
 *   transformationName: "turningGrilleMaskRotation",
 *   matrixPayload: JSON.stringify([[1, 2], [3, 4]]),
 *   metadata: JSON.stringify({ angle: 90 }),
 *   createdAt: "2026-09-18T00:00:00.000Z",
 * };
 *
 * const record = parseTransformationEventDto(dto);
 * console.log(record.transformationName); // "turningGrilleMaskRotation"
 * console.log(record.matrixPayload[0]); // [1, 2]
 * ```
 */
export const parseTransformationEventDto: ParseTransformationEventDtoFn = (
  dto: TransformationEventDto
): TransformationEventRecord => {
  // Validate scopeType
  if (
    dto.scopeType !== "matrix" &&
    dto.scopeType !== "phrase" &&
    dto.scopeType !== "word"
  ) {
    throw new SchemaValidationError({
      field: "scopeType",
      message: `Invalid scopeType: expected "matrix" | "phrase" | "word", received "${dto.scopeType}"`,
      rawPayload: dto.scopeType,
    });
  }

  // Parse matrixPayload JSON
  let rawMatrix: unknown;
  try {
    rawMatrix = JSON.parse(dto.matrixPayload);
  } catch (err) {
    throw new SchemaValidationError({
      field: "matrixPayload",
      message: `Failed to parse matrixPayload JSON: ${err instanceof Error ? err.message : String(err)}`,
      rawPayload: dto.matrixPayload,
    });
  }

  // Validate matrix 2D array structure
  if (!Array.isArray(rawMatrix)) {
    throw new SchemaValidationError({
      field: "matrixPayload",
      message: "Matrix payload must be a 2D array of numbers",
      rawPayload: rawMatrix,
    });
  }

  for (let rowIndex = 0; rowIndex < rawMatrix.length; rowIndex += 1) {
    const row = rawMatrix[rowIndex];
    if (!Array.isArray(row)) {
      throw new SchemaValidationError({
        field: "matrixPayload",
        message: `Row at index ${rowIndex} must be an array of numbers`,
        rawPayload: rawMatrix,
      });
    }
    for (let colIndex = 0; colIndex < row.length; colIndex += 1) {
      const cell = row[colIndex];
      if (typeof cell !== "number" || Number.isNaN(cell)) {
        throw new SchemaValidationError({
          field: "matrixPayload",
          message: `Matrix element at [${rowIndex}, ${colIndex}] must be a valid number, received ${String(cell)}`,
          rawPayload: rawMatrix,
        });
      }
    }
  }

  // Deeply freeze matrix payload
  const typedMatrix = rawMatrix as readonly (readonly number[])[];
  const frozenMatrix: readonly (readonly number[])[] = Object.freeze(
    typedMatrix.map((row) => Object.freeze([...row]))
  );

  // Parse metadata JSON
  let rawMetadata: unknown;
  try {
    rawMetadata = JSON.parse(dto.metadata);
  } catch (err) {
    throw new SchemaValidationError({
      field: "metadata",
      message: `Failed to parse metadata JSON: ${err instanceof Error ? err.message : String(err)}`,
      rawPayload: dto.metadata,
    });
  }

  // Validate metadata structure
  if (
    typeof rawMetadata !== "object" ||
    rawMetadata === null ||
    Array.isArray(rawMetadata)
  ) {
    throw new SchemaValidationError({
      field: "metadata",
      message: "Metadata payload must be a non-null object record",
      rawPayload: rawMetadata,
    });
  }

  const frozenMetadata: Readonly<Record<string, unknown>> = Object.freeze({
    ...(rawMetadata as Record<string, unknown>),
  });

  // Parse createdAt date
  const parsedDate =
    dto.createdAt instanceof Date
      ? new Date(dto.createdAt.getTime())
      : new Date(dto.createdAt);

  if (Number.isNaN(parsedDate.getTime())) {
    throw new SchemaValidationError({
      field: "createdAt",
      message: `Invalid date format for createdAt: "${String(dto.createdAt)}"`,
      rawPayload: dto.createdAt,
    });
  }

  return Object.freeze({
    id: dto.id,
    cipherId: dto.cipherId,
    branchName: dto.branchName,
    parentEventId: dto.parentEventId,
    stateId: dto.stateId,
    sequenceNumber: dto.sequenceNumber,
    scopeType: dto.scopeType,
    transformationName: dto.transformationName,
    matrixPayload: frozenMatrix,
    metadata: frozenMetadata,
    createdAt: parsedDate,
  });
};

/**
 * Serializes a strongly typed domain `TransformationEventRecord` into a database-ready SQLite DTO row.
 *
 * Mathematical & DAG Semantics:
 * Encodes the state snapshot and metadata of vertex $v \in V$ into standardized JSON strings,
 * ensuring seamless round-trip fidelity between application memory and persistent SQLite storage.
 *
 * Algorithmic Complexity:
 * $O(r \times c + k)$ where $r \times c$ is matrix dimension and $k$ is metadata field count.
 *
 * @param record Strongly typed domain transformation event record.
 * @returns Database DTO with serialized matrix and metadata JSON payloads.
 *
 * @example
 * ```typescript
 * const record: TransformationEventRecord = {
 *   id: "evt-01",
 *   cipherId: "qumran-scroll-07",
 *   branchName: "main",
 *   parentEventId: null,
 *   stateId: "st-001",
 *   sequenceNumber: 0,
 *   scopeType: "matrix",
 *   transformationName: "turningGrilleMaskRotation",
 *   matrixPayload: [[1, 2], [3, 4]],
 *   metadata: { angle: 90 },
 *   createdAt: new Date("2026-09-18T00:00:00.000Z"),
 * };
 *
 * const dto = serializeTransformationEventRecord(record);
 * console.log(typeof dto.matrixPayload); // "string"
 * console.log(typeof dto.metadata); // "string"
 * ```
 */
export const serializeTransformationEventRecord: SerializeTransformationEventRecordFn = (
  record: TransformationEventRecord
): TransformationEventDto => {
  return Object.freeze({
    id: record.id,
    cipherId: record.cipherId,
    branchName: record.branchName,
    parentEventId: record.parentEventId,
    stateId: record.stateId,
    sequenceNumber: record.sequenceNumber,
    scopeType: record.scopeType,
    transformationName: record.transformationName,
    matrixPayload: JSON.stringify(record.matrixPayload),
    metadata: JSON.stringify(record.metadata),
    createdAt: record.createdAt.toISOString(),
  });
};

/**
 * Parses a raw database branch DTO row into a domain `BranchRecord`.
 *
 * Algorithmic Complexity: $O(1)$.
 *
 * @param dto Raw SQLite database branch row DTO.
 * @throws {SchemaValidationError} When createdAt timestamp is invalid.
 * @returns Fully frozen domain branch descriptor.
 *
 * @example
 * ```typescript
 * const branchDto: BranchDto = {
 *   id: "br-01",
 *   cipherId: "c1",
 *   name: "main",
 *   headEventId: "evt-01",
 *   createdAt: "2026-09-18T00:00:00.000Z",
 * };
 *
 * const branch = parseBranchDto(branchDto);
 * console.log(branch.name); // "main"
 * ```
 */
export const parseBranchDto: ParseBranchDtoFn = (dto: BranchDto): BranchRecord => {
  const parsedDate =
    dto.createdAt instanceof Date
      ? new Date(dto.createdAt.getTime())
      : new Date(dto.createdAt);

  if (Number.isNaN(parsedDate.getTime())) {
    throw new SchemaValidationError({
      field: "createdAt",
      message: `Invalid date format for branch createdAt: "${String(dto.createdAt)}"`,
      rawPayload: dto.createdAt,
    });
  }

  return Object.freeze({
    id: dto.id,
    cipherId: dto.cipherId,
    name: dto.name,
    headEventId: dto.headEventId,
    createdAt: parsedDate,
  });
};

/**
 * Serializes a domain `BranchRecord` into a database-ready SQLite branch DTO row.
 *
 * Algorithmic Complexity: $O(1)$.
 *
 * @param record Domain branch descriptor.
 * @returns Database branch DTO with ISO-8601 formatted timestamp string.
 *
 * @example
 * ```typescript
 * const branch: BranchRecord = {
 *   id: "br-01",
 *   cipherId: "c1",
 *   name: "main",
 *   headEventId: "evt-01",
 *   createdAt: new Date("2026-09-18T00:00:00.000Z"),
 * };
 *
 * const dto = serializeBranchRecord(branch);
 * console.log(typeof dto.createdAt); // "string"
 * ```
 */
export const serializeBranchRecord: SerializeBranchRecordFn = (
  record: BranchRecord
): BranchDto => {
  return Object.freeze({
    id: record.id,
    cipherId: record.cipherId,
    name: record.name,
    headEventId: record.headEventId,
    createdAt: record.createdAt.toISOString(),
  });
};
