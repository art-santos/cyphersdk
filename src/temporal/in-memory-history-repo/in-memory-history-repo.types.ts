import { Context, type Effect, type Option, Schema } from "effect";
import type {
  BranchInfo,
  TransformationEventRecord,
} from "../branching-history/branching-history.types.ts";

/**
 * Thrown when an in-memory repository operation fails.
 *
 * Mathematical / Structural Semantics:
 * Encapsulates operation failures over the state repository $\Sigma$:
 * $$\sigma \in \Sigma, \quad op(\sigma) \to \bot \implies \text{HistoryRepoError}(op, msg)$$
 *
 * @example
 * ```typescript
 * throw new HistoryRepoError({
 *   operation: "createBranch",
 *   message: "Branch 'hypothesis-affine' already exists",
 * });
 * ```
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
 *
 * Mathematical Structure:
 * Represents the immutable snapshot state $\sigma = (\mathcal{B}, \mathcal{E}, \mathcal{L})$:
 * - $\mathcal{B}: \text{Name} \to \text{BranchInfo}$ (Branch descriptor map)
 * - $\mathcal{E}: \text{UUID} \to \text{TransformationEventRecord}$ (Vertex map in DAG $G=(V, E)$)
 * - $\mathcal{L}: \text{Name} \to \text{UUID}^*$ (Chronological event ID sequences per branch)
 */
export interface HistoryRepoState {
  /** Map of registered branch names to branch summary descriptors. */
  readonly branches: ReadonlyMap<string, BranchInfo>;
  /** Map of event UUIDs to immutable transformation records. */
  readonly events: ReadonlyMap<string, TransformationEventRecord>;
  /** Map of branch names to chronological arrays of event IDs. */
  readonly branchEvents: ReadonlyMap<string, readonly string[]>;
}

/**
 * Input parameters required to record a transformation event in the repository.
 * Identity UUID, monotonic sequence number, and timestamp are computed automatically.
 *
 * Mathematical Invariant:
 * The `matrixPayload` values belong to the finite ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 */
export type RecordEventInput = Omit<
  TransformationEventRecord,
  "id" | "sequenceNumber" | "createdAt" | "parentEventId"
> & {
  /** Optional UUID of parent event; defaults to the current head of the target branch. */
  readonly parentEventId?: string | null;
};

/**
 * Service contract for the HistoryRepo Effect-TS service.
 * Provides thread-safe, atomic event-sourcing operations backed by `Ref<HistoryRepoState>`.
 */
export interface HistoryRepoService {
  /**
   * Records an event onto the target branch, assigning a monotonic sequence number and UUID.
   *
   * Mathematical State Transition:
   * Advances branch state $\sigma_{t+1} = \delta(\sigma_t, e_t)$ via atomic `Ref.modify`:
   * $$v_{new} \in V, \quad \text{parent}(v_{new}) = \text{head}(B)$$
   * $$\text{seq}(v_{new}) = \text{seq}(\text{head}(B)) + 1 \quad (\text{or } 0 \text{ if root})$$
   * Preserves Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$:
   * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(r \cdot c)$ to deep-freeze matrix snapshot dimensions $r \times c$.
   * - Space Complexity: $O(r \cdot c)$ for immutable payload allocation.
   *
   * @param event Transformation input record omitting engine-generated sequence, ID, and timestamp.
   * @returns Effect yielding the frozen, recorded `TransformationEventRecord`, or `HistoryRepoError`.
   *
   * @example
   * ```typescript
   * const record = yield* repo.recordEvent({
   *   cipherId: "isaiah-scroll",
   *   branchName: "main",
   *   stateId: "s0",
   *   scopeType: "matrix",
   *   transformationName: "caesarShift",
   *   matrixPayload: [[1, 2], [3, 4]],
   *   metadata: { shift: 3 },
   * });
   * ```
   */
  readonly recordEvent: (
    event: RecordEventInput
  ) => Effect.Effect<TransformationEventRecord, HistoryRepoError>;

  /**
   * Creates a new branch pointing to the head of the origin branch (defaults to "main").
   *
   * Mathematical DAG Semantics:
   * Creates pointer $B_{new}$ referencing head of $B_{origin}$:
   * $$\text{head}(B_{new}) \leftarrow \text{head}(B_{origin})$$
   * $$\text{count}(B_{new}) \leftarrow \text{count}(B_{origin})$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param branchName Unique identifier for the new branch.
   * @param fromBranch Optional origin branch to fork from (defaults to "main").
   * @returns Effect yielding the newly registered `BranchInfo`, or `HistoryRepoError`.
   *
   * @example
   * ```typescript
   * const branch = yield* repo.createBranch("hypothesis-rotary", "main");
   * ```
   */
  readonly createBranch: (
    branchName: string,
    fromBranch?: string
  ) => Effect.Effect<BranchInfo, HistoryRepoError>;

  /**
   * Retrieves all chronological events belonging to the branch DAG lineage.
   *
   * Mathematical DAG Traversal:
   * Traverses backward along directed edges $(v_{parent}, v_{child})$ from head to root:
   * $$v_{0} \xrightarrow{} v_{1} \xrightarrow{} \cdots \xrightarrow{} v_{head}$$
   * and reverses the collection to ensure chronological ordering.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(d)$ where $d$ is branch lineage depth.
   * - Space Complexity: $O(d)$ to collect chronological history.
   *
   * @param branchName Target branch name to query.
   * @returns Effect yielding frozen array of events, or `HistoryRepoError`.
   *
   * @example
   * ```typescript
   * const events = yield* repo.getEventsByBranch("hypothesis-rotary");
   * ```
   */
  readonly getEventsByBranch: (
    branchName: string
  ) => Effect.Effect<readonly TransformationEventRecord[], HistoryRepoError>;

  /**
   * Retrieves the latest event on the specified branch, or Option.none() if empty.
   *
   * Mathematical DAG Semantics:
   * Resolves head vertex $v_{head} = \text{head}(B) \in V$.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param branchName Target branch name.
   * @returns Effect yielding `Option.some(event)` or `Option.none()`, or `HistoryRepoError`.
   *
   * @example
   * ```typescript
   * const maybeHead = yield* repo.getHead("main");
   * ```
   */
  readonly getHead: (
    branchName: string
  ) => Effect.Effect<Option.Option<TransformationEventRecord>, HistoryRepoError>;

  /**
   * Lists all branches registered in the repository.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(b)$ where $b$ is branch count.
   * - Space Complexity: $O(b)$.
   *
   * @returns Effect yielding frozen array of all registered `BranchInfo` descriptors.
   *
   * @example
   * ```typescript
   * const branches = yield* repo.listBranches();
   * ```
   */
  readonly listBranches: () => Effect.Effect<readonly BranchInfo[], HistoryRepoError>;
}

/**
 * Context Tag identifier for HistoryRepo Effect-TS service.
 */
export class HistoryRepo extends Context.Tag("HistoryRepo")<
  HistoryRepo,
  HistoryRepoService
>() {}
