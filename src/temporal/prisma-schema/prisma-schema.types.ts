import { Schema } from "effect";

/**
 * Thrown when database payload contains invalid JSON, structural anomalies, or schema violations.
 *
 * Mathematical / Structural Semantics:
 * Represents a failure in domain projection or relational entity validation $\Pi(R) \to \mathcal{D}$:
 * $$e \notin \mathcal{T}_{\text{valid}} \implies \text{SchemaValidationError}(field, message)$$
 * where $\mathcal{T}_{\text{valid}}$ is the set of well-formed transformation records over the Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * @example
 * ```typescript
 * throw new SchemaValidationError({
 *   field: "matrixPayload",
 *   message: "Matrix payload must be a valid JSON 2D numerical array",
 *   rawPayload: "{invalid-json}"
 * });
 * ```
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
 * Raw database Data Transfer Object (DTO) representing a transformation event row in SQLite.
 * Corresponds exactly to the columns of the `TransformationEventRecord` table in `prisma/schema.prisma`.
 *
 * All serialized complex fields (`matrixPayload`, `metadata`) are stored as JSON strings in SQLite text columns.
 */
export interface TransformationEventDto {
  /** Primary key UUID of the event vertex in the DAG. */
  readonly id: string;
  /** Unique identifier of the cipher artifact under cryptanalysis. */
  readonly cipherId: string;
  /** Hypothesis branch name to which this event belongs. */
  readonly branchName: string;
  /** Self-referential UUID pointing to the causal predecessor in the DAG, or null for root commits. */
  readonly parentEventId: string | null;
  /** Deterministic state hash or identifier resulting from this operation. */
  readonly stateId: string;
  /** Monotonically increasing 0-indexed sequence depth along the current branch lineage. */
  readonly sequenceNumber: number;
  /** Operational scope: "matrix", "phrase", or "word". */
  readonly scopeType: string;
  /** Unique operational name of the cipher transformation applied. */
  readonly transformationName: string;
  /** Serialized JSON string encoding the 2D matrix state in Ring $\mathbb{Z}/22\mathbb{Z}$. */
  readonly matrixPayload: string;
  /** Serialized JSON string encoding arbitrary cryptanalytic metadata and metrics. */
  readonly metadata: string;
  /** Timestamp when the event was recorded (ISO-8601 string or Date object). */
  readonly createdAt: string | Date;
}

/**
 * Raw database Data Transfer Object (DTO) representing a branch pointer row in SQLite.
 * Corresponds to the columns of the `BranchRecord` table in `prisma/schema.prisma`.
 */
export interface BranchDto {
  /** Primary key UUID of the branch record. */
  readonly id: string;
  /** Identifier of the cipher artifact. */
  readonly cipherId: string;
  /** Branch name (e.g. "main", "hypothesis-atbash"). */
  readonly name: string;
  /** Foreign key UUID pointing to the head transformation event vertex in the DAG, or null if empty. */
  readonly headEventId: string | null;
  /** Timestamp when the branch was registered (ISO-8601 string or Date object). */
  readonly createdAt: string | Date;
}

/**
 * Parsed domain transformation event record.
 * Represents an immutable vertex $v \in V$ in the transformation DAG $G = (V, E)$.
 *
 * Mathematical Invariants:
 * - Ring Preservation: Matrix payload components belong to $\mathbb{Z}/22\mathbb{Z}$:
 *   $$\forall x \in M, \quad x \in \{0, 1, \dots, 21\}$$
 * - Causal Continuity: Directed edge $(v_{\text{parent}}, v) \in E$ preserves chronological lineage.
 * - Deep Immutability: All matrix cells and metadata objects are frozen via `Object.freeze()`.
 */
export interface TransformationEventRecord {
  /** Unique UUID identifier of the event vertex $v \in V$. */
  readonly id: string;
  /** Identifier of the cipher artifact under analysis. */
  readonly cipherId: string;
  /** Name of the branch to which this event belongs. */
  readonly branchName: string;
  /** UUID of the parent event in the DAG, or null for root event. */
  readonly parentEventId: string | null;
  /** Unique hash or identifier of the resulting matrix state. */
  readonly stateId: string;
  /** Monotonically increasing sequence number within the branch lineage ($d = \text{depth}$). */
  readonly sequenceNumber: number;
  /** Scope of transformation: matrix, phrase, or word. */
  readonly scopeType: "matrix" | "phrase" | "word";
  /** Descriptive name of the cryptographic operation executed (e.g. atbash, shift). */
  readonly transformationName: string;
  /** Snapshot of the 2D matrix state in Ring $\mathbb{Z}/22\mathbb{Z}$. */
  readonly matrixPayload: readonly (readonly number[])[];
  /** Arbitrary cryptographic parameters, keys, and metrics. */
  readonly metadata: Readonly<Record<string, unknown>>;
  /** Timestamp when the transformation was recorded. */
  readonly createdAt: Date;
}

/**
 * Parsed domain branch descriptor.
 * Represents a mutable pointer referencing a DAG head event vertex $v \in V$.
 */
export interface BranchRecord {
  /** Unique identifier of the branch descriptor. */
  readonly id: string;
  /** Identifier of the cipher artifact. */
  readonly cipherId: string;
  /** Unique branch name within the cipher context. */
  readonly name: string;
  /** UUID of the head event in the branch DAG, or null if branch is empty. */
  readonly headEventId: string | null;
  /** Timestamp when the branch was created. */
  readonly createdAt: Date;
}

/**
 * Converts a raw database transformation event DTO into a strongly-typed, frozen domain record.
 *
 * Algorithmic Complexity: $O(r \cdot c + k)$ where $r \times c$ is matrix dimension and $k$ is metadata key count.
 */
export type ParseTransformationEventDtoFn = (
  dto: TransformationEventDto
) => TransformationEventRecord;

/**
 * Serializes a strongly-typed domain transformation event record into a database-ready DTO.
 *
 * Algorithmic Complexity: $O(r \cdot c + k)$ where $r \times c$ is matrix dimension and $k$ is metadata key count.
 */
export type SerializeTransformationEventRecordFn = (
  record: TransformationEventRecord
) => TransformationEventDto;

/**
 * Converts a raw database branch DTO into a strongly-typed domain branch record.
 *
 * Algorithmic Complexity: $O(1)$.
 */
export type ParseBranchDtoFn = (
  dto: BranchDto
) => BranchRecord;

/**
 * Serializes a domain branch record into a database-ready branch DTO.
 *
 * Algorithmic Complexity: $O(1)$.
 */
export type SerializeBranchRecordFn = (
  record: BranchRecord
) => BranchDto;
