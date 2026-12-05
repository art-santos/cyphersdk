import { describe, expect, it } from "bun:test";
import { Effect, Exit, Option } from "effect";
import {
  HistoryRepo,
  HistoryRepoError,
  InMemoryHistoryRepoLive,
  mod22,
} from "./index.ts";

describe("InMemoryHistoryRepo (TB-120 In-Memory History Repository Quad)", () => {
  // Scenario 1: Layer Initialization Scenario
  describe("Scenario 1: Layer Initialization", () => {
    it("initializes with empty events map and default 'main' branch", async () => {
      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;
        const branches = yield* repo.listBranches();
        const head = yield* repo.getHead("main");
        const events = yield* repo.getEventsByBranch("main");
        return { branches, head, events };
      });

      const result = await Effect.runPromise(
        program.pipe(Effect.provide(InMemoryHistoryRepoLive))
      );

      expect(result.branches).toBeDefined();
      expect(result.branches.length).toBe(1);
      const mainBranch = result.branches[0];
      expect(mainBranch).toBeDefined();
      if (mainBranch) {
        expect(mainBranch.name).toBe("main");
        expect(mainBranch.headEventId).toBeNull();
        expect(mainBranch.rootEventId).toBeNull();
        expect(mainBranch.eventCount).toBe(0);
        expect(mainBranch.createdAt).toBeInstanceOf(Date);
      }
      expect(Option.isNone(result.head)).toBe(true);
      expect(result.events).toEqual([]);
      expect(Object.isFrozen(result.branches)).toBe(true);
      expect(Object.isFrozen(result.events)).toBe(true);
    });
  });

  // Scenario 2: Event Recording Scenario
  describe("Scenario 2: Event Recording", () => {
    it("records root event, assigns UUID, sequenceNumber 0, and returns frozen record", async () => {
      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;

        const record = yield* repo.recordEvent({
          cipherId: "qumran-scroll-01",
          branchName: "main",
          stateId: "s0-initial",
          scopeType: "matrix",
          transformationName: "caesarShift",
          matrixPayload: [
            [1, 2],
            [3, 4],
          ],
          metadata: { shift: 3 },
        });

        const head = yield* repo.getHead("main");
        const branches = yield* repo.listBranches();
        return { record, head, branches };
      });

      const { record, head, branches } = await Effect.runPromise(
        program.pipe(Effect.provide(InMemoryHistoryRepoLive))
      );

      expect(record.id).toBeDefined();
      expect(typeof record.id).toBe("string");
      expect(record.id.length).toBeGreaterThan(0);
      expect(record.cipherId).toBe("qumran-scroll-01");
      expect(record.branchName).toBe("main");
      expect(record.parentEventId).toBeNull();
      expect(record.sequenceNumber).toBe(0);
      expect(record.stateId).toBe("s0-initial");
      expect(record.scopeType).toBe("matrix");
      expect(record.transformationName).toBe("caesarShift");
      expect(record.matrixPayload).toEqual([
        [1, 2],
        [3, 4],
      ]);
      expect(record.metadata).toEqual({ shift: 3 });
      expect(record.createdAt).toBeInstanceOf(Date);

      // Deep immutability checks
      expect(Object.isFrozen(record)).toBe(true);
      expect(Object.isFrozen(record.matrixPayload)).toBe(true);
      expect(Object.isFrozen(record.matrixPayload[0])).toBe(true);
      expect(Object.isFrozen(record.metadata)).toBe(true);

      // Branch head check
      expect(Option.isSome(head)).toBe(true);
      if (Option.isSome(head)) {
        expect(head.value.id).toBe(record.id);
        expect(head.value.sequenceNumber).toBe(0);
      }

      // Branch info check
      const main = branches.find((b) => b.name === "main");
      expect(main).toBeDefined();
      if (main) {
        expect(main.headEventId).toBe(record.id);
        expect(main.rootEventId).toBe(record.id);
        expect(main.eventCount).toBe(1);
      }
    });

    it("assigns incrementing sequence numbers and links parentEventId on subsequent events", async () => {
      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;

        const event1 = yield* repo.recordEvent({
          cipherId: "qumran-scroll-01",
          branchName: "main",
          stateId: "s0",
          scopeType: "matrix",
          transformationName: "atbash",
          matrixPayload: [[5, 6]],
          metadata: {},
        });

        const event2 = yield* repo.recordEvent({
          cipherId: "qumran-scroll-01",
          branchName: "main",
          stateId: "s1",
          scopeType: "matrix",
          transformationName: "albam",
          matrixPayload: [[7, 8]],
          metadata: {},
        });

        const head = yield* repo.getHead("main");
        const events = yield* repo.getEventsByBranch("main");
        const branches = yield* repo.listBranches();

        return { event1, event2, head, events, branches };
      });

      const { event1, event2, head, events, branches } = await Effect.runPromise(
        program.pipe(Effect.provide(InMemoryHistoryRepoLive))
      );

      expect(event1.sequenceNumber).toBe(0);
      expect(event1.parentEventId).toBeNull();

      expect(event2.sequenceNumber).toBe(1);
      expect(event2.parentEventId).toBe(event1.id);

      expect(Option.isSome(head)).toBe(true);
      if (Option.isSome(head)) {
        expect(head.value.id).toBe(event2.id);
      }

      expect(events.length).toBe(2);
      expect(events[0]?.id).toBe(event1.id);
      expect(events[1]?.id).toBe(event2.id);

      const main = branches.find((b) => b.name === "main");
      expect(main?.eventCount).toBe(2);
      expect(main?.rootEventId).toBe(event1.id);
      expect(main?.headEventId).toBe(event2.id);
    });
  });

  // Scenario 3: Branch Creation from Head Scenario
  describe("Scenario 3: Branch Creation from Head", () => {
    it("creates isolated branch pointing to origin head event", async () => {
      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;

        const root = yield* repo.recordEvent({
          cipherId: "codex-sinaiticus",
          branchName: "main",
          stateId: "s0",
          scopeType: "matrix",
          transformationName: "init",
          matrixPayload: [[0]],
          metadata: {},
        });

        const branchInfo = yield* repo.createBranch(
          "hypothesis-affine",
          "main"
        );
        const branches = yield* repo.listBranches();
        const affineHead = yield* repo.getHead("hypothesis-affine");

        return { root, branchInfo, branches, affineHead };
      });

      const { root, branchInfo, branches, affineHead } = await Effect.runPromise(
        program.pipe(Effect.provide(InMemoryHistoryRepoLive))
      );

      expect(branchInfo.name).toBe("hypothesis-affine");
      expect(branchInfo.headEventId).toBe(root.id);
      expect(branchInfo.rootEventId).toBe(root.id);
      expect(branchInfo.eventCount).toBe(1);
      expect(branchInfo.createdAt).toBeInstanceOf(Date);
      expect(Object.isFrozen(branchInfo)).toBe(true);

      expect(branches.length).toBe(2);
      const names = branches.map((b) => b.name);
      expect(names).toContain("main");
      expect(names).toContain("hypothesis-affine");

      expect(Option.isSome(affineHead)).toBe(true);
      if (Option.isSome(affineHead)) {
        expect(affineHead.value.id).toBe(root.id);
      }
    });

    it("defaults to 'main' when fromBranch parameter is omitted", async () => {
      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;

        yield* repo.recordEvent({
          cipherId: "c1",
          branchName: "main",
          stateId: "s0",
          scopeType: "phrase",
          transformationName: "rot13",
          matrixPayload: [[1]],
          metadata: {},
        });

        const created = yield* repo.createBranch("hypothesis-default");
        return created;
      });

      const branch = await Effect.runPromise(
        program.pipe(Effect.provide(InMemoryHistoryRepoLive))
      );

      expect(branch.name).toBe("hypothesis-default");
      expect(branch.eventCount).toBe(1);
      expect(branch.headEventId).not.toBeNull();
    });
  });

  // Scenario 4: Branch History Isolation Scenario
  describe("Scenario 4: Branch History Isolation", () => {
    it("guarantees zero state leakage between divergent branches", async () => {
      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;

        // 1. Root event on main
        const root = yield* repo.recordEvent({
          cipherId: "isaiah-40",
          branchName: "main",
          stateId: "s0-root",
          scopeType: "matrix",
          transformationName: "rootInit",
          matrixPayload: [[1, 2]],
          metadata: { step: 0 },
        });

        // 2. Fork hypothesis branch
        yield* repo.createBranch("hypothesis-rotary", "main");

        // 3. Record on hypothesis-rotary
        const rotaryEvent = yield* repo.recordEvent({
          cipherId: "isaiah-40",
          branchName: "hypothesis-rotary",
          stateId: "s1-rotary",
          scopeType: "matrix",
          transformationName: "turningGrille",
          matrixPayload: [[3, 4]],
          metadata: { angle: 90 },
        });

        // 4. Record on main
        const mainEvent = yield* repo.recordEvent({
          cipherId: "isaiah-40",
          branchName: "main",
          stateId: "s1-main",
          scopeType: "matrix",
          transformationName: "caesarShift",
          matrixPayload: [[5, 6]],
          metadata: { shift: 5 },
        });

        // Query branch histories
        const mainHistory = yield* repo.getEventsByBranch("main");
        const rotaryHistory = yield* repo.getEventsByBranch("hypothesis-rotary");

        return { root, rotaryEvent, mainEvent, mainHistory, rotaryHistory };
      });

      const { root, rotaryEvent, mainEvent, mainHistory, rotaryHistory } =
        await Effect.runPromise(
          program.pipe(Effect.provide(InMemoryHistoryRepoLive))
        );

      // Main history must contain root and mainEvent only
      expect(mainHistory.length).toBe(2);
      expect(mainHistory[0]?.id).toBe(root.id);
      expect(mainHistory[1]?.id).toBe(mainEvent.id);
      expect(mainHistory.some((e) => e.id === rotaryEvent.id)).toBe(false);

      // Rotary history must contain root and rotaryEvent only
      expect(rotaryHistory.length).toBe(2);
      expect(rotaryHistory[0]?.id).toBe(root.id);
      expect(rotaryHistory[1]?.id).toBe(rotaryEvent.id);
      expect(rotaryHistory.some((e) => e.id === mainEvent.id)).toBe(false);

      // Check frozen histories
      expect(Object.isFrozen(mainHistory)).toBe(true);
      expect(Object.isFrozen(rotaryHistory)).toBe(true);
    });
  });

  // Scenario 5: Branch Head Retrieval Scenario
  describe("Scenario 5: Branch Head Retrieval", () => {
    it("returns Option.none() for empty branch and Option.some(head) for populated branch", async () => {
      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;

        // main starts empty
        const initialHead = yield* repo.getHead("main");

        // Record event
        const event = yield* repo.recordEvent({
          cipherId: "test-cipher",
          branchName: "main",
          stateId: "s0",
          scopeType: "word",
          transformationName: "identity",
          matrixPayload: [[0]],
          metadata: {},
        });

        const populatedHead = yield* repo.getHead("main");
        return { initialHead, populatedHead, event };
      });

      const { initialHead, populatedHead, event } = await Effect.runPromise(
        program.pipe(Effect.provide(InMemoryHistoryRepoLive))
      );

      expect(Option.isNone(initialHead)).toBe(true);
      expect(Option.isSome(populatedHead)).toBe(true);
      if (Option.isSome(populatedHead)) {
        expect(populatedHead.value.id).toBe(event.id);
        expect(populatedHead.value.stateId).toBe("s0");
      }
    });

    it("fails with HistoryRepoError when querying non-existent branch head", async () => {
      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;
        return yield* repo.getHead("non-existent-branch");
      });

      const exit = await Effect.runPromiseExit(
        program.pipe(Effect.provide(InMemoryHistoryRepoLive))
      );

      expect(Exit.isFailure(exit)).toBe(true);
      if (Exit.isFailure(exit)) {
        const cause = exit.cause;
        expect(cause._tag).toBe("Fail");
        if (cause._tag === "Fail") {
          const error = cause.error;
          expect(error).toBeInstanceOf(HistoryRepoError);
          expect(error.operation).toBe("getHead");
          expect(error.message).toContain("non-existent-branch");
        }
      }
    });
  });

  // Scenario 6: Duplicate Branch Creation Error Scenario
  describe("Scenario 6: Duplicate Branch Creation & Validation Errors", () => {
    it("fails in Effect error channel when attempting to create duplicate branch", async () => {
      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;
        yield* repo.createBranch("branch-alpha");
        return yield* repo.createBranch("branch-alpha");
      });

      const exit = await Effect.runPromiseExit(
        program.pipe(Effect.provide(InMemoryHistoryRepoLive))
      );

      expect(Exit.isFailure(exit)).toBe(true);
      if (Exit.isFailure(exit)) {
        const cause = exit.cause;
        expect(cause._tag).toBe("Fail");
        if (cause._tag === "Fail") {
          const error = cause.error;
          expect(error).toBeInstanceOf(HistoryRepoError);
          expect(error.operation).toBe("createBranch");
          expect(error.message).toContain("already exists");
        }
      }
    });

    it("fails when creating branch from non-existent origin branch", async () => {
      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;
        return yield* repo.createBranch("new-branch", "ghost-branch");
      });

      const exit = await Effect.runPromiseExit(
        program.pipe(Effect.provide(InMemoryHistoryRepoLive))
      );

      expect(Exit.isFailure(exit)).toBe(true);
      if (Exit.isFailure(exit)) {
        const cause = exit.cause;
        if (cause._tag === "Fail") {
          expect(cause.error).toBeInstanceOf(HistoryRepoError);
          expect(cause.error.operation).toBe("createBranch");
          expect(cause.error.message).toContain("ghost-branch");
        }
      }
    });

    it("fails when recording event on non-existent branch", async () => {
      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;
        return yield* repo.recordEvent({
          cipherId: "c1",
          branchName: "unknown-branch",
          stateId: "s0",
          scopeType: "matrix",
          transformationName: "shift",
          matrixPayload: [[1]],
          metadata: {},
        });
      });

      const exit = await Effect.runPromiseExit(
        program.pipe(Effect.provide(InMemoryHistoryRepoLive))
      );

      expect(Exit.isFailure(exit)).toBe(true);
      if (Exit.isFailure(exit)) {
        const cause = exit.cause;
        if (cause._tag === "Fail") {
          expect(cause.error).toBeInstanceOf(HistoryRepoError);
          expect(cause.error.operation).toBe("recordEvent");
          expect(cause.error.message).toContain("unknown-branch");
        }
      }
    });

    it("fails when getting events from non-existent branch", async () => {
      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;
        return yield* repo.getEventsByBranch("does-not-exist");
      });

      const exit = await Effect.runPromiseExit(
        program.pipe(Effect.provide(InMemoryHistoryRepoLive))
      );

      expect(Exit.isFailure(exit)).toBe(true);
      if (Exit.isFailure(exit)) {
        const cause = exit.cause;
        if (cause._tag === "Fail") {
          expect(cause.error).toBeInstanceOf(HistoryRepoError);
          expect(cause.error.operation).toBe("getEventsByBranch");
          expect(cause.error.message).toContain("does-not-exist");
        }
      }
    });
  });

  // Scenario 7: Atomic State Consistency Under Concurrency Scenario
  describe("Scenario 7: Atomic State Consistency Under Concurrency", () => {
    it("maintains strictly unique, monotonic sequence numbers across concurrent fibers", async () => {
      const CONCURRENT_COUNT = 50;

      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;

        const tasks = Array.from({ length: CONCURRENT_COUNT }, (_, i) =>
          repo.recordEvent({
            cipherId: "concurrency-test-cipher",
            branchName: "main",
            stateId: `state-concurrent-${i}`,
            scopeType: "matrix",
            transformationName: `concurrentOp-${i}`,
            matrixPayload: [[mod22(i)]],
            metadata: { index: i },
          })
        );

        const recordedRecords = yield* Effect.all(tasks, {
          concurrency: "unbounded",
        });

        const events = yield* repo.getEventsByBranch("main");
        const head = yield* repo.getHead("main");
        const branches = yield* repo.listBranches();

        return { recordedRecords, events, head, branches };
      });

      const { recordedRecords, events, head, branches } = await Effect.runPromise(
        program.pipe(Effect.provide(InMemoryHistoryRepoLive))
      );

      expect(recordedRecords.length).toBe(CONCURRENT_COUNT);
      expect(events.length).toBe(CONCURRENT_COUNT);

      // Verify all sequence numbers from 0 to CONCURRENT_COUNT - 1 are present
      const sequenceNumbers = events.map((e) => e.sequenceNumber);
      const uniqueSequenceNumbers = new Set(sequenceNumbers);
      expect(uniqueSequenceNumbers.size).toBe(CONCURRENT_COUNT);

      for (let i = 0; i < CONCURRENT_COUNT; i++) {
        expect(sequenceNumbers[i]).toBe(i);
      }

      // Verify parent linkage chain
      for (let i = 1; i < CONCURRENT_COUNT; i++) {
        const current = events[i];
        const prev = events[i - 1];
        expect(current?.parentEventId).toBe(prev?.id ?? null);
      }

      // Root event has null parent
      expect(events[0]?.parentEventId).toBeNull();

      // Head event matches last sequence number
      expect(Option.isSome(head)).toBe(true);
      if (Option.isSome(head)) {
        expect(head.value.sequenceNumber).toBe(CONCURRENT_COUNT - 1);
        const lastEvent = events[CONCURRENT_COUNT - 1];
        expect(lastEvent).toBeDefined();
        if (lastEvent) {
          expect(head.value.id).toBe(lastEvent.id);
        }
      }

      const main = branches.find((b) => b.name === "main");
      expect(main?.eventCount).toBe(CONCURRENT_COUNT);
    });
  });

  // Helper Verification: mod22 Hebrew Ring Arithmetic
  describe("mod22 Ring Arithmetic Preserves Z/22Z", () => {
    it("correctly reduces arbitrary integers to [0, 21]", () => {
      expect(mod22(0)).toBe(0);
      expect(mod22(21)).toBe(21);
      expect(mod22(22)).toBe(0);
      expect(mod22(23)).toBe(1);
      expect(mod22(44)).toBe(0);
      expect(mod22(-1)).toBe(21);
      expect(mod22(-22)).toBe(0);
      expect(mod22(-23)).toBe(21);
    });
  });
});
