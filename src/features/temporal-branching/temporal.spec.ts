/**
 * @file temporal.spec.ts
 * @description Outside-In BDD Behavioral Specification for Temporal Branching Feature.
 *
 * Asserts DAG branching history operations, fork/checkout mechanics,
 * Ring $\mathbb{Z}/22\mathbb{Z}$ preservation, and LibSQL session provisioning.
 */

import { describe, expect, it } from "bun:test";
import {
  BranchingHistoryEngine,
  fork,
  checkout,
  listBranches,
  provisionLibSqlSession,
  mod22,
} from "./temporal.service.ts";

describe("Feature: Temporal Branching TyDD Specification", () => {
  describe("Scenario: Ring Z/22Z Residue Preservation", () => {
    it("should compute safe non-negative residues in Z/22Z", () => {
      expect(mod22(0)).toBe(0);
      expect(mod22(22)).toBe(0);
      expect(mod22(-1)).toBe(21);
      expect(mod22(-22)).toBe(0);
      expect(mod22(25)).toBe(3);
    });
  });

  describe("Scenario: DAG Engine Branching & Event Sourcing", () => {
    it("should initialize with default 'main' branch", () => {
      // Given a new engine instance
      const engine = new BranchingHistoryEngine({ cipherId: "cipher-scroll-01" });

      // When listing branches
      const branches = listBranches(engine);

      // Then default branch exists with zero events
      expect(branches.length).toBe(1);
      expect(branches[0]!.name).toBe("main");
      expect(branches[0]!.eventCount).toBe(0);
      expect(branches[0]!.headEventId).toBeNull();
    });

    it("should record transformation events and advance branch head", () => {
      // Given an engine
      const engine = new BranchingHistoryEngine({ cipherId: "cipher-scroll-01" });

      // When recording an event
      const event = engine.recordTransformation({
        stateId: "state-01",
        scopeType: "matrix",
        transformationName: "atbash",
        matrixPayload: [
          [21, 20],
          [19, 18],
        ],
        metadata: { ring: "Z/22Z" },
      });

      // Then event is created and branch head advances
      expect(event.cipherId).toBe("cipher-scroll-01");
      expect(event.sequenceNumber).toBe(0);
      expect(event.parentEventId).toBeNull();

      const head = engine.getHead();
      expect(head).not.toBeNull();
      expect(head!.id).toBe(event.id);
    });

    it("should fork a new branch from active head and allow checkout", () => {
      // Given an engine with an initial recorded event
      const engine = new BranchingHistoryEngine({ cipherId: "cipher-scroll-01" });
      const rootEvent = engine.recordTransformation({
        stateId: "state-01",
        scopeType: "matrix",
        transformationName: "root",
        matrixPayload: [[0, 1]],
        metadata: {},
      });

      // When forking a new branch
      const branchInfo = fork(engine, "hypothesis-caesar");

      // Then branch points to parent head
      expect(branchInfo.name).toBe("hypothesis-caesar");
      expect(branchInfo.headEventId).toBe(rootEvent.id);

      // When checking out new branch
      checkout(engine, "hypothesis-caesar");
      expect(engine.currentBranch).toBe("hypothesis-caesar");

      // And recording event on new branch
      const branchEvent = engine.recordTransformation({
        stateId: "state-02",
        scopeType: "matrix",
        transformationName: "caesar-shift",
        matrixPayload: [[3, 4]],
        metadata: {},
      });

      expect(branchEvent.branchName).toBe("hypothesis-caesar");
      expect(branchEvent.parentEventId).toBe(rootEvent.id);
      expect(branchEvent.sequenceNumber).toBe(1);
    });

    it("should throw BranchAlreadyExistsError when forking an existing branch", () => {
      // Given an engine
      const engine = new BranchingHistoryEngine({ cipherId: "cipher-scroll-01" });

      // When attempting to fork with existing name 'main'
      // Then it throws BranchAlreadyExistsError
      expect(() => fork(engine, "main")).toThrow();
    });

    it("should throw BranchNotFoundError when checking out a non-existent branch", () => {
      // Given an engine
      const engine = new BranchingHistoryEngine({ cipherId: "cipher-scroll-01" });

      // When attempting to checkout unknown branch
      // Then it throws BranchNotFoundError
      expect(() => checkout(engine, "non-existent-branch")).toThrow();
    });
  });

  describe("Scenario: LibSQL Session Provisioning", () => {
    it("should provision and close an in-memory LibSQL session", async () => {
      // Given options for in-memory session
      const options = {
        cipherId: "session-test-01",
        inMemory: true,
      };

      // When provisioned
      const session = await provisionLibSqlSession(options);

      // Then session is active and in-memory
      expect(session.cipherId).toBe("session-test-01");
      expect(session.isInMemory).toBe(true);
      expect(session.dbPath).toBe(":memory:");

      // And can be cleanly closed
      await session.close();
    });
  });
});
