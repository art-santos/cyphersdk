import { describe, expect, it } from "bun:test";
import type { Coordinate } from "../../../core/grid/grid.types.ts";
import {
  validateEulerianCircuit,
  type DirectedWordPath,
  type EulerianCircuitReport,
} from "./index.ts";

describe("TB-115: Continuous Eulerian Circuit Graph Validator Quad", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: Closed Eulerian Circuit
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Closed Eulerian Circuit", () => {
    it("validates that 3 head-to-tail paths form an unbroken closed Eulerian circuit", () => {
      const paths: readonly DirectedWordPath[] = [
        { id: "w1", word: "אור", start: [0, 0], end: [0, 2] },
        { id: "w2", word: "רפא", start: [0, 2], end: [2, 2] },
        { id: "w3", word: "אמת", start: [2, 2], end: [0, 0] },
      ];

      const report: EulerianCircuitReport = validateEulerianCircuit(paths);

      expect(report.isContinuousWalk).toBe(true);
      expect(report.isClosedCircuit).toBe(true);
      expect(report.totalSegments).toBe(3);
      expect(report.circuitLength).toBe(3);
      expect(report.orderedPathIds).toEqual(["w1", "w2", "w3"]);
      expect(report.disconnectedSegments).toEqual([]);
    });

    it("validates a 4-segment closed square loop on 4x4 matrix", () => {
      const paths: readonly DirectedWordPath[] = [
        { id: "top", start: [0, 0], end: [0, 3] },
        { id: "right", start: [0, 3], end: [3, 3] },
        { id: "bottom", start: [3, 3], end: [3, 0] },
        { id: "left", start: [3, 0], end: [0, 0] },
      ];

      const report = validateEulerianCircuit(paths);

      expect(report.isContinuousWalk).toBe(true);
      expect(report.isClosedCircuit).toBe(true);
      expect(report.totalSegments).toBe(4);
      expect(report.circuitLength).toBe(4);
      expect(report.orderedPathIds).toEqual(["top", "right", "bottom", "left"]);
      expect(report.disconnectedSegments).toHaveLength(0);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Open Continuous Trail (Non-Closed Walk)
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Open Continuous Trail (Non-Closed Walk)", () => {
    it("validates continuous open walk where terminal coordinate does not close back to origin", () => {
      const paths: readonly DirectedWordPath[] = [
        { id: "w1", word: "אור", start: [0, 0], end: [0, 2] },
        { id: "w2", word: "רפא", start: [0, 2], end: [2, 2] },
        { id: "w3", word: "שלם", start: [2, 2], end: [2, 0] },
      ];

      const report: EulerianCircuitReport = validateEulerianCircuit(paths);

      expect(report.isContinuousWalk).toBe(true);
      expect(report.isClosedCircuit).toBe(false);
      expect(report.totalSegments).toBe(3);
      expect(report.circuitLength).toBe(0);
      expect(report.orderedPathIds).toEqual(["w1", "w2", "w3"]);
      expect(report.disconnectedSegments).toEqual([]);
    });

    it("validates single-edge linear walk as open continuous walk", () => {
      const paths: readonly DirectedWordPath[] = [
        { id: "single-ray", start: [0, 0], end: [1, 2] },
      ];

      const report = validateEulerianCircuit(paths);

      expect(report.isContinuousWalk).toBe(true);
      expect(report.isClosedCircuit).toBe(false);
      expect(report.totalSegments).toBe(1);
      expect(report.circuitLength).toBe(0);
      expect(report.orderedPathIds).toEqual(["single-ray"]);
      expect(report.disconnectedSegments).toEqual([]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Disconnected Graph Segments
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Disconnected Graph Segments", () => {
    it("flags disconnected orphan segment and reports isContinuousWalk as false", () => {
      const paths: readonly DirectedWordPath[] = [
        { id: "w1", start: [0, 0], end: [0, 2] },
        { id: "w2", start: [0, 2], end: [2, 2] },
        { id: "w-orphan", start: [3, 0], end: [3, 3] },
      ];

      const report: EulerianCircuitReport = validateEulerianCircuit(paths);

      expect(report.isContinuousWalk).toBe(false);
      expect(report.isClosedCircuit).toBe(false);
      expect(report.totalSegments).toBe(3);
      expect(report.circuitLength).toBe(0);
      expect(report.orderedPathIds).toEqual(["w1", "w2"]);
      expect(report.disconnectedSegments).toEqual(["w-orphan"]);
    });

    it("identifies multiple disjoint components and reports all orphan segments", () => {
      const paths: readonly DirectedWordPath[] = [
        { id: "iso-1", start: [0, 0], end: [0, 1] },
        { id: "iso-2", start: [1, 0], end: [1, 1] },
        { id: "iso-3", start: [2, 0], end: [2, 1] },
      ];

      const report = validateEulerianCircuit(paths);

      expect(report.isContinuousWalk).toBe(false);
      expect(report.isClosedCircuit).toBe(false);
      expect(report.totalSegments).toBe(3);
      expect(report.circuitLength).toBe(0);
      expect(report.orderedPathIds.length).toBe(1);
      expect(report.disconnectedSegments.length).toBe(2);
      expect(
        report.orderedPathIds.length + report.disconnectedSegments.length
      ).toBe(3);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Unordered Path Reassembly
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Unordered Path Reassembly", () => {
    it("reconstructs continuous closed circuit from shuffled arbitrary input order", () => {
      // Original sequence: w1 -> w2 -> w3
      // Shuffled input: w3, w1, w2
      const paths: readonly DirectedWordPath[] = [
        { id: "w3", word: "אמת", start: [2, 2], end: [0, 0] },
        { id: "w1", word: "אור", start: [0, 0], end: [0, 2] },
        { id: "w2", word: "רפא", start: [0, 2], end: [2, 2] },
      ];

      const report: EulerianCircuitReport = validateEulerianCircuit(paths);

      expect(report.isContinuousWalk).toBe(true);
      expect(report.isClosedCircuit).toBe(true);
      expect(report.totalSegments).toBe(3);
      expect(report.circuitLength).toBe(3);
      expect(report.disconnectedSegments).toEqual([]);
      expect(report.orderedPathIds).toEqual(["w3", "w1", "w2"]);

      // Verify head-to-tail topological continuity
      const pathMap = new Map<string, DirectedWordPath>(
        paths.map((p) => [p.id, p])
      );
      for (let i = 0; i < report.orderedPathIds.length; i++) {
        const currId = report.orderedPathIds[i]!;
        const nextId =
          report.orderedPathIds[(i + 1) % report.orderedPathIds.length]!;
        const curr = pathMap.get(currId)!;
        const next = pathMap.get(nextId)!;
        expect(curr.end).toEqual(next.start);
      }
    });

    it("reassembles shuffled open trail into valid continuous topological sequence", () => {
      // Sequence: seg-1 -> seg-2 -> seg-3 -> seg-4
      // Shuffled: seg-3, seg-1, seg-4, seg-2
      const paths: readonly DirectedWordPath[] = [
        { id: "seg-3", start: [1, 2], end: [2, 2] },
        { id: "seg-1", start: [0, 0], end: [0, 2] },
        { id: "seg-4", start: [2, 2], end: [3, 2] },
        { id: "seg-2", start: [0, 2], end: [1, 2] },
      ];

      const report = validateEulerianCircuit(paths);

      expect(report.isContinuousWalk).toBe(true);
      expect(report.isClosedCircuit).toBe(false);
      expect(report.totalSegments).toBe(4);
      expect(report.circuitLength).toBe(0);
      expect(report.orderedPathIds).toEqual([
        "seg-1",
        "seg-2",
        "seg-3",
        "seg-4",
      ]);
      expect(report.disconnectedSegments).toEqual([]);

      // Verify open head-to-tail chain
      const pathMap = new Map<string, DirectedWordPath>(
        paths.map((p) => [p.id, p])
      );
      for (let i = 0; i < report.orderedPathIds.length - 1; i++) {
        const curr = pathMap.get(report.orderedPathIds[i]!)!;
        const next = pathMap.get(report.orderedPathIds[i + 1]!)!;
        expect(curr.end).toEqual(next.start);
      }
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Deep Immutability
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Deep Immutability", () => {
    it("asserts report object and child arrays are deep-frozen via Object.isFrozen", () => {
      const paths: readonly DirectedWordPath[] = [
        { id: "w1", start: [0, 0], end: [0, 1] },
        { id: "w2", start: [0, 1], end: [0, 0] },
      ];

      const report = validateEulerianCircuit(paths);

      expect(Object.isFrozen(report)).toBe(true);
      expect(Object.isFrozen(report.orderedPathIds)).toBe(true);
      expect(Object.isFrozen(report.disconnectedSegments)).toBe(true);
    });

    it("deeply freezes report on disconnected or empty graph input", () => {
      const emptyReport = validateEulerianCircuit([]);
      expect(Object.isFrozen(emptyReport)).toBe(true);
      expect(Object.isFrozen(emptyReport.orderedPathIds)).toBe(true);
      expect(Object.isFrozen(emptyReport.disconnectedSegments)).toBe(true);

      const disjointPaths: readonly DirectedWordPath[] = [
        { id: "a", start: [0, 0], end: [0, 1] },
        { id: "b", start: [2, 2], end: [2, 3] },
      ];
      const disjointReport = validateEulerianCircuit(disjointPaths);
      expect(Object.isFrozen(disjointReport)).toBe(true);
      expect(Object.isFrozen(disjointReport.orderedPathIds)).toBe(true);
      expect(Object.isFrozen(disjointReport.disconnectedSegments)).toBe(true);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Boundary and Edge Cases
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Boundary and Edge Cases", () => {
    it("returns empty report when input paths array is empty", () => {
      const report = validateEulerianCircuit([]);

      expect(report.isContinuousWalk).toBe(false);
      expect(report.isClosedCircuit).toBe(false);
      expect(report.totalSegments).toBe(0);
      expect(report.circuitLength).toBe(0);
      expect(report.orderedPathIds).toEqual([]);
      expect(report.disconnectedSegments).toEqual([]);
    });

    it("validates single self-loop path as both continuous walk and closed circuit", () => {
      const paths: readonly DirectedWordPath[] = [
        { id: "loop", word: "חוג", start: [1, 1], end: [1, 1] },
      ];

      const report = validateEulerianCircuit(paths);

      expect(report.isContinuousWalk).toBe(true);
      expect(report.isClosedCircuit).toBe(true);
      expect(report.totalSegments).toBe(1);
      expect(report.circuitLength).toBe(1);
      expect(report.orderedPathIds).toEqual(["loop"]);
      expect(report.disconnectedSegments).toEqual([]);
    });

    it("handles complex 2-cycle multi-segment path correctly", () => {
      const paths: readonly DirectedWordPath[] = [
        { id: "forward", start: [1, 0], end: [1, 3] },
        { id: "backward", start: [1, 3], end: [1, 0] },
      ];

      const report = validateEulerianCircuit(paths);

      expect(report.isContinuousWalk).toBe(true);
      expect(report.isClosedCircuit).toBe(true);
      expect(report.totalSegments).toBe(2);
      expect(report.circuitLength).toBe(2);
      expect(report.orderedPathIds).toEqual(["forward", "backward"]);
    });
  });
});
