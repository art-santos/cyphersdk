import { afterEach, describe, expect, it } from "bun:test";
import { createClient } from "@libsql/client";
import { Cause, Effect, Exit, Option } from "effect";
import { existsSync, rmSync } from "node:fs";
import {
  HistoryRepo,
  HistoryRepoError,
  PersistenceStorageError,
  createPrismaHistoryRepoLayer,
  mod22,
  type TransformationEventRecord,
} from "./index.ts";

describe("PrismaHistoryRepo (TB-121 LibSQL Persistent History Repository Quad)", () => {
  const tempFilesToClean: string[] = [];

  afterEach(() => {
    while (tempFilesToClean.length > 0) {
      const file = tempFilesToClean.pop();
      if (file && existsSync(file)) {
        try {
          rmSync(file, { force: true });
          if (existsSync(`${file}-wal`)) rmSync(`${file}-wal`, { force: true });
          if (existsSync(`${file}-shm`)) rmSync(`${file}-shm`, { force: true });
        } catch {
          // Ignore cleanup errors on temp files
        }
      }
    }
  });

  const getUniqueMemoryUrl = (): string =>
    "file::memory:?cache=shared";

  const getUniqueFileUrl = (): { readonly url: string; readonly path: string } => {
    const filePath = `/tmp/test-libsql-history-${Date.now()}-${Math.random().toString(36).slice(2)}.db`;
    tempFilesToClean.push(filePath);
    return {
      url: `file:${filePath}`,
      path: filePath,
    };
  };

  // Scenario 1: SQLite Database Initialization Scenario
  describe("Scenario 1: SQLite Database Initialization", () => {
    it("connects cleanly, auto-bootstraps tables/views, and seeds default 'main' branch", async () => {
      const db = getUniqueFileUrl();
      const persistentLayer = createPrismaHistoryRepoLayer({
        databaseUrl: db.url,
        cipherId: "qumran-cave-04",
      });

      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;
        const branches = yield* repo.listBranches();
        const head = yield* repo.getHead("main");
        const events = yield* repo.getEventsByBranch("main");
        return { branches, head, events };
      });

      const result = await Effect.runPromise(
        program.pipe(Effect.provide(persistentLayer))
      );

      // Verify branches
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

      // Verify head and events
      expect(Option.isNone(result.head)).toBe(true);
      expect(result.events).toEqual([]);
      expect(Object.isFrozen(result.branches)).toBe(true);
      expect(Object.isFrozen(result.events)).toBe(true);

      // Verify underlying SQLite database directly
      const directClient = createClient({ url: db.url });
      const tablesRes = await directClient.execute(
        "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name ASC;"
      );
      const tableNames = tablesRes.rows.map((r) => String(r["name"]));
      expect(tableNames).toContain("TransformationEventRecord");
      expect(tableNames).toContain("BranchRecord");

      const viewsRes = await directClient.execute(
        "SELECT name FROM sqlite_master WHERE type='view' ORDER BY name ASC;"
      );
      const viewNames = viewsRes.rows.map((r) => String(r["name"]));
      expect(viewNames).toContain("transformation_events");
      expect(viewNames).toContain("cipher_branches");
    });
  });

  // Scenario 2: Persistent Event Recording Scenario
  describe("Scenario 2: Persistent Event Recording", () => {
    it("inserts event into SQLite, assigns sequence 0, and returns deeply frozen record", async () => {
      const db = getUniqueFileUrl();
      const persistentLayer = createPrismaHistoryRepoLayer({
        databaseUrl: db.url,
        cipherId: "qumran-scroll-01",
      });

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
          metadata: { shift: 3, ring: 22 },
        });

        const head = yield* repo.getHead("main");
        const branches = yield* repo.listBranches();
        const events = yield* repo.getEventsByBranch("main");

        return { record, head, branches, events };
      });

      const { record, head, branches, events } = await Effect.runPromise(
        program.pipe(Effect.provide(persistentLayer))
      );

      // Record field validations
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
      expect(record.metadata).toEqual({ shift: 3, ring: 22 });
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

      // Branch list check
      const main = branches.find((b) => b.name === "main");
      expect(main).toBeDefined();
      if (main) {
        expect(main.headEventId).toBe(record.id);
        expect(main.rootEventId).toBe(record.id);
        expect(main.eventCount).toBe(1);
      }

      // Events query check
      expect(events.length).toBe(1);
      expect(events[0]?.id).toBe(record.id);

      // Verify row in SQLite directly
      const directClient = createClient({ url: db.url });
      const rawEvents = await directClient.execute({
        sql: "SELECT * FROM TransformationEventRecord WHERE id = ?;",
        args: [record.id],
      });
      expect(rawEvents.rows.length).toBe(1);
      expect(rawEvents.rows[0]?.["transformationName"]).toBe("caesarShift");
    });

    it("chains subsequent events with monotonic sequence numbers and parent pointers", async () => {
      const db = getUniqueFileUrl();
      const persistentLayer = createPrismaHistoryRepoLayer({
        databaseUrl: db.url,
      });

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
        program.pipe(Effect.provide(persistentLayer))
      );

      expect(event1.sequenceNumber).toBe(0);
      expect(event1.parentEventId).toBeNull();

      expect(event2.sequenceNumber).toBe(1);
      expect(event2.parentEventId).toBe(event1.id);

      expect(Option.isSome(head)).toBe(true);
      if (Option.isSome(head)) {
        expect(head.value.id).toBe(event2.id);
        expect(head.value.sequenceNumber).toBe(1);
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

  // Scenario 3: Data Persistence Across Layer Instantiations Scenario
  describe("Scenario 3: Data Persistence Across Layer Instantiations", () => {
    it("retrieves previously persisted events intact after re-instantiating the repository layer", async () => {
      const db = getUniqueFileUrl();

      // Session 1: Create layer, record event
      const layer1 = createPrismaHistoryRepoLayer({ databaseUrl: db.url });
      let recordedEventId = "";

      await Effect.runPromise(
        Effect.gen(function* () {
          const repo = yield* HistoryRepo;
          const ev = yield* repo.recordEvent({
            cipherId: "session-persistence-test",
            branchName: "main",
            stateId: "s0-persisted",
            scopeType: "matrix",
            transformationName: "albamReciprocalSubstitution",
            matrixPayload: [
              [11, 12, 13],
              [14, 15, 16],
            ],
            metadata: { step: "checkpoint-alpha", seed: 42 },
          });
          recordedEventId = ev.id;
        }).pipe(Effect.provide(layer1))
      );

      expect(recordedEventId.length).toBeGreaterThan(0);

      // Session 2: Fresh layer pointing to the exact same SQLite database file
      const layer2 = createPrismaHistoryRepoLayer({ databaseUrl: db.url });

      const reloadedData = await Effect.runPromise(
        Effect.gen(function* () {
          const repo = yield* HistoryRepo;
          const branches = yield* repo.listBranches();
          const head = yield* repo.getHead("main");
          const events = yield* repo.getEventsByBranch("main");
          return { branches, head, events };
        }).pipe(Effect.provide(layer2))
      );

      expect(reloadedData.events.length).toBe(1);
      const recoveredEvent = reloadedData.events[0];
      expect(recoveredEvent).toBeDefined();
      if (recoveredEvent) {
        expect(recoveredEvent.id).toBe(recordedEventId);
        expect(recoveredEvent.cipherId).toBe("session-persistence-test");
        expect(recoveredEvent.branchName).toBe("main");
        expect(recoveredEvent.transformationName).toBe("albamReciprocalSubstitution");
        expect(recoveredEvent.matrixPayload).toEqual([
          [11, 12, 13],
          [14, 15, 16],
        ]);
        expect(recoveredEvent.metadata).toEqual({
          step: "checkpoint-alpha",
          seed: 42,
        });
        expect(recoveredEvent.sequenceNumber).toBe(0);
        expect(recoveredEvent.createdAt).toBeInstanceOf(Date);
      }

      expect(Option.isSome(reloadedData.head)).toBe(true);
      if (Option.isSome(reloadedData.head)) {
        expect(reloadedData.head.value.id).toBe(recordedEventId);
      }

      const main = reloadedData.branches.find((b) => b.name === "main");
      expect(main?.eventCount).toBe(1);
      expect(main?.headEventId).toBe(recordedEventId);
      expect(main?.rootEventId).toBe(recordedEventId);
    });
  });

  // Scenario 4: Branch Creation in Persistent Store Scenario
  describe("Scenario 4: Branch Creation in Persistent Store", () => {
    it("inserts branch record into SQLite with matching head event ID", async () => {
      const db = getUniqueFileUrl();
      const persistentLayer = createPrismaHistoryRepoLayer({ databaseUrl: db.url });

      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;

        const rootEvent = yield* repo.recordEvent({
          cipherId: "qumran-01",
          branchName: "main",
          stateId: "s0",
          scopeType: "matrix",
          transformationName: "initSeed",
          matrixPayload: [[1, 0]],
          metadata: {},
        });

        const branchInfo = yield* repo.createBranch(
          "hypothesis-rotary",
          "main"
        );
        const branches = yield* repo.listBranches();
        const rotaryHead = yield* repo.getHead("hypothesis-rotary");

        return { rootEvent, branchInfo, branches, rotaryHead };
      });

      const { rootEvent, branchInfo, branches, rotaryHead } = await Effect.runPromise(
        program.pipe(Effect.provide(persistentLayer))
      );

      expect(branchInfo.name).toBe("hypothesis-rotary");
      expect(branchInfo.headEventId).toBe(rootEvent.id);
      expect(branchInfo.rootEventId).toBe(rootEvent.id);
      expect(branchInfo.eventCount).toBe(1);
      expect(branchInfo.createdAt).toBeInstanceOf(Date);

      expect(branches.length).toBe(2);
      expect(branches.some((b) => b.name === "hypothesis-rotary")).toBe(true);

      expect(Option.isSome(rotaryHead)).toBe(true);
      if (Option.isSome(rotaryHead)) {
        expect(rotaryHead.value.id).toBe(rootEvent.id);
      }

      // Verify row in SQLite cipher_branches view and BranchRecord table
      const directClient = createClient({ url: db.url });
      const viewRes = await directClient.execute({
        sql: "SELECT * FROM cipher_branches WHERE name = ?;",
        args: ["hypothesis-rotary"],
      });
      expect(viewRes.rows.length).toBe(1);
      expect(viewRes.rows[0]?.["headEventId"]).toBe(rootEvent.id);

      const tableRes = await directClient.execute({
        sql: "SELECT * FROM BranchRecord WHERE name = ?;",
        args: ["hypothesis-rotary"],
      });
      expect(tableRes.rows.length).toBe(1);
      expect(tableRes.rows[0]?.["headEventId"]).toBe(rootEvent.id);
    });

    it("fails with HistoryRepoError when branch name is empty", async () => {
      const db = getUniqueFileUrl();
      const persistentLayer = createPrismaHistoryRepoLayer({ databaseUrl: db.url });

      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;
        return yield* repo.createBranch("   ");
      });

      const exit = await Effect.runPromiseExit(
        program.pipe(Effect.provide(persistentLayer))
      );

      expect(Exit.isFailure(exit)).toBe(true);
      if (Exit.isFailure(exit)) {
        const errOpt = Cause.failureOption(exit.cause);
        expect(Option.isSome(errOpt)).toBe(true);
        if (Option.isSome(errOpt)) {
          expect(errOpt.value).toBeInstanceOf(HistoryRepoError);
          expect(errOpt.value.message).toContain("Branch name cannot be empty");
        }
      }
    });

    it("fails with HistoryRepoError when branch name already exists", async () => {
      const db = getUniqueFileUrl();
      const persistentLayer = createPrismaHistoryRepoLayer({ databaseUrl: db.url });

      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;
        return yield* repo.createBranch("main");
      });

      const exit = await Effect.runPromiseExit(
        program.pipe(Effect.provide(persistentLayer))
      );

      expect(Exit.isFailure(exit)).toBe(true);
      if (Exit.isFailure(exit)) {
        const errOpt = Cause.failureOption(exit.cause);
        expect(Option.isSome(errOpt)).toBe(true);
        if (Option.isSome(errOpt)) {
          expect(errOpt.value).toBeInstanceOf(HistoryRepoError);
          expect(errOpt.value.message).toContain("already exists");
        }
      }
    });

    it("fails with HistoryRepoError when origin branch does not exist", async () => {
      const db = getUniqueFileUrl();
      const persistentLayer = createPrismaHistoryRepoLayer({ databaseUrl: db.url });

      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;
        return yield* repo.createBranch("hypothesis-new", "nonexistent-branch");
      });

      const exit = await Effect.runPromiseExit(
        program.pipe(Effect.provide(persistentLayer))
      );

      expect(Exit.isFailure(exit)).toBe(true);
      if (Exit.isFailure(exit)) {
        const errOpt = Cause.failureOption(exit.cause);
        expect(Option.isSome(errOpt)).toBe(true);
        if (Option.isSome(errOpt)) {
          expect(errOpt.value).toBeInstanceOf(HistoryRepoError);
          expect(errOpt.value.message).toContain("Origin branch 'nonexistent-branch' does not exist");
        }
      }
    });
  });

  // Scenario 5: Branch DAG Lineage Query Scenario
  describe("Scenario 5: Branch DAG Lineage Query", () => {
    it("returns chronological events without leaks across divergent branches", async () => {
      const db = getUniqueFileUrl();
      const persistentLayer = createPrismaHistoryRepoLayer({ databaseUrl: db.url });

      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;

        // Root event E0 on main
        const e0 = yield* repo.recordEvent({
          cipherId: "c1",
          branchName: "main",
          stateId: "s0",
          scopeType: "matrix",
          transformationName: "rootStep",
          matrixPayload: [[0]],
          metadata: {},
        });

        // Event E1 on main
        const e1 = yield* repo.recordEvent({
          cipherId: "c1",
          branchName: "main",
          stateId: "s1",
          scopeType: "matrix",
          transformationName: "mainStep1",
          matrixPayload: [[1]],
          metadata: {},
        });

        // Fork hypothesis-rotary from main
        yield* repo.createBranch("hypothesis-rotary", "main");

        // Record E2 on hypothesis-rotary
        const e2Rotary = yield* repo.recordEvent({
          cipherId: "c1",
          branchName: "hypothesis-rotary",
          stateId: "s2-rotary",
          scopeType: "matrix",
          transformationName: "rotaryStep2",
          matrixPayload: [[20]],
          metadata: {},
        });

        // Record E2 on main
        const e2Main = yield* repo.recordEvent({
          cipherId: "c1",
          branchName: "main",
          stateId: "s2-main",
          scopeType: "matrix",
          transformationName: "mainStep2",
          matrixPayload: [[2]],
          metadata: {},
        });

        const rotaryHistory = yield* repo.getEventsByBranch("hypothesis-rotary");
        const mainHistory = yield* repo.getEventsByBranch("main");

        return { e0, e1, e2Rotary, e2Main, rotaryHistory, mainHistory };
      });

      const { e0, e1, e2Rotary, e2Main, rotaryHistory, mainHistory } =
        await Effect.runPromise(program.pipe(Effect.provide(persistentLayer)));

      // Assert hypothesis-rotary lineage: [E0, E1, e2Rotary]
      expect(rotaryHistory.length).toBe(3);
      expect(rotaryHistory[0]?.id).toBe(e0.id);
      expect(rotaryHistory[1]?.id).toBe(e1.id);
      expect(rotaryHistory[2]?.id).toBe(e2Rotary.id);
      expect(rotaryHistory[0]?.sequenceNumber).toBe(0);
      expect(rotaryHistory[1]?.sequenceNumber).toBe(1);
      expect(rotaryHistory[2]?.sequenceNumber).toBe(2);

      // Assert zero leak from main
      const rotaryIds = rotaryHistory.map((e) => e.id);
      expect(rotaryIds).not.toContain(e2Main.id);

      // Assert main lineage: [E0, E1, e2Main]
      expect(mainHistory.length).toBe(3);
      expect(mainHistory[0]?.id).toBe(e0.id);
      expect(mainHistory[1]?.id).toBe(e1.id);
      expect(mainHistory[2]?.id).toBe(e2Main.id);

      // Assert zero leak from rotary
      const mainIds = mainHistory.map((e) => e.id);
      expect(mainIds).not.toContain(e2Rotary.id);
    });

    it("fails with HistoryRepoError when querying events for nonexistent branch", async () => {
      const db = getUniqueFileUrl();
      const persistentLayer = createPrismaHistoryRepoLayer({ databaseUrl: db.url });

      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;
        return yield* repo.getEventsByBranch("phantom-branch");
      });

      const exit = await Effect.runPromiseExit(
        program.pipe(Effect.provide(persistentLayer))
      );

      expect(Exit.isFailure(exit)).toBe(true);
      if (Exit.isFailure(exit)) {
        const errOpt = Cause.failureOption(exit.cause);
        expect(Option.isSome(errOpt)).toBe(true);
        if (Option.isSome(errOpt)) {
          expect(errOpt.value).toBeInstanceOf(HistoryRepoError);
          expect(errOpt.value.message).toContain("Branch 'phantom-branch' does not exist");
        }
      }
    });
  });

  // Scenario 6: Branch Head Retrieval Scenario
  describe("Scenario 6: Branch Head Retrieval", () => {
    it("returns latest sequence event for populated branch and Option.none() for empty branch", async () => {
      const db = getUniqueFileUrl();
      const persistentLayer = createPrismaHistoryRepoLayer({ databaseUrl: db.url });

      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;

        // Empty branch head
        const emptyHead = yield* repo.getHead("main");

        // Record first event
        const e0 = yield* repo.recordEvent({
          cipherId: "c1",
          branchName: "main",
          stateId: "s0",
          scopeType: "matrix",
          transformationName: "first",
          matrixPayload: [[1]],
          metadata: {},
        });

        // Record second event
        const e1 = yield* repo.recordEvent({
          cipherId: "c1",
          branchName: "main",
          stateId: "s1",
          scopeType: "matrix",
          transformationName: "second",
          matrixPayload: [[2]],
          metadata: {},
        });

        const latestHead = yield* repo.getHead("main");

        return { emptyHead, e0, e1, latestHead };
      });

      const { emptyHead, e1, latestHead } = await Effect.runPromise(
        program.pipe(Effect.provide(persistentLayer))
      );

      expect(Option.isNone(emptyHead)).toBe(true);
      expect(Option.isSome(latestHead)).toBe(true);
      if (Option.isSome(latestHead)) {
        expect(latestHead.value.id).toBe(e1.id);
        expect(latestHead.value.sequenceNumber).toBe(1);
        expect(latestHead.value.transformationName).toBe("second");
      }
    });

    it("fails with HistoryRepoError when querying head of nonexistent branch", async () => {
      const db = getUniqueFileUrl();
      const persistentLayer = createPrismaHistoryRepoLayer({ databaseUrl: db.url });

      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;
        return yield* repo.getHead("unregistered-branch");
      });

      const exit = await Effect.runPromiseExit(
        program.pipe(Effect.provide(persistentLayer))
      );

      expect(Exit.isFailure(exit)).toBe(true);
      if (Exit.isFailure(exit)) {
        const errOpt = Cause.failureOption(exit.cause);
        expect(Option.isSome(errOpt)).toBe(true);
        if (Option.isSome(errOpt)) {
          expect(errOpt.value).toBeInstanceOf(HistoryRepoError);
          expect(errOpt.value.message).toContain("Branch 'unregistered-branch' does not exist");
        }
      }
    });
  });

  // Scenario 7: Database Error Handling Scenario
  describe("Scenario 7: Database Error Handling", () => {
    it("fails cleanly in the Effect error channel with PersistenceStorageError on invalid database URL", async () => {
      const brokenLayer = createPrismaHistoryRepoLayer({
        databaseUrl: "http://127.0.0.1:1/invalid-unreachable",
      });

      const program = Effect.gen(function* () {
        const repo = yield* HistoryRepo;
        return yield* repo.listBranches();
      });

      const exit = await Effect.runPromiseExit(
        program.pipe(Effect.provide(brokenLayer))
      );

      expect(Exit.isFailure(exit)).toBe(true);
      if (Exit.isFailure(exit)) {
        const errOpt = Cause.failureOption(exit.cause);
        expect(Option.isSome(errOpt)).toBe(true);
        if (Option.isSome(errOpt)) {
          expect(errOpt.value).toBeInstanceOf(PersistenceStorageError);
          expect(errOpt.value._tag).toBe("PersistenceStorageError");
          expect(errOpt.value.operation).toBe("initializeDatabase");
        }
      }
    });

    it("preserves Hebrew alphabet Ring Z/22Z canonical modulo arithmetic via mod22", () => {
      expect(mod22(0)).toBe(0);
      expect(mod22(21)).toBe(21);
      expect(mod22(22)).toBe(0);
      expect(mod22(23)).toBe(1);
      expect(mod22(-1)).toBe(21);
      expect(mod22(-22)).toBe(0);
      expect(mod22(-23)).toBe(21);
      expect(mod22(44)).toBe(0);
    });
  });
});
