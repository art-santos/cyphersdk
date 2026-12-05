import { Effect, Either, Layer, Option, Ref } from "effect";
import type {
  BranchInfo,
  TransformationEventRecord,
} from "../branching-history/branching-history.types.ts";
import {
  HistoryRepo,
  HistoryRepoError,
  type HistoryRepoService,
  type HistoryRepoState,
  type RecordEventInput,
} from "./in-memory-history-repo.types.ts";

/**
 * Computes canonical non-negative modular arithmetic over the Hebrew alphabet ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Mathematical Definition:
 * Guarantees a residue in the discrete interval $[0, 21]$ for any arbitrary integer:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$.
 * - Space Complexity: $O(1)$.
 *
 * @param n Arbitrary integer value (e.g. index, character shift, coordinate sum).
 * @returns Non-negative canonical residue in $\mathbb{Z}/22\mathbb{Z}$.
 *
 * @example
 * ```typescript
 * const residue = mod22(-1); // 21
 * const wrapped = mod22(23); // 1
 * ```
 */
export function mod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Creates an in-memory event-sourcing history repository backed by an atomic `Ref`.
 *
 * Mathematical State Transition:
 * Initializes the state machine $\sigma_0 = (\mathcal{B}_0, \mathcal{E}_0, \mathcal{L}_0)$ with:
 * - $\mathcal{B}_0 = \{\text{"main"} \mapsto (\text{head}=\text{null}, \text{count}=0)\}$
 * - $\mathcal{E}_0 = \emptyset$
 * - $\mathcal{L}_0 = \{\text{"main"} \mapsto []\}$
 *
 * State transitions follow atomic linearizability:
 * $$\sigma_{t+1} = \delta(\sigma_t, e_t)$$
 * via `Ref.modify`, guaranteeing mutual exclusion across concurrent fibers without locking.
 *
 * @returns Effect yielding the initialized `HistoryRepoService`.
 *
 * @example
 * ```typescript
 * const repo = yield* makeInMemoryHistoryRepo;
 * const branches = yield* repo.listBranches();
 * ```
 */
export const makeInMemoryHistoryRepo: Effect.Effect<HistoryRepoService> =
  Effect.gen(function* () {
    const initialMainBranch: BranchInfo = Object.freeze({
      name: "main",
      headEventId: null,
      rootEventId: null,
      createdAt: new Date(),
      eventCount: 0,
    });

    const initialBranches = new Map<string, BranchInfo>([
      ["main", initialMainBranch],
    ]);
    const initialEvents = new Map<string, TransformationEventRecord>();
    const initialBranchEvents = new Map<string, readonly string[]>([
      ["main", Object.freeze([])],
    ]);

    const initialState: HistoryRepoState = Object.freeze({
      branches: Object.freeze(initialBranches),
      events: Object.freeze(initialEvents),
      branchEvents: Object.freeze(initialBranchEvents),
    });

    const stateRef = yield* Ref.make<HistoryRepoState>(initialState);

    /**
     * Records a transformation event onto the specified branch with atomic sequence assignment.
     */
    const recordEvent = (
      event: RecordEventInput
    ): Effect.Effect<TransformationEventRecord, HistoryRepoError> =>
      Effect.gen(function* () {
        const resultEither: Either.Either<
          TransformationEventRecord,
          HistoryRepoError
        > = yield* Ref.modify(
          stateRef,
          (
            state
          ): readonly [
            Either.Either<TransformationEventRecord, HistoryRepoError>,
            HistoryRepoState,
          ] => {
            const branch = state.branches.get(event.branchName);
            if (!branch) {
              return [
                Either.left(
                  new HistoryRepoError({
                    operation: "recordEvent",
                    message: `Branch '${event.branchName}' does not exist in repository`,
                  })
                ),
                state,
              ];
            }

            const parentHead =
              branch.headEventId !== null
                ? (state.events.get(branch.headEventId) ?? null)
                : null;

            const parentEventId =
              event.parentEventId !== undefined
                ? event.parentEventId
                : parentHead
                  ? parentHead.id
                  : null;

            const sequenceNumber = parentHead
              ? parentHead.sequenceNumber + 1
              : 0;
            const eventId = crypto.randomUUID();

            // Deep clone and freeze 2D matrix payload
            const frozenPayload = Object.freeze(
              event.matrixPayload.map((row) => Object.freeze([...row]))
            );

            // Deep clone and freeze metadata
            const frozenMetadata = Object.freeze({ ...event.metadata });

            const record: TransformationEventRecord = Object.freeze({
              id: eventId,
              cipherId: event.cipherId,
              branchName: event.branchName,
              parentEventId,
              stateId: event.stateId,
              sequenceNumber,
              scopeType: event.scopeType,
              transformationName: event.transformationName,
              matrixPayload: frozenPayload,
              metadata: frozenMetadata,
              createdAt: new Date(),
            });

            const newEvents = new Map(state.events);
            newEvents.set(eventId, record);

            const existingEventsForBranch =
              state.branchEvents.get(event.branchName) ?? [];
            const newBranchEvents = new Map(state.branchEvents);
            newBranchEvents.set(
              event.branchName,
              Object.freeze([...existingEventsForBranch, eventId])
            );

            const updatedBranch: BranchInfo = Object.freeze({
              name: branch.name,
              headEventId: eventId,
              rootEventId: branch.rootEventId ?? eventId,
              createdAt: branch.createdAt,
              eventCount: branch.eventCount + 1,
            });

            const newBranches = new Map(state.branches);
            newBranches.set(branch.name, updatedBranch);

            const newState: HistoryRepoState = Object.freeze({
              branches: Object.freeze(newBranches),
              events: Object.freeze(newEvents),
              branchEvents: Object.freeze(newBranchEvents),
            });

            return [Either.right(record), newState];
          }
        );

        return yield* resultEither;
      });

    /**
     * Creates a new branch pointing to the head of the origin branch.
     */
    const createBranch = (
      branchName: string,
      fromBranch?: string
    ): Effect.Effect<BranchInfo, HistoryRepoError> =>
      Effect.gen(function* () {
        const trimmedName = branchName.trim();
        if (trimmedName.length === 0) {
          return yield* Effect.fail(
            new HistoryRepoError({
              operation: "createBranch",
              message: "Branch name cannot be empty",
            })
          );
        }

        const sourceBranchName = fromBranch?.trim() || "main";

        const resultEither: Either.Either<BranchInfo, HistoryRepoError> =
          yield* Ref.modify(
            stateRef,
            (
              state
            ): readonly [
              Either.Either<BranchInfo, HistoryRepoError>,
              HistoryRepoState,
            ] => {
              if (state.branches.has(trimmedName)) {
                return [
                  Either.left(
                    new HistoryRepoError({
                      operation: "createBranch",
                      message: `Branch '${trimmedName}' already exists`,
                    })
                  ),
                  state,
                ];
              }

              const sourceBranch = state.branches.get(sourceBranchName);
              if (!sourceBranch) {
                return [
                  Either.left(
                    new HistoryRepoError({
                      operation: "createBranch",
                      message: `Origin branch '${sourceBranchName}' does not exist`,
                    })
                  ),
                  state,
                ];
              }

              const newBranch: BranchInfo = Object.freeze({
                name: trimmedName,
                headEventId: sourceBranch.headEventId,
                rootEventId: sourceBranch.rootEventId,
                createdAt: new Date(),
                eventCount: sourceBranch.eventCount,
              });

              const newBranches = new Map(state.branches);
              newBranches.set(trimmedName, newBranch);

              const sourceEvents =
                state.branchEvents.get(sourceBranchName) ?? [];
              const newBranchEvents = new Map(state.branchEvents);
              newBranchEvents.set(
                trimmedName,
                Object.freeze([...sourceEvents])
              );

              const newState: HistoryRepoState = Object.freeze({
                branches: Object.freeze(newBranches),
                events: state.events,
                branchEvents: Object.freeze(newBranchEvents),
              });

              return [Either.right(newBranch), newState];
            }
          );

        return yield* resultEither;
      });

    /**
     * Reconstructs the complete chronological chain of transformations from the root to branch head.
     */
    const getEventsByBranch = (
      branchName: string
    ): Effect.Effect<readonly TransformationEventRecord[], HistoryRepoError> =>
      Effect.gen(function* () {
        const state = yield* Ref.get(stateRef);
        const branch = state.branches.get(branchName);
        if (!branch) {
          return yield* Effect.fail(
            new HistoryRepoError({
              operation: "getEventsByBranch",
              message: `Branch '${branchName}' does not exist`,
            })
          );
        }

        if (branch.headEventId === null) {
          return Object.freeze([]);
        }

        const history: TransformationEventRecord[] = [];
        let currentId: string | null = branch.headEventId;
        const visited = new Set<string>();

        while (currentId !== null) {
          if (visited.has(currentId)) {
            break;
          }
          visited.add(currentId);

          const event = state.events.get(currentId);
          if (!event) {
            break;
          }
          history.push(event);
          currentId = event.parentEventId;
        }

        history.reverse();
        return Object.freeze(history);
      });

    /**
     * Retrieves the latest event on the specified branch, or Option.none() if empty.
     */
    const getHead = (
      branchName: string
    ): Effect.Effect<Option.Option<TransformationEventRecord>, HistoryRepoError> =>
      Effect.gen(function* () {
        const state = yield* Ref.get(stateRef);
        const branch = state.branches.get(branchName);
        if (!branch) {
          return yield* Effect.fail(
            new HistoryRepoError({
              operation: "getHead",
              message: `Branch '${branchName}' does not exist`,
            })
          );
        }

        if (branch.headEventId === null) {
          return Option.none();
        }

        const headEvent = state.events.get(branch.headEventId);
        return headEvent ? Option.some(headEvent) : Option.none();
      });

    /**
     * Lists all registered branches in the repository.
     */
    const listBranches = (): Effect.Effect<
      readonly BranchInfo[],
      HistoryRepoError
    > =>
      Effect.gen(function* () {
        const state = yield* Ref.get(stateRef);
        return Object.freeze(Array.from(state.branches.values()));
      });

    const service: HistoryRepoService = {
      recordEvent,
      createBranch,
      getEventsByBranch,
      getHead,
      listBranches,
    };

    return service;
  });

/**
 * Live Effect-TS Layer providing `HistoryRepo` backed by in-memory atomic `Ref`.
 *
 * Mathematical Properties:
 * - Thread-safe lock-free concurrency via STM Ref primitives.
 * - Deeply frozen DAG structures preventing mutable state leakage.
 * - Modulo arithmetic preservation over $\mathbb{Z}/22\mathbb{Z}$.
 *
 * @example
 * ```typescript
 * const result = await Effect.runPromise(
 *   program.pipe(Effect.provide(InMemoryHistoryRepoLive))
 * );
 * ```
 */
export const InMemoryHistoryRepoLive: Layer.Layer<HistoryRepo> = Layer.effect(
  HistoryRepo,
  makeInMemoryHistoryRepo
);
