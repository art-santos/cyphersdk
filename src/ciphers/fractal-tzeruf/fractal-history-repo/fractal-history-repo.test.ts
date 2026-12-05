/**
 * @file fractal-history-repo.test.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/fractal-history-repo
 * @description
 * Exhaustive BDD unit and integration test suite for the SQLite Fractal Run & Branch
 * History Repository Quad (Step 38o, Paradigm 8).
 *
 * Covers 8 outside-in behavioral scenarios:
 * 1. Initialize repository on in-memory SQLite (:memory:) and assert DDL execution.
 * 2. Create a fractal_run record and retrieve by ID with deep freezing.
 * 3. Insert parent and child fractal_branch_node records asserting foreign key linkage.
 * 4. Record fractal_word_sequence entries under a branch node.
 * 5. Execute recursive CTE query to walk from child node back to root seed in chronological order.
 * 6. Memoize a sterile branch and verify isBranchSterile(hash) returns true in O(1).
 * 7. Verify foreign key cascade: Deleting a run deletes all associated nodes and words.
 * 8. DevEx inspection formatters toString() and toJSON().
 */

import { describe, expect, it, beforeEach, afterEach } from "bun:test";
import {
  FractalHistoryRepository,
  fractalHistoryRepo,
  FRACTAL_HISTORY_DDL,
} from "./fractal-history-repo.ts";
import type {
  FractalRunRecord,
  BranchNodeRecord,
  WordSequenceRecord,
  LineageStep,
} from "./fractal-history-repo.types.ts";

describe("TB-152: Fractal History Repository (Step 38o)", () => {
  let repo: FractalHistoryRepository;

  beforeEach(async () => {
    repo = new FractalHistoryRepository({ dbPath: ":memory:" });
    await repo.initialize();
  });

  afterEach(async () => {
    await repo.close();
  });

  // Scenario 1: Initialize repository on in-memory SQLite (:memory:) and assert DDL execution
  describe("Scenario 1: Database Initialization & DDL Execution", () => {
    it("should initialize schema idempotently and verify all tables exist", async () => {
      // Calling initialize() a second time should be idempotent and not throw
      await repo.initialize();

      // Verify that FRACTAL_HISTORY_DDL is exposed as a non-empty string
      expect(typeof FRACTAL_HISTORY_DDL).toBe("string");
      expect(FRACTAL_HISTORY_DDL).toContain("fractal_run");
      expect(FRACTAL_HISTORY_DDL).toContain("fractal_branch_node");
      expect(FRACTAL_HISTORY_DDL).toContain("fractal_word_sequence");

      // Verify factory function works identically
      const repoFromFactory = fractalHistoryRepo({ dbPath: ":memory:" });
      await repoFromFactory.initialize();
      expect(repoFromFactory).toBeInstanceOf(FractalHistoryRepository);
      await repoFromFactory.close();
    });
  });

  // Scenario 2: Create a fractal_run record and retrieve by ID
  describe("Scenario 2: Run Record Lifecycle & Immutability", () => {
    it("should create a fractal_run record, retrieve by ID, and verify deep freezing", async () => {
      const run: FractalRunRecord = await repo.createRun({
        targetKeys: ["ברא", "שית"],
        maxDepthConfigured: 3,
      });

      expect(run.id).toBeDefined();
      expect(typeof run.id).toBe("string");
      expect(run.status).toBe("running");
      expect(run.maxDepthConfigured).toBe(3);
      expect(run.targetKeys).toEqual(["ברא", "שית"]);
      expect(run.totalNodesEvaluated).toBe(0);
      expect(run.totalWordsCataloged).toBe(0);
      expect(typeof run.createdAt).toBe("string");

      // Deep freezing validation
      expect(Object.isFrozen(run)).toBe(true);
      expect(Object.isFrozen(run.targetKeys)).toBe(true);

      // Retrieval by primary key
      const fetched = await repo.getRun(run.id);
      expect(fetched).not.toBeNull();
      expect(fetched?.id).toBe(run.id);
      expect(fetched?.targetKeys).toEqual(["ברא", "שית"]);
      expect(fetched?.status).toBe("running");

      // Retrieval via alias getRunById
      const fetchedByAlias = await repo.getRunById(run.id);
      expect(fetchedByAlias?.id).toBe(run.id);

      // Update run status and metrics
      const updated = await repo.updateRun(run.id, {
        status: "converged",
        totalNodesEvaluated: 12,
        totalWordsCataloged: 45,
        executionTimeMs: 142.5,
      });
      expect(updated?.status).toBe("converged");
      expect(updated?.totalNodesEvaluated).toBe(12);
      expect(updated?.totalWordsCataloged).toBe(45);
      expect(updated?.executionTimeMs).toBe(142.5);

      // Missing ID returns null
      const nonExistent = await repo.getRun("non-existent-uuid-0000");
      expect(nonExistent).toBeNull();
    });
  });

  // Scenario 3: Insert parent and child fractal_branch_node records asserting foreign key linkage
  describe("Scenario 3: Branch Node DAG Linkage & Foreign Keys", () => {
    it("should insert parent and child branch nodes asserting parent pointer linkage", async () => {
      const run = await repo.createRun({
        targetKeys: ["אור"],
        maxDepthConfigured: 2,
      });

      // Insert root node (depth 0, no parent)
      const rootNode: BranchNodeRecord = await repo.insertBranchNode({
        runId: run.id,
        depth: 0,
        cantorAddress: "0",
        seedWord1: "ברא",
        seedAvatar: "SAG",
        seedPermutationIndex: 0,
        matrixHash: "hash-root-node-001",
        isSterile: false,
      });

      expect(rootNode.id).toBeDefined();
      expect(rootNode.runId).toBe(run.id);
      expect(rootNode.parentNodeId).toBeUndefined();
      expect(rootNode.depth).toBe(0);
      expect(rootNode.cantorAddress).toBe("0");
      expect(rootNode.seedWord1).toBe("ברא");
      expect(rootNode.seedAvatar).toBe("SAG");
      expect(rootNode.matrixHash).toBe("hash-root-node-001");
      expect(rootNode.isSterile).toBe(false);
      expect(Object.isFrozen(rootNode)).toBe(true);

      // Insert child node (depth 1, points to rootNode.id)
      const childNode: BranchNodeRecord = await repo.insertBranchNode({
        runId: run.id,
        parentNodeId: rootNode.id,
        depth: 1,
        cantorAddress: "01",
        seedWord1: "שית",
        seedWord2: "אור",
        seedAvatar: "AV",
        seedPermutationIndex: 1,
        matrixHash: "hash-child-node-002",
        isSterile: false,
      });

      expect(childNode.id).toBeDefined();
      expect(childNode.runId).toBe(run.id);
      expect(childNode.parentNodeId).toBe(rootNode.id);
      expect(childNode.depth).toBe(1);
      expect(childNode.cantorAddress).toBe("01");
      expect(childNode.seedWord2).toBe("אור");

      // Verify retrieval by node ID
      const fetchedChild = await repo.getBranchNode(childNode.id);
      expect(fetchedChild?.id).toBe(childNode.id);
      expect(fetchedChild?.parentNodeId).toBe(rootNode.id);

      // Verify listing all nodes for a run
      const runNodes = await repo.getBranchNodesByRunId(run.id);
      expect(runNodes.length).toBe(2);
      expect(runNodes.some((n) => n.id === rootNode.id)).toBe(true);
      expect(runNodes.some((n) => n.id === childNode.id)).toBe(true);

      // Foreign key constraint enforcement: inserting node with invalid runId must reject
      await expect(
        repo.insertBranchNode({
          runId: "invalid-run-uuid-9999",
          depth: 0,
          cantorAddress: "0",
          seedWord1: "אור",
          seedAvatar: "MAH",
          seedPermutationIndex: 0,
          matrixHash: "hash-orphan",
          isSterile: false,
        })
      ).rejects.toThrow();
    });
  });

  // Scenario 4: Record fractal_word_sequence entries under a branch node
  describe("Scenario 4: Word Sequence Recording & Lexical Attributes", () => {
    it("should record multiple word sequences and retrieve them by node ID", async () => {
      const run = await repo.createRun({
        targetKeys: ["ברא", "אלהים"],
        maxDepthConfigured: 2,
      });

      const node = await repo.insertBranchNode({
        runId: run.id,
        depth: 1,
        cantorAddress: "02",
        seedWord1: "ברא",
        seedAvatar: "SAG",
        seedPermutationIndex: 0,
        matrixHash: "hash-words-node-001",
        isSterile: false,
      });

      const wordPayloads = [
        {
          nodeId: node.id,
          rayId: "horizontal-0",
          stepIndex: 0,
          wordHebrew: "ברא",
          lemma: "בָּרָא",
          strongsNumber: "H1254",
          definition: "to create, shape, form",
          gematria: 203,
          isCoherentPhrase: true,
        },
        {
          nodeId: node.id,
          rayId: "horizontal-0",
          stepIndex: 1,
          wordHebrew: "אלהים",
          lemma: "אֱלֹהִים",
          strongsNumber: "H430",
          definition: "God, divine judges",
          gematria: 86,
          isCoherentPhrase: true,
        },
        {
          nodeId: node.id,
          rayId: "main-diagonal-0",
          stepIndex: 0,
          wordHebrew: "את",
          lemma: "אֵת",
          strongsNumber: "H853",
          definition: "untranslated accusative particle",
          gematria: 401,
          isCoherentPhrase: false,
        },
      ];

      await repo.recordWordSequences(wordPayloads);

      const words: readonly WordSequenceRecord[] = await repo.getWordSequences(node.id);
      expect(words.length).toBe(3);

      const word1 = words.find((w) => w.stepIndex === 0 && w.rayId === "horizontal-0");
      expect(word1).toBeDefined();
      expect(word1?.wordHebrew).toBe("ברא");
      expect(word1?.lemma).toBe("בָּרָא");
      expect(word1?.strongsNumber).toBe("H1254");
      expect(word1?.definition).toBe("to create, shape, form");
      expect(word1?.gematria).toBe(203);
      expect(word1?.isCoherentPhrase).toBe(true);
      expect(Object.isFrozen(word1)).toBe(true);

      const word2 = words.find((w) => w.stepIndex === 1 && w.rayId === "horizontal-0");
      expect(word2?.wordHebrew).toBe("אלהים");
      expect(word2?.gematria).toBe(86);

      // Non-existent node returns empty array
      const emptyWords = await repo.getWordSequences("non-existent-node-id");
      expect(emptyWords).toEqual([]);
    });
  });

  // Scenario 5: Execute recursive CTE query to walk from child node back to root seed, asserting correct chronological order
  describe("Scenario 5: Recursive CTE Lineage Traversal", () => {
    it("should walk from child leaf node back to root seed in chronological order", async () => {
      const run = await repo.createRun({
        targetKeys: ["ברא", "שית", "אור"],
        maxDepthConfigured: 3,
      });

      // Tier 0: Root node (depth 0, generation 0)
      const rootNode = await repo.insertBranchNode({
        runId: run.id,
        depth: 0,
        cantorAddress: "0",
        seedWord1: "ברא",
        seedAvatar: "SAG",
        seedPermutationIndex: 0,
        matrixHash: "hash-gen-0",
        isSterile: false,
      });

      await repo.recordWordSequences([
        {
          nodeId: rootNode.id,
          rayId: "horizontal-0",
          stepIndex: 0,
          wordHebrew: "ברא",
          lemma: "בָּרָא",
          gematria: 203,
          isCoherentPhrase: true,
        },
      ]);

      // Tier 1: Child node (depth 1, generation 1)
      const childNode = await repo.insertBranchNode({
        runId: run.id,
        parentNodeId: rootNode.id,
        depth: 1,
        cantorAddress: "01",
        seedWord1: "שית",
        seedAvatar: "AV",
        seedPermutationIndex: 1,
        matrixHash: "hash-gen-1",
        isSterile: false,
      });

      await repo.recordWordSequences([
        {
          nodeId: childNode.id,
          rayId: "horizontal-0",
          stepIndex: 0,
          wordHebrew: "שית",
          lemma: "שִׁית",
          gematria: 710,
          isCoherentPhrase: true,
        },
      ]);

      // Tier 2: Grandchild leaf node (depth 2, generation 2)
      const leafNode = await repo.insertBranchNode({
        runId: run.id,
        parentNodeId: childNode.id,
        depth: 2,
        cantorAddress: "012",
        seedWord1: "אור",
        seedAvatar: "MAH",
        seedPermutationIndex: 2,
        matrixHash: "hash-gen-2",
        isSterile: false,
      });

      await repo.recordWordSequences([
        {
          nodeId: leafNode.id,
          rayId: "horizontal-0",
          stepIndex: 0,
          wordHebrew: "אור",
          lemma: "אוֹר",
          gematria: 207,
          isCoherentPhrase: true,
        },
      ]);

      // Execute recursive CTE lineage query from the leaf node
      const lineage: readonly LineageStep[] = await repo.getLineageHistory(leafNode.id);

      expect(lineage.length).toBe(3);
      expect(Object.isFrozen(lineage)).toBe(true);

      // Assert chronological order: Root (0) -> Child (1) -> Leaf (2)
      const step0 = lineage[0];
      const step1 = lineage[1];
      const step2 = lineage[2];

      expect(step0).toBeDefined();
      expect(step1).toBeDefined();
      expect(step2).toBeDefined();

      if (step0 && step1 && step2) {
        expect(step0.generationStep).toBe(0);
        expect(step0.nodeId).toBe(rootNode.id);
        expect(step0.depth).toBe(0);
        expect(step0.cantorAddress).toBe("0");
        expect(step0.seedAvatar).toBe("SAG");
        expect(step0.words.length).toBe(1);
        expect(step0.words[0]?.wordHebrew).toBe("ברא");

        expect(step1.generationStep).toBe(1);
        expect(step1.nodeId).toBe(childNode.id);
        expect(step1.depth).toBe(1);
        expect(step1.cantorAddress).toBe("01");
        expect(step1.seedAvatar).toBe("AV");
        expect(step1.words.length).toBe(1);
        expect(step1.words[0]?.wordHebrew).toBe("שית");

        expect(step2.generationStep).toBe(2);
        expect(step2.nodeId).toBe(leafNode.id);
        expect(step2.depth).toBe(2);
        expect(step2.cantorAddress).toBe("012");
        expect(step2.seedAvatar).toBe("MAH");
        expect(step2.words.length).toBe(1);
        expect(step2.words[0]?.wordHebrew).toBe("אור");
      }

      // Non-existent node ID returns empty lineage
      const emptyLineage = await repo.getLineageHistory("non-existent-node-id");
      expect(emptyLineage).toEqual([]);
    });
  });

  // Scenario 6: Memoize a sterile branch and verify isBranchSterile(hash) returns true
  describe("Scenario 6: Sterile Branch Memoization & O(1) Pruning", () => {
    it("should recognize sterile branches by matrixHash and memoize new ones", async () => {
      const run = await repo.createRun({
        targetKeys: ["ריק"],
        maxDepthConfigured: 1,
      });

      // Insert an explicitly sterile branch node
      await repo.insertBranchNode({
        runId: run.id,
        depth: 1,
        cantorAddress: "09",
        seedWord1: "ריק",
        seedAvatar: "BAN",
        seedPermutationIndex: 0,
        matrixHash: "sterile-matrix-sha256-abc",
        isSterile: true,
      });

      // Insert an active fertile branch node
      await repo.insertBranchNode({
        runId: run.id,
        depth: 1,
        cantorAddress: "01",
        seedWord1: "ברא",
        seedAvatar: "SAG",
        seedPermutationIndex: 0,
        matrixHash: "fertile-matrix-sha256-xyz",
        isSterile: false,
      });

      // Query sterile status
      const isDead = await repo.isBranchSterile("sterile-matrix-sha256-abc");
      expect(isDead).toBe(true);

      const isLive = await repo.isBranchSterile("fertile-matrix-sha256-xyz");
      expect(isLive).toBe(false);

      const isUnknown = await repo.isBranchSterile("completely-unseen-hash");
      expect(isUnknown).toBe(false);

      // Explicitly mark an arbitrary hash as sterile
      await repo.markBranchSterile("dynamically-pruned-hash-777");
      expect(await repo.isBranchSterile("dynamically-pruned-hash-777")).toBe(true);
    });
  });

  // Scenario 7: Verify foreign key cascade: Deleting a run deletes all associated nodes and words
  describe("Scenario 7: Foreign Key Cascading Deletion", () => {
    it("should cascade delete all branch nodes and word sequences when parent run is deleted", async () => {
      const run = await repo.createRun({
        targetKeys: ["כלה"],
        maxDepthConfigured: 2,
      });

      const node1 = await repo.insertBranchNode({
        runId: run.id,
        depth: 0,
        cantorAddress: "0",
        seedWord1: "כלה",
        seedAvatar: "SAG",
        seedPermutationIndex: 0,
        matrixHash: "hash-cascade-node-1",
        isSterile: false,
      });

      const node2 = await repo.insertBranchNode({
        runId: run.id,
        parentNodeId: node1.id,
        depth: 1,
        cantorAddress: "01",
        seedWord1: "חן",
        seedAvatar: "AV",
        seedPermutationIndex: 0,
        matrixHash: "hash-cascade-node-2",
        isSterile: false,
      });

      await repo.recordWordSequences([
        {
          nodeId: node1.id,
          rayId: "horizontal-0",
          stepIndex: 0,
          wordHebrew: "כלה",
          lemma: "כַּלָּה",
          gematria: 55,
          isCoherentPhrase: true,
        },
        {
          nodeId: node2.id,
          rayId: "horizontal-0",
          stepIndex: 0,
          wordHebrew: "חן",
          lemma: "חֵן",
          gematria: 58,
          isCoherentPhrase: true,
        },
      ]);

      // Confirm existence prior to deletion
      expect(await repo.getRun(run.id)).not.toBeNull();
      expect((await repo.getBranchNodesByRunId(run.id)).length).toBe(2);
      expect((await repo.getWordSequences(node1.id)).length).toBe(1);
      expect((await repo.getWordSequences(node2.id)).length).toBe(1);

      // Delete the run
      const deleted = await repo.deleteRun(run.id);
      expect(deleted).toBe(true);

      // Verify run is gone
      expect(await repo.getRun(run.id)).toBeNull();

      // Verify branch nodes were CASCADE deleted by SQLite
      expect(await repo.getBranchNode(node1.id)).toBeNull();
      expect(await repo.getBranchNode(node2.id)).toBeNull();
      expect((await repo.getBranchNodesByRunId(run.id)).length).toBe(0);

      // Verify word sequences were CASCADE deleted by SQLite
      expect((await repo.getWordSequences(node1.id)).length).toBe(0);
      expect((await repo.getWordSequences(node2.id)).length).toBe(0);

      // Deleting non-existent run returns false
      expect(await repo.deleteRun("non-existent-run-uuid")).toBe(false);
    });
  });

  // Scenario 8: DevEx inspection formatters toString() and toJSON()
  describe("Scenario 8: DevEx Inspection Formatters & Lifecycle", () => {
    it("should format readable inspection string via toString()", () => {
      const str = repo.toString();
      expect(typeof str).toBe("string");
      expect(str).toContain("FractalHistoryRepository");
      expect(str).toContain(":memory:");
      expect(str).toContain("isOpen=true");
    });

    it("should format JSON inspection object via toJSON()", () => {
      const json = repo.toJSON();
      expect(typeof json).toBe("object");
      expect(json.dbPath).toBe(":memory:");
      expect(json.isOpen).toBe(true);
    });

    it("should update inspection state after calling close()", async () => {
      const tempRepo = new FractalHistoryRepository({ dbPath: ":memory:" });
      await tempRepo.initialize();
      expect(tempRepo.isOpen).toBe(true);

      await tempRepo.close();
      expect(tempRepo.isOpen).toBe(false);
      expect(tempRepo.toString()).toContain("isOpen=false");
      expect(tempRepo.toJSON().isOpen).toBe(false);
    });
  });
});
