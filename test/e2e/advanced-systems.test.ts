/**
 * @file End-to-End Test Suite: 5 Advanced Cryptanalytic Subsystems
 * @module @geometry/matrix-sdk/test/e2e/advanced-systems
 *
 * ## The 50-Step Deciphering Lifecycle: Step 50 (Advanced Systems Verification)
 *
 * Exercises the 5 advanced cryptanalytic subsystems of @geometry/matrix-sdk:
 * 1. Ktiv Male / Kaser (Plene / Defective Morphological Expansion)
 * 2. Turing Crib Dragging & Key Regularity Discovery
 * 3. Autocorrelation & KL Divergence Decryption Scoring
 * 4. Toroidal Matrix Geometry & D4 Dihedral Symmetry
 * 5. Branching Hypothesis DAG with SQLite Persistence
 *
 * @example
 * ```bash
 * bun test test/e2e/advanced-systems.test.ts
 * ```
 */

import { describe, it, expect } from "bun:test";
import {
  cyphersdk,
  CipherSDK,
  safeMod22,
  build5AdvancedSystemsCatalog,
  type AdvancedSystemDescriptor,
} from "../../src/index.ts";

describe("TB-136: End-to-End 5 Advanced Cryptanalytic Subsystems", () => {
  const systems: readonly AdvancedSystemDescriptor[] = build5AdvancedSystemsCatalog();

  it("should define exactly 5 advanced subsystems", () => {
    expect(systems.length).toBe(5);
  });

  describe("Subsystem 1: Ktiv Male / Kaser Morphological Engine", () => {
    it("should resolve plene and defective forms to satisfy seal constraints", async () => {
      const ktiv = systems[0];
      expect(ktiv).toBeDefined();
      if (ktiv) {
        expect(ktiv.systemName).toContain("Ktiv Male");
        expect(await Promise.resolve(ktiv.test())).toBe(true);
      }
    });
  });

  describe("Subsystem 2: Turing Crib Dragging & Key Regularity", () => {
    it("should slide crib and recover candidate implied key residues", async () => {
      const crib = systems[1];
      expect(crib).toBeDefined();
      if (crib) {
        expect(crib.systemName).toContain("Turing Crib Dragging");
        expect(await Promise.resolve(crib.test())).toBe(true);
      }
    });
  });

  describe("Subsystem 3: Autocorrelation & KL Divergence Profiler", () => {
    it("should evaluate coincidence and entropy divergence scores", async () => {
      const auto = systems[2];
      expect(auto).toBeDefined();
      if (auto) {
        expect(auto.systemName).toContain("Autocorrelation");
        expect(await Promise.resolve(auto.test())).toBe(true);
      }
    });
  });

  describe("Subsystem 4: Toroidal Matrix Optics & D4 Dihedral Symmetry", () => {
    it("should wrap coordinates seamlessly under torus geometry and D4 actions", async () => {
      const tor = systems[3];
      expect(tor).toBeDefined();
      if (tor) {
        expect(tor.systemName).toContain("Toroidal");
        expect(await Promise.resolve(tor.test())).toBe(true);
      }
    });
  });

  describe("Subsystem 5: Branching Hypothesis Tree with SQLite Persistence", () => {
    it("should manage git-like DAG branching history via public client", async () => {
      const dag = systems[4];
      expect(dag).toBeDefined();
      if (dag) {
        expect(dag.systemName).toContain("Branching Hypothesis");
        expect(await Promise.resolve(dag.test())).toBe(true);
      }

      // Public API verification
      const tree = cyphersdk.newBranchingTree("advanced-e2e-cipher");
      expect(tree.currentBranch).toBe("main");

      tree.fork("hypothesis-atbash");
      tree.checkout("hypothesis-atbash");
      expect(tree.currentBranch).toBe("hypothesis-atbash");

      tree.fork("hypothesis-caesar");
      tree.checkout("hypothesis-caesar");
      expect(tree.currentBranch).toBe("hypothesis-caesar");

      const branchNames = tree.listBranches().map((b) => b.name);
      expect(branchNames).toContain("main");
      expect(branchNames).toContain("hypothesis-atbash");
      expect(branchNames).toContain("hypothesis-caesar");
    });
  });
});
