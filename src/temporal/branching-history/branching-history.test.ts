import { describe, expect, it } from "bun:test";
import {
  BranchAlreadyExistsError,
  BranchNotFoundError,
  BranchingHistoryEngine,
  mod22,
} from "./index.ts";

describe("BranchingHistoryEngine (TB-117 Git-Like Branching History Quad)", () => {
  // Scenario 1: Default Initialization Scenario
  describe("Scenario 1: Default Initialization", () => {
    it("initializes with default 'main' branch, zero events, and null head", () => {
      const engine = new BranchingHistoryEngine({ cipherId: "c1" });

      expect(engine.cipherId).toBe("c1");
      expect(engine.currentBranch).toBe("main");
      expect(engine.branchCount).toBe(1);
      expect(engine.head).toBeNull();

      const branches = engine.listBranches();
      expect(branches.length).toBe(1);
      const mainBranch = branches[0];
      expect(mainBranch).toBeDefined();
      if (mainBranch) {
        expect(mainBranch.name).toBe("main");
        expect(mainBranch.eventCount).toBe(0);
        expect(mainBranch.headEventId).toBeNull();
        expect(mainBranch.rootEventId).toBeNull();
      }
    });

    it("respects custom initialBranchName in constructor options", () => {
      const engine = new BranchingHistoryEngine({
        cipherId: "qumran-scroll-02",
        initialBranchName: "develop",
      });

      expect(engine.currentBranch).toBe("develop");
      expect(engine.branchCount).toBe(1);
      const branches = engine.listBranches();
      const firstBranch = branches[0];
      expect(firstBranch?.name).toBe("develop");
    });
  });

  // Scenario 2: Recording Transformation on Active Branch Scenario
  describe("Scenario 2: Recording Transformation on Active Branch", () => {
    it("appends an immutable transformation event, updates head and sequenceNumber", () => {
      const engine = new BranchingHistoryEngine({ cipherId: "scroll-isaiah" });

      const payload = [
        [1, 2],
        [3, 4],
      ];

      const record = engine.recordTransformation({
        stateId: "state-001",
        scopeType: "matrix",
        transformationName: "atbashSubstitution",
        matrixPayload: payload,
        metadata: { alphabet: "hebrew-22", round: 1 },
      });

      expect(record.id).toBeDefined();
      expect(typeof record.id).toBe("string");
      expect(record.cipherId).toBe("scroll-isaiah");
      expect(record.branchName).toBe("main");
      expect(record.parentEventId).toBeNull();
      expect(record.sequenceNumber).toBe(0);
      expect(record.stateId).toBe("state-001");
      expect(record.scopeType).toBe("matrix");
      expect(record.transformationName).toBe("atbashSubstitution");
      expect(record.matrixPayload).toEqual([
        [1, 2],
        [3, 4],
      ]);
      expect(record.createdAt).toBeInstanceOf(Date);

      // Deep immutability assertions
      expect(Object.isFrozen(record)).toBe(true);
      expect(Object.isFrozen(record.matrixPayload)).toBe(true);
      const firstRow = record.matrixPayload[0];
      expect(firstRow).toBeDefined();
      if (firstRow) {
        expect(Object.isFrozen(firstRow)).toBe(true);
      }
      expect(Object.isFrozen(record.metadata)).toBe(true);

      // Engine state inspection
      expect(engine.head).not.toBeNull();
      expect(engine.head?.id).toBe(record.id);

      const branches = engine.listBranches();
      const main = branches[0];
      expect(main?.eventCount).toBe(1);
      expect(main?.headEventId).toBe(record.id);
      expect(main?.rootEventId).toBe(record.id);
    });
  });

  // Scenario 3: Git-Like Forking Scenario
  describe("Scenario 3: Git-Like Forking", () => {
    it("forks a new branch pointing to current active head without switching context", () => {
      const engine = new BranchingHistoryEngine({ cipherId: "scroll-jeremiah" });

      const e1 = engine.recordTransformation({
        stateId: "s1",
        scopeType: "matrix",
        transformationName: "transposition1",
        matrixPayload: [[0, 1]],
        metadata: {},
      });

      const e2 = engine.recordTransformation({
        stateId: "s2",
        scopeType: "matrix",
        transformationName: "transposition2",
        matrixPayload: [[2, 3]],
        metadata: {},
      });

      expect(engine.head?.id).toBe(e2.id);

      const forkInfo = engine.fork("hypothesis-atbash");

      expect(forkInfo.name).toBe("hypothesis-atbash");
      expect(forkInfo.headEventId).toBe(e2.id);
      expect(forkInfo.rootEventId).toBe(e1.id);
      expect(forkInfo.eventCount).toBe(2);

      // Verify active branch remains unchanged
      expect(engine.currentBranch).toBe("main");
      expect(engine.branchCount).toBe(2);

      const branches = engine.listBranches();
      const names = branches.map((b) => b.name);
      expect(names).toContain("main");
      expect(names).toContain("hypothesis-atbash");
    });
  });

  // Scenario 4: Branch Checkout & Divergence Isolation Scenario
  describe("Scenario 4: Branch Checkout & Divergence Isolation", () => {
    it("switches context and isolates diverging transformation event lineages", () => {
      const engine = new BranchingHistoryEngine({ cipherId: "ezekiel-01" });

      const rootEvent = engine.recordTransformation({
        stateId: "root-state",
        scopeType: "matrix",
        transformationName: "rootIdentity",
        matrixPayload: [[0, 0]],
        metadata: {},
      });

      engine.fork("hypothesis-caesar");
      engine.checkout("hypothesis-caesar");
      expect(engine.currentBranch).toBe("hypothesis-caesar");

      // Record on hypothesis-caesar branch
      const caesarEvent = engine.recordTransformation({
        stateId: "caesar-state",
        scopeType: "matrix",
        transformationName: "caesarShift",
        matrixPayload: [[3, 3]],
        metadata: { shift: 3 },
      });

      expect(caesarEvent.branchName).toBe("hypothesis-caesar");
      expect(caesarEvent.parentEventId).toBe(rootEvent.id);
      expect(caesarEvent.sequenceNumber).toBe(1);

      // Checkout back to main and record on main
      engine.checkout("main");
      expect(engine.currentBranch).toBe("main");

      const atbashEvent = engine.recordTransformation({
        stateId: "atbash-state",
        scopeType: "matrix",
        transformationName: "atbashInvolution",
        matrixPayload: [[21, 21]],
        metadata: { inv: true },
      });

      expect(atbashEvent.branchName).toBe("main");
      expect(atbashEvent.parentEventId).toBe(rootEvent.id);
      expect(atbashEvent.sequenceNumber).toBe(1);

      // Verify histories are completely isolated
      const mainHistory = engine.getBranchHistory("main");
      const caesarHistory = engine.getBranchHistory("hypothesis-caesar");

      expect(mainHistory.length).toBe(2);
      expect(mainHistory[0]?.id).toBe(rootEvent.id);
      expect(mainHistory[1]?.id).toBe(atbashEvent.id);

      expect(caesarHistory.length).toBe(2);
      expect(caesarHistory[0]?.id).toBe(rootEvent.id);
      expect(caesarHistory[1]?.id).toBe(caesarEvent.id);
    });
  });

  // Scenario 5: Duplicate Fork Collision Scenario
  describe("Scenario 5: Duplicate Fork Collision", () => {
    it("throws BranchAlreadyExistsError when forking with an already existing branch name", () => {
      const engine = new BranchingHistoryEngine({ cipherId: "daniel-07" });
      engine.fork("hypothesis-atbash");

      expect(() => {
        engine.fork("hypothesis-atbash");
      }).toThrow(BranchAlreadyExistsError);

      try {
        engine.fork("hypothesis-atbash");
      } catch (error: unknown) {
        expect(error).toBeInstanceOf(BranchAlreadyExistsError);
        const existsError = error as BranchAlreadyExistsError;
        expect(existsError.branchName).toBe("hypothesis-atbash");
        expect(existsError.message).toContain("already exists");
      }
    });
  });

  // Scenario 6: Checkout Non-Existent Branch Scenario
  describe("Scenario 6: Checkout Non-Existent Branch", () => {
    it("throws BranchNotFoundError when checking out an unknown branch", () => {
      const engine = new BranchingHistoryEngine({ cipherId: "genesis-01" });

      expect(() => {
        engine.checkout("missing-branch");
      }).toThrow(BranchNotFoundError);

      try {
        engine.checkout("missing-branch");
      } catch (error: unknown) {
        expect(error).toBeInstanceOf(BranchNotFoundError);
        const notFoundError = error as BranchNotFoundError;
        expect(notFoundError.branchName).toBe("missing-branch");
        expect(notFoundError.message).toContain("does not exist");
      }
    });

    it("throws BranchNotFoundError when requesting head or history of unknown branch", () => {
      const engine = new BranchingHistoryEngine({ cipherId: "exodus-01" });

      expect(() => {
        engine.getHead("invalid");
      }).toThrow(BranchNotFoundError);

      expect(() => {
        engine.getBranchHistory("invalid");
      }).toThrow(BranchNotFoundError);
    });
  });

  // Scenario 7: Full Lineage Reconstitution Scenario
  describe("Scenario 7: Full Lineage Reconstitution", () => {
    it("reconstructs exact chronological chain of 5 events across 2 fork points", () => {
      const engine = new BranchingHistoryEngine({ cipherId: "multiverse-tree" });

      // Root branch: 2 events
      const e0 = engine.recordTransformation({
        stateId: "e0",
        scopeType: "matrix",
        transformationName: "step0",
        matrixPayload: [[0]],
        metadata: {},
      });

      const e1 = engine.recordTransformation({
        stateId: "e1",
        scopeType: "matrix",
        transformationName: "step1",
        matrixPayload: [[1]],
        metadata: {},
      });

      // Fork feature-1 from main (at e1)
      engine.fork("feature-1");
      engine.checkout("feature-1");

      const e2 = engine.recordTransformation({
        stateId: "e2",
        scopeType: "matrix",
        transformationName: "step2",
        matrixPayload: [[2]],
        metadata: {},
      });

      const e3 = engine.recordTransformation({
        stateId: "e3",
        scopeType: "matrix",
        transformationName: "step3",
        matrixPayload: [[3]],
        metadata: {},
      });

      // Fork feature-2 from feature-1 (at e3)
      engine.fork("feature-2");
      engine.checkout("feature-2");

      const e4 = engine.recordTransformation({
        stateId: "e4",
        scopeType: "matrix",
        transformationName: "step4",
        matrixPayload: [[4]],
        metadata: {},
      });

      // Lineage of feature-2 must be: e0 -> e1 -> e2 -> e3 -> e4
      const history = engine.getBranchHistory("feature-2");
      expect(history.length).toBe(5);

      expect(history[0]?.id).toBe(e0.id);
      expect(history[1]?.id).toBe(e1.id);
      expect(history[2]?.id).toBe(e2.id);
      expect(history[3]?.id).toBe(e3.id);
      expect(history[4]?.id).toBe(e4.id);

      // Verify sequence monotonicity
      for (let i = 0; i < history.length; i++) {
        const item = history[i];
        expect(item?.sequenceNumber).toBe(i);
      }

      // Verify directed parent pointers
      expect(history[0]?.parentEventId).toBeNull();
      expect(history[1]?.parentEventId).toBe(e0.id);
      expect(history[2]?.parentEventId).toBe(e1.id);
      expect(history[3]?.parentEventId).toBe(e2.id);
      expect(history[4]?.parentEventId).toBe(e3.id);
    });

    it("returns an empty frozen array when branch has no recorded events", () => {
      const engine = new BranchingHistoryEngine({ cipherId: "empty-branch" });
      const history = engine.getBranchHistory("main");
      expect(history).toEqual([]);
      expect(Object.isFrozen(history)).toBe(true);
    });
  });

  // Scenario 8: Iterable Ergonomics & DevEx Formatters Scenario
  describe("Scenario 8: Iterable Ergonomics & DevEx Formatters", () => {
    it("supports native Iterable protocol (for-of, spread)", () => {
      const engine = new BranchingHistoryEngine({ cipherId: "iterable-test" });
      engine.fork("branch-a");
      engine.fork("branch-b");

      const iterated = [...engine];
      expect(iterated.length).toBe(3);
      const names = iterated.map((b) => b.name);
      expect(names).toEqual(["main", "branch-a", "branch-b"]);
    });

    it("produces formatted string and ASCII debug table", () => {
      const engine = new BranchingHistoryEngine({ cipherId: "debug-cipher" });
      engine.recordTransformation({
        stateId: "init",
        scopeType: "matrix",
        transformationName: "initMatrix",
        matrixPayload: [[1]],
        metadata: {},
      });

      engine.fork("hypothesis-atbash");

      const summary = engine.toString();
      expect(summary).toBe(
        "BranchingHistoryEngine(cipher: debug-cipher, active: main, branches: 2)"
      );

      const table = engine.toDebugTable();
      expect(table).toContain("Branch Name");
      expect(table).toContain("Head Event ID");
      expect(table).toContain("main");
      expect(table).toContain("hypothesis-atbash");
      expect(table).toContain("*"); // active marker
    });
  });

  // Ancillary Ring Modulo tests
  describe("mod22 Ring Arithmetic", () => {
    it("correctly maps positive, zero, and negative values into [0, 21]", () => {
      expect(mod22(0)).toBe(0);
      expect(mod22(21)).toBe(21);
      expect(mod22(22)).toBe(0);
      expect(mod22(23)).toBe(1);
      expect(mod22(-1)).toBe(21);
      expect(mod22(-22)).toBe(0);
      expect(mod22(-23)).toBe(21);
    });
  });
});
