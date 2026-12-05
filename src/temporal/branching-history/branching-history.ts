import {
  BranchAlreadyExistsError,
  BranchNotFoundError,
  type BranchInfo,
  type BranchingHistoryEngineInterface,
  type BranchingHistoryEngineOptions,
  type TransformationEventInput,
  type TransformationEventRecord,
} from "./branching-history.types.ts";

/**
 * Computes canonical modular arithmetic over the Hebrew alphabet ring $\mathbb{Z}/22\mathbb{Z}$.
 * Ensures non-negative residue in $[0, 21]$.
 *
 * Mathematical Definition:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * @param n Arbitrary integer value.
 * @returns Non-negative residue in ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export function mod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Git-like Directed Acyclic Graph (DAG) Branching History Engine.
 *
 * Mathematical and Structural Foundations:
 * The history is modeled as a directed acyclic graph $G = (V, E)$:
 * - Vertices $V$: Immutable transformation events ($\text{TransformationEventRecord}$).
 * - Directed Edges $E$: Ancestry pairs $(v_{parent}, v_{child})$ directed from causal past to future.
 * - Branches $\mathcal{B}$: Named mutable head pointers $b \in \mathcal{B}$ that designate the current terminal
 *   vertex $\text{head}(b) \in V \cup \{\emptyset\}$ of a hypothesis lineage.
 * - Ring $\mathbb{Z}/22\mathbb{Z}$: Preserves modular arithmetic invariants over Hebrew matrix characters.
 *
 * Algorithmic Complexities:
 * - Fork: $O(1)$ constant time pointer replication.
 * - Checkout: $O(1)$ constant time active pointer switch.
 * - Record: $O(r \cdot c)$ to deep-clone and freeze matrix snapshot dimensions $r \times c$.
 * - History Traversal: $O(d)$ where $d$ is lineage depth from head to root.
 *
 * @example
 * ```typescript
 * import { BranchingHistoryEngine } from "./branching-history.ts";
 *
 * const engine = new BranchingHistoryEngine({ cipherId: "isaiah-01" });
 * const rootEvent = engine.recordTransformation({
 *   stateId: "s1",
 *   scopeType: "matrix",
 *   transformationName: "atbash",
 *   matrixPayload: [[21, 20], [19, 18]],
 *   metadata: { alphabet: "hebrew-22" }
 * });
 *
 * engine.fork("hypothesis-caesar");
 * engine.checkout("hypothesis-caesar");
 * const branchHistory = engine.getBranchHistory();
 * ```
 */
export class BranchingHistoryEngine implements BranchingHistoryEngineInterface {
  /** Identifier of the cipher artifact under analysis. */
  public readonly cipherId: string;

  /** Currently active branch name. */
  private _currentBranch: string;

  /** Map of branch name to branch metadata pointer. */
  private readonly _branches: Map<string, BranchInfo> = new Map();

  /** Event store indexing events by unique UUID identifier. */
  private readonly _events: Map<string, TransformationEventRecord> = new Map();

  /**
   * Initializes a new BranchingHistoryEngine instance.
   *
   * Step-by-Step Logic:
   * 1. Stores and freezes the target `cipherId`.
   * 2. Resolves initial branch name (defaults to "main").
   * 3. Sets active branch context.
   * 4. Scaffolds initial empty `BranchInfo` with null head and root.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param options Configuration options containing cipher identifier and optional initial branch.
   *
   * @example
   * ```typescript
   * const engine = new BranchingHistoryEngine({
   *   cipherId: "qumran-scroll-4q",
   *   initialBranchName: "main"
   * });
   * console.log(engine.currentBranch); // "main"
   * ```
   */
  public constructor(options: BranchingHistoryEngineOptions) {
    this.cipherId = options.cipherId;
    const initialBranch = options.initialBranchName?.trim() || "main";
    this._currentBranch = initialBranch;

    const initialInfo: BranchInfo = Object.freeze({
      name: initialBranch,
      headEventId: null,
      rootEventId: null,
      createdAt: new Date(),
      eventCount: 0,
    });

    this._branches.set(initialBranch, initialInfo);
  }

  /**
   * The currently active branch name receiving recorded transformations.
   *
   * Complexity: $O(1)$.
   */
  public get currentBranch(): string {
    return this._currentBranch;
  }

  /**
   * Head event record of the currently active branch context, or null if branch is empty.
   *
   * Complexity: $O(1)$.
   */
  public get head(): TransformationEventRecord | null {
    return this.getHead(this._currentBranch);
  }

  /**
   * Total number of registered branches in the DAG.
   *
   * Complexity: $O(1)$.
   */
  public get branchCount(): number {
    return this._branches.size;
  }

  /**
   * Returns metadata descriptors for all registered branches in the DAG.
   *
   * Complexity: $O(b)$ where $b$ is branch count.
   *
   * @returns Readonly frozen array of branch descriptors.
   *
   * @example
   * ```typescript
   * const branches = engine.listBranches();
   * for (const b of branches) {
   *   console.log(b.name, b.eventCount);
   * }
   * ```
   */
  public listBranches(): readonly BranchInfo[] {
    return Object.freeze(Array.from(this._branches.values()));
  }

  /**
   * Forks a new hypothesis branch originating from the current head of the active branch.
   *
   * Mathematical DAG Semantics:
   * Replicates head pointer $\text{head}(B_{active})$ into a new named reference $B_{target}$:
   * $$\text{head}(B_{target}) \leftarrow \text{head}(B_{active})$$
   * $$\text{root}(B_{target}) \leftarrow \text{root}(B_{active})$$
   * $$\text{count}(B_{target}) \leftarrow \text{count}(B_{active})$$
   * Does NOT alter active branch context.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param branchName Unique name for the newly created branch.
   * @throws {BranchAlreadyExistsError} When branchName already exists.
   * @returns Metadata of the created branch.
   *
   * @example
   * ```typescript
   * const branch = engine.fork("hypothesis-caesar");
   * console.log(branch.headEventId === engine.head?.id); // true
   * ```
   */
  public fork(branchName: string): BranchInfo {
    if (this._branches.has(branchName)) {
      throw new BranchAlreadyExistsError({
        branchName,
        message: `Branch '${branchName}' already exists in cipher '${this.cipherId}'`,
      });
    }

    const activeInfo = this._branches.get(this._currentBranch);
    const headEventId = activeInfo ? activeInfo.headEventId : null;
    const rootEventId = activeInfo ? activeInfo.rootEventId : null;
    const eventCount = activeInfo ? activeInfo.eventCount : 0;

    const newBranch: BranchInfo = Object.freeze({
      name: branchName,
      headEventId,
      rootEventId,
      createdAt: new Date(),
      eventCount,
    });

    this._branches.set(branchName, newBranch);
    return newBranch;
  }

  /**
   * Switches the active branch context to an existing target branch.
   *
   * Mathematical DAG Semantics:
   * Updates pointer context:
   * $$B_{active} \leftarrow B_{target}$$
   * Subsequent `recordTransformation` calls will append directly to $B_{target}$.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param branchName Identifier of the registered branch.
   * @throws {BranchNotFoundError} When branchName does not exist.
   *
   * @example
   * ```typescript
   * engine.checkout("hypothesis-caesar");
   * console.log(engine.currentBranch); // "hypothesis-caesar"
   * ```
   */
  public checkout(branchName: string): void {
    if (!this._branches.has(branchName)) {
      throw new BranchNotFoundError({
        branchName,
        message: `Branch '${branchName}' does not exist in cipher '${this.cipherId}'`,
      });
    }

    this._currentBranch = branchName;
  }

  /**
   * Appends an immutable transformation event to the currently active branch.
   *
   * Mathematical DAG Semantics:
   * 1. Constructs new vertex $v \in V$ with:
   *    $$v.\text{parent} = \text{head}(B_{active})$$
   *    $$v.\text{sequenceNumber} = \text{head}(B_{active}).\text{sequenceNumber} + 1 \quad (\text{or } 0 \text{ if root})$$
   * 2. Updates active head pointer:
   *    $$\text{head}(B_{active}) \leftarrow v.\text{id}$$
   * 3. Increments branch event counter:
   *    $$\text{count}(B_{active}) \leftarrow \text{count}(B_{active}) + 1$$
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(r \cdot c)$ where $r \times c$ is matrix dimensions for deep freeze.
   * - Space Complexity: $O(r \cdot c)$ to allocate immutable snapshot.
   *
   * @param event Input transformation parameters.
   * @returns The immutable, stored event record.
   *
   * @example
   * ```typescript
   * const event = engine.recordTransformation({
   *   stateId: "caesar-3",
   *   scopeType: "matrix",
   *   transformationName: "caesarShift",
   *   matrixPayload: [[3, 4], [5, 6]],
   *   metadata: { shift: 3 }
   * });
   * ```
   */
  public recordTransformation(event: TransformationEventInput): TransformationEventRecord {
    const activeBranchInfo = this._branches.get(this._currentBranch);
    const parentHead =
      activeBranchInfo && activeBranchInfo.headEventId
        ? (this._events.get(activeBranchInfo.headEventId) ?? null)
        : null;

    const parentEventId = parentHead ? parentHead.id : null;
    const sequenceNumber = parentHead ? parentHead.sequenceNumber + 1 : 0;
    const eventId = crypto.randomUUID();

    // Deep-clone and freeze matrix payload
    const frozenPayload = Object.freeze(
      event.matrixPayload.map((row) => Object.freeze([...row]))
    );

    // Deep-clone and freeze metadata dictionary
    const frozenMetadata = Object.freeze({ ...event.metadata });

    const record: TransformationEventRecord = Object.freeze({
      id: eventId,
      cipherId: this.cipherId,
      branchName: this._currentBranch,
      parentEventId,
      stateId: event.stateId,
      sequenceNumber,
      scopeType: event.scopeType,
      transformationName: event.transformationName,
      matrixPayload: frozenPayload,
      metadata: frozenMetadata,
      createdAt: new Date(),
    });

    this._events.set(eventId, record);

    const existingRoot = activeBranchInfo ? activeBranchInfo.rootEventId : null;
    const existingCount = activeBranchInfo ? activeBranchInfo.eventCount : 0;

    const updatedBranchInfo: BranchInfo = Object.freeze({
      name: this._currentBranch,
      headEventId: eventId,
      rootEventId: existingRoot ?? eventId,
      createdAt: activeBranchInfo ? activeBranchInfo.createdAt : new Date(),
      eventCount: existingCount + 1,
    });

    this._branches.set(this._currentBranch, updatedBranchInfo);

    return record;
  }

  /**
   * Reconstructs the complete chronological chain of transformations from the root to the specified branch head.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(d)$ where $d$ is lineage depth.
   * - Space Complexity: $O(d)$ to collect chronological history.
   *
   * @param branchName Optional target branch name (defaults to active branch).
   * @throws {BranchNotFoundError} If branchName is specified and not registered.
   * @returns Chronologically ordered readonly array of event records.
   *
   * @example
   * ```typescript
   * const history = engine.getBranchHistory("main");
   * console.log(history.map(e => e.transformationName));
   * ```
   */
  public getBranchHistory(branchName?: string): readonly TransformationEventRecord[] {
    const targetBranch = branchName ?? this._currentBranch;
    const branchInfo = this._branches.get(targetBranch);

    if (!branchInfo) {
      throw new BranchNotFoundError({
        branchName: targetBranch,
        message: `Branch '${targetBranch}' does not exist in cipher '${this.cipherId}'`,
      });
    }

    if (!branchInfo.headEventId) {
      return Object.freeze([]);
    }

    const history: TransformationEventRecord[] = [];
    let currentId: string | null = branchInfo.headEventId;
    const visited = new Set<string>();

    while (currentId !== null) {
      if (visited.has(currentId)) {
        break; // Guard against cycle corruption
      }
      visited.add(currentId);

      const event = this._events.get(currentId);
      if (!event) {
        break;
      }
      history.push(event);
      currentId = event.parentEventId;
    }

    history.reverse();
    return Object.freeze(history);
  }

  /**
   * Retrieves the head event of the specified branch (defaults to active branch).
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param branchName Optional target branch name (defaults to active branch).
   * @throws {BranchNotFoundError} If branchName is specified and not registered.
   * @returns Head event record or null if the branch is empty.
   *
   * @example
   * ```typescript
   * const head = engine.getHead("main");
   * if (head) {
   *   console.log(head.stateId);
   * }
   * ```
   */
  public getHead(branchName?: string): TransformationEventRecord | null {
    const targetBranch = branchName ?? this._currentBranch;
    const branchInfo = this._branches.get(targetBranch);

    if (!branchInfo) {
      throw new BranchNotFoundError({
        branchName: targetBranch,
        message: `Branch '${targetBranch}' does not exist in cipher '${this.cipherId}'`,
      });
    }

    if (!branchInfo.headEventId) {
      return null;
    }

    return this._events.get(branchInfo.headEventId) ?? null;
  }

  /**
   * Implements native iterable protocol over registered branches.
   *
   * @returns Iterator yielding `BranchInfo` descriptors.
   *
   * @example
   * ```typescript
   * for (const branch of engine) {
   *   console.log(branch.name);
   * }
   * ```
   */
  public [Symbol.iterator](): Iterator<BranchInfo> {
    return this.listBranches()[Symbol.iterator]();
  }

  /**
   * Formats the engine instance as a concise diagnostic string.
   *
   * Complexity: $O(1)$.
   *
   * @returns String summary e.g. "BranchingHistoryEngine(cipher: c1, active: main, branches: 2)".
   *
   * @example
   * ```typescript
   * console.log(engine.toString());
   * ```
   */
  public toString(): string {
    return `BranchingHistoryEngine(cipher: ${this.cipherId}, active: ${this._currentBranch}, branches: ${this._branches.size})`;
  }

  /**
   * Generates a structured ASCII DAG table displaying all branches, heads, roots, and counts.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(b)$ where $b$ is branch count.
   * - Space Complexity: $O(b)$ to render table string.
   *
   * @returns Clean ASCII diagnostic table.
   *
   * @example
   * ```typescript
   * console.log(engine.toDebugTable());
   * ```
   */
  public toDebugTable(): string {
    const branches = this.listBranches();
    const rows: string[] = [];

    rows.push("┌───┬───────────────────────────────┬──────────────────────┬──────────────────────┬────────┐");
    rows.push("│   │ Branch Name                   │ Head Event ID        │ Root Event ID        │ Events │");
    rows.push("├───┼───────────────────────────────┼──────────────────────┼──────────────────────┼────────┤");

    for (const b of branches) {
      const activeMark = b.name === this._currentBranch ? "*" : " ";
      const namePad = b.name.slice(0, 29).padEnd(29, " ");
      const headPad = (b.headEventId ? b.headEventId.slice(0, 8) + "..." : "null").padEnd(20, " ");
      const rootPad = (b.rootEventId ? b.rootEventId.slice(0, 8) + "..." : "null").padEnd(20, " ");
      const countPad = String(b.eventCount).padStart(6, " ");
      rows.push(`│ ${activeMark} │ ${namePad} │ ${headPad} │ ${rootPad} │ ${countPad} │`);
    }

    rows.push("└───┴───────────────────────────────┴──────────────────────┴──────────────────────┴────────┘");
    return rows.join("\n");
  }
}
