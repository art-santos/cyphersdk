/**
 * @file temporal.service.ts
 * @description Constructive proof and service implementation for Temporal Branching.
 *
 * Implements the Git-like Directed Acyclic Graph (DAG) event-sourcing engine,
 * branch pointer navigation, and LibSQL SQLite session provisioning.
 */

import { safeMod22 } from "../../shared/ring-z22z.ts";
import { BranchingHistoryEngine } from "../../temporal/branching-history/branching-history.ts";
import { provisionLibSqlSession } from "../../temporal/libsql-session-provisioner/libsql-session-provisioner.ts";
import type {
  BranchInfo,
  LibSqlSession,
  SessionProvisionOptions,
} from "./temporal.models.ts";

export { BranchingHistoryEngine, provisionLibSqlSession };

/**
 * Computes canonical Euclidean modulo residue in Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Enforces non-negative bounded invariant:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * @param n Integer value.
 * @returns Bounded residue in $[0, 21]$.
 *
 * @complexity $O(1)$ constant time arithmetic.
 *
 * @example
 * ```typescript
 * import { mod22 } from "./temporal.service.ts";
 *
 * console.log(mod22(-5)); // 17
 * ```
 */
export function mod22(n: number): number {
  return safeMod22(n);
}

/**
 * Creates a new hypothesis branch in the Directed Acyclic Graph (DAG) history engine.
 *
 * Copies the head event pointer from the origin branch to establish a new hypothesis lineage:
 * $$\text{head}(B_{\text{new}}) \leftarrow \text{head}(B_{\text{active}})$$
 *
 * @param engine Target BranchingHistoryEngine instance.
 * @param newBranchName Unique identifier of the new branch to create.
 * @returns Immutable BranchInfo descriptor of the created branch.
 * @throws {BranchAlreadyExistsError} If newBranchName is already registered.
 *
 * @complexity $O(1)$ pointer assignment.
 *
 * @example
 * ```typescript
 * import { BranchingHistoryEngine, fork } from "./temporal.service.ts";
 *
 * const engine = new BranchingHistoryEngine({ cipherId: "scroll-01" });
 * const branch = fork(engine, "hypothesis-atbash");
 * console.log(branch.name); // "hypothesis-atbash"
 * ```
 */
export function fork(
  engine: BranchingHistoryEngine,
  newBranchName: string
): BranchInfo {
  return engine.fork(newBranchName);
}

/**
 * Switches the active hypothesis branch context in the DAG history engine.
 *
 * Sets the active head pointer to the target branch:
 * $$B_{\text{active}} \leftarrow B_{\text{target}}$$
 *
 * @param engine Target BranchingHistoryEngine instance.
 * @param branchName Identifier of the branch to activate.
 * @throws {BranchNotFoundError} If target branch is not registered.
 *
 * @complexity $O(1)$ active pointer switch.
 *
 * @example
 * ```typescript
 * import { BranchingHistoryEngine, fork, checkout } from "./temporal.service.ts";
 *
 * const engine = new BranchingHistoryEngine({ cipherId: "scroll-01" });
 * fork(engine, "branch-a");
 * checkout(engine, "branch-a");
 * console.log(engine.currentBranch); // "branch-a"
 * ```
 */
export function checkout(
  engine: BranchingHistoryEngine,
  branchName: string
): void {
  engine.checkout(branchName);
}

/**
 * Lists all registered hypothesis branches and their lineage metrics in the DAG engine.
 *
 * @param engine Target BranchingHistoryEngine instance.
 * @returns Readonly array of immutable BranchInfo records.
 *
 * @complexity $O(B)$ where $B$ is total registered branches.
 *
 * @example
 * ```typescript
 * import { BranchingHistoryEngine, listBranches } from "./temporal.service.ts";
 *
 * const engine = new BranchingHistoryEngine({ cipherId: "scroll-01" });
 * const branches = listBranches(engine);
 * console.log(branches.length); // 1 ("main")
 * ```
 */
export function listBranches(
  engine: BranchingHistoryEngine
): readonly BranchInfo[] {
  return engine.listBranches();
}
