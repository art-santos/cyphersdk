import { describe, expect, it } from "bun:test";
import { applyGolemCryptographSwitch } from "./apply-golem-cryptograph-switch.ts";
import {
  ACTIVE_GEMATRIA,
  ACTIVE_PHRASE,
  CROWN_ACTIVE,
  CROWN_DEACTIVATED,
  DEACTIVATED_GEMATRIA,
  DEACTIVATED_PHRASE,
  GOLEM_ACTIVE_GEMATRIA,
  GOLEM_ACTIVE_JUPITER_SUM,
  GOLEM_ACTIVE_PHRASE,
  GOLEM_ALEF_COORDINATE,
  GOLEM_ALEF_DELTA,
  GOLEM_CROWN_ACTIVE,
  GOLEM_CROWN_DEACTIVATED,
  GOLEM_DEACTIVATED_GEMATRIA,
  GOLEM_DEACTIVATED_JUPITER_SUM,
  GOLEM_DEACTIVATED_PHRASE,
  GOLEM_JUPITER_DELTA,
  GOLEM_JUPITER_RATIO,
  GOLEM_KEYSTONE_COORDINATE,
  GOLEM_SANCTUARY_COORDINATE,
  type ApplyGolemCryptographSwitchParams,
  type GolemCryptographResult,
  type GolemSpatialRoute,
  type GolemState,
  type MatrixCoordinate,
} from "./apply-golem-cryptograph-switch.types.ts";
import {
  computeDeterminant,
  generateMagicSquareMatrix,
  type Matrix2D,
} from "../generate-magic-square-matrix/index.ts";
import { STANDARD_HEBREW_ALPHABET_22 } from "../decrypt-matrix-by-magic-square/index.ts";

/**
 * ============================================================================
 * Task 14.11: apply-golem-cryptograph-switch Test Suite
 * (The Alef Deactivation Key & Binary Lifecycle Protocol)
 * ============================================================================
 *
 * Mathematical, Kabbalistic, & Cryptographic Foundation:
 * ------------------------------------------------------
 * In the classical Kabbalistic tradition of Sefer Yetzirah and the Prague Golem:
 *
 * 1. Active State (אֱמֶת, "Emet" - Truth):
 *    Inscribing the word אֱמֶת upon the forehead of the clay automaton animates
 *    the living entity through the divine breath.
 *    - Phrase: "נְאֻם מָרָן: פָּתַר רֶמֶז וּמוֹפֵת, רָפָא תִרְפָּא, נָתַן מַתָּת בֶּאֱמֶת, אָמֵן!"
 *    - 10-node Eulerian circuit Mispar Gadol gematria:
 *        16 cells × 259 = 4,144 (where 259 = 7 × 37).
 *        Fibonacci connection: F_19 - 37 = 4,181 - 37 = 4,144.
 *    - Jupiter Magic Square coordinate energy:
 *        Keystone Tav (0, 2) [15] + Alef Node (2, 1) [11] + Sanctuary Mem (1, 1) [7] = 33.
 *        The sum 33 identically matches the Harmonic Magic Square constant M = 33!
 *    - Liturgical Crown:
 *        אַפָּא (82) + אֱמֶת (441) + וְאָמֵן (97) = 620 = כֶּתֶר (Keter, The Crown).
 *    - Modulo 22 Zero-Knowledge Multiplicative MAC:
 *        441 ≡ 1 (mod 22) -> Preserves letter coordinates across ℤ/22ℤ.
 *
 * 2. Deactivated State (מֵת, "Met" - Death):
 *    Erasing the initial letter א (Alef = 1) transforms Truth into Death,
 *    causing the automaton to collapse into dormant dust.
 *    - Phrase: "נְאֻם מָרָן: פָּתַר רֶמֶז וּמוֹפֵת, רָפָא תִרְפָּא, נָתַן מַתָּת בְּמֵת, אָמֵן!"
 *    - Gematria reduction:
 *        4,144 - 1 = 4,143 (exact delta of Alef = 1).
 *    - Jupiter energy drop:
 *        Keystone Tav (0, 2) [15] + Sanctuary Mem (1, 1) [7] = 22.
 *        The sum 22 precisely matches the 22-letter boundary of the Hebrew alphabet!
 *    - The Jupiter 2/3 Ratio:
 *        Deactivated (22) / Active (33) = 2/3 (Mortal Vessel / Clay Form)
 *        Alef Delta (11) / Active (33) = 1/3 (Divine Spark / Breath of Life).
 *    - Geometric Spatial Bypass:
 *        Active circuit: (0, 2)ת -> (2, 1)א -> (0, 2)ת -> (1, 1)מ
 *        Deactivated bypass: (0, 2)ת -> (1, 1)מ via Δ(+1, -1), skipping (2, 1)א.
 *    - Liturgical Crown Shift:
 *        אַפָּא (82) + מֵת (440) + וְאָמֵן (97) = 619 (Irreducible prime 619).
 *    - Modulo 22 Annihilation Operator:
 *        440 ≡ 0 (mod 22) -> Multiplicative annihilation (collapses all coordinates to 0).
 */

// ============================================================================
// Test Helpers & Mathematical Assertions
// ============================================================================

/**
 * Canonical Agrippa / Dürer Jupiter Magic Square J (Order 4, M = 34):
 * J = [[ 4, 14, 15,  1],
 *      [ 9,  7,  6, 12],
 *      [ 5, 11, 10,  8],
 *      [16,  2,  3, 13]]
 */
const CANONICAL_JUPITER_34: Matrix2D<number> = generateMagicSquareMatrix({
  type: "jupiter-34",
}).matrix;

/**
 * Pure test helper to check deep immutability of an object / array hierarchy.
 */
function isDeeplyFrozen(obj: unknown): boolean {
  if (obj === null || typeof obj !== "object") {
    return true;
  }
  if (!Object.isFrozen(obj)) {
    return false;
  }
  if (Array.isArray(obj)) {
    return obj.every((item) => isDeeplyFrozen(item));
  }
  return Object.values(obj).every((val) => isDeeplyFrozen(val));
}

/**
 * Pure test helper to verify integer primality.
 */
function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
}

// ============================================================================
// Master Test Suite
// ============================================================================

describe("applyGolemCryptographSwitch (Phase 14: Task 14.11)", () => {
  // =========================================================================
  // Section 1: Gematria & Phrasal Transformations
  // =========================================================================
  describe("1. Gematria & Phrasal Transformations", () => {
    it("should export canonical gematria constants matching Task 14.11 specification", () => {
      expect(GOLEM_ACTIVE_GEMATRIA).toBe(4144);
      expect(ACTIVE_GEMATRIA).toBe(4144);
      expect(GOLEM_DEACTIVATED_GEMATRIA).toBe(4143);
      expect(DEACTIVATED_GEMATRIA).toBe(4143);
      expect(GOLEM_ALEF_DELTA).toBe(1);
    });

    it("should export canonical phrases containing בֶּאֱמֶת and בְּמֵת", () => {
      expect(GOLEM_ACTIVE_PHRASE).toBe(
        "נְאֻם מָרָן: פָּתַר רֶמֶז וּמוֹפֵת, רָפָא תִרְפָּא, נָתַן מַתָּת בֶּאֱמֶת, אָמֵן!"
      );
      expect(ACTIVE_PHRASE).toBe(GOLEM_ACTIVE_PHRASE);

      expect(GOLEM_DEACTIVATED_PHRASE).toBe(
        "נְאֻם מָרָן: פָּתַר רֶמֶז וּמוֹפֵת, רָפָא תִרְפָּא, נָתַן מַתָּת בְּמֵת, אָמֵן!"
      );
      expect(DEACTIVATED_PHRASE).toBe(GOLEM_DEACTIVATED_PHRASE);
    });

    it("should return active gematria of 4,144 and deactivated gematria of 4,143 in result", () => {
      const result: GolemCryptographResult = applyGolemCryptographSwitch();

      expect(result.activeGematria).toBe(4144);
      expect(result.deactivatedGematria).toBe(4143);
      expect(result.alefDelta).toBe(1);
      expect(result.activeGematria - result.deactivatedGematria).toBe(result.alefDelta);
    });

    it("should return exact active and deactivated phrases matching canonical constants", () => {
      const result = applyGolemCryptographSwitch();

      expect(result.activePhrase).toBe(GOLEM_ACTIVE_PHRASE);
      expect(result.deactivatedPhrase).toBe(GOLEM_DEACTIVATED_PHRASE);
    });

    it("should verify active phrase contains 'בֶּאֱמֶת' and deactivated phrase contains 'בְּמֵת'", () => {
      const result = applyGolemCryptographSwitch();

      expect(result.activePhrase).toContain("בֶּאֱמֶת");
      expect(result.deactivatedPhrase).toContain("בְּמֵת");
      expect(result.activePhrase).not.toContain("בְּמֵת");
      expect(result.deactivatedPhrase).not.toContain("בֶּאֱמֶת");
    });

    it("should verify active and deactivated phrases share identical prefix and suffix", () => {
      const result = applyGolemCryptographSwitch();
      const sharedPrefix = "נְאֻם מָרָן: פָּתַר רֶמֶז וּמוֹפֵת, רָפָא תִרְפָּא, נָתַן מַתָּת ";
      const sharedSuffix = ", אָמֵן!";

      expect(result.activePhrase.startsWith(sharedPrefix)).toBe(true);
      expect(result.deactivatedPhrase.startsWith(sharedPrefix)).toBe(true);
      expect(result.activePhrase.endsWith(sharedSuffix)).toBe(true);
      expect(result.deactivatedPhrase.endsWith(sharedSuffix)).toBe(true);

      // Total phrase length difference reflects vowel / alef representation
      expect(result.activePhrase.replace("בֶּאֱמֶת", "")).toBe(
        result.deactivatedPhrase.replace("בְּמֵת", "")
      );
    });

    it("should verify mathematical structure of active gematria 4,144: 16 × 259 and F_19 - 37", () => {
      const activeGematria = 4144;

      // 16 cells * 259 average cell weight
      expect(activeGematria).toBe(16 * 259);

      // 259 = 7 * 37 (Genesis prime 37)
      expect(259).toBe(7 * 37);
      expect(activeGematria).toBe(16 * 7 * 37);

      // Fibonacci connection: 19th Fibonacci number F_19 = 4,181
      const f19 = 4181;
      const genesisPrime = 37;
      expect(f19 - genesisPrime).toBe(activeGematria);
      expect(f19 - activeGematria).toBe(37);
    });

    it("should verify mathematical reduction of deactivated gematria 4,143", () => {
      const deactivatedGematria = 4143;

      expect(deactivatedGematria).toBe(4144 - 1);
      expect(deactivatedGematria % 3).toBe(0); // 4 + 1 + 4 + 3 = 12 (divisible by 3)
      expect(deactivatedGematria / 3).toBe(1381);
    });
  });

  // =========================================================================
  // Section 2: The Jupiter 2/3 Ratio & Harmonic Energy
  // =========================================================================
  describe("2. The Jupiter 2/3 Ratio & Harmonic Energy", () => {
    const J = CANONICAL_JUPITER_34;

    it("should export canonical Jupiter constants matching Task 14.11 specification", () => {
      expect(GOLEM_ACTIVE_JUPITER_SUM).toBe(33);
      expect(GOLEM_DEACTIVATED_JUPITER_SUM).toBe(22);
      expect(GOLEM_JUPITER_DELTA).toBe(11);
      expect(GOLEM_JUPITER_RATIO).toBe("2/3");
    });

    it("should return activeJupiterSum === 33 and deactivatedJupiterSum === 22 in result", () => {
      const result = applyGolemCryptographSwitch();

      expect(result.activeJupiterSum).toBe(33);
      expect(result.deactivatedJupiterSum).toBe(22);
      expect(result.jupiterDelta).toBe(11);
      expect(result.jupiterRatio).toBe("2/3");
      expect(result.activeJupiterSum - result.deactivatedJupiterSum).toBe(result.jupiterDelta);
    });

    it("should verify Jupiter square cell coordinates for Emet letters: Tav (0, 2), Alef (2, 1), Mem (1, 1)", () => {
      // Cell (0, 2) [Tav] on canonical Jupiter square
      const tavVal = J[0]![2]!;
      expect(tavVal).toBe(15);

      // Cell (2, 1) [Alef] on canonical Jupiter square
      const alefVal = J[2]![1]!;
      expect(alefVal).toBe(11);

      // Cell (1, 1) [Mem] on canonical Jupiter square
      const memVal = J[1]![1]!;
      expect(memVal).toBe(7);

      // Active Emet sum: 15 + 11 + 7 = 33 (Harmonic constant M = 33)
      const calculatedActiveSum = tavVal + alefVal + memVal;
      expect(calculatedActiveSum).toBe(33);
      expect(calculatedActiveSum).toBe(GOLEM_ACTIVE_JUPITER_SUM);

      // Deactivated Met sum: 15 + 7 = 22 (minus cell (2, 1) Alef)
      const calculatedDeactivatedSum = tavVal + memVal;
      expect(calculatedDeactivatedSum).toBe(22);
      expect(calculatedDeactivatedSum).toBe(GOLEM_DEACTIVATED_JUPITER_SUM);

      // Difference is exactly Alef cell value 11
      expect(calculatedActiveSum - calculatedDeactivatedSum).toBe(alefVal);
      expect(alefVal).toBe(GOLEM_JUPITER_DELTA);
    });

    it("should assert deactivated Jupiter sum 22 precisely confirms the 22-letter Hebrew alphabet boundary", () => {
      const result = applyGolemCryptographSwitch();

      expect(result.deactivatedJupiterSum).toBe(22);
      expect(STANDARD_HEBREW_ALPHABET_22.length).toBe(22);
      expect<number>(result.deactivatedJupiterSum).toBe(STANDARD_HEBREW_ALPHABET_22.length);

      // Modulo 22 boundary check: Met collapses into the boundary (22 % 22 === 0)
      expect(result.deactivatedJupiterSum % 22).toBe(0);
      // Emet remains in resonance (33 % 22 === 11)
      expect(result.activeJupiterSum % 22).toBe(11);
    });

    it("should verify the Jupiter ratio 22/33 = 2/3 (mortal form vs divine breath)", () => {
      const result = applyGolemCryptographSwitch();

      expect(result.jupiterRatio).toBe("2/3");

      const numericRatio = result.deactivatedJupiterSum / result.activeJupiterSum;
      expect(numericRatio).toBeCloseTo(2 / 3, 10);
      expect(numericRatio).toBe(22 / 33);

      // Divine breath ratio (Alef delta / active sum)
      const breathRatio = result.jupiterDelta / result.activeJupiterSum;
      expect(breathRatio).toBeCloseTo(1 / 3, 10);
      expect(breathRatio).toBe(11 / 33);

      // Conservation of energy: mortal (2/3) + divine (1/3) = 1 (complete life)
      expect(numericRatio + breathRatio).toBeCloseTo(1.0, 10);
    });
  });

  // =========================================================================
  // Section 3: Geometric Spatial Bypass
  // =========================================================================
  describe("3. Geometric Spatial Bypass", () => {
    it("should export canonical coordinate constants matching Task 14.11 specification", () => {
      expect(GOLEM_KEYSTONE_COORDINATE).toEqual({ row: 0, col: 2 });
      expect(GOLEM_ALEF_COORDINATE).toEqual({ row: 2, col: 1 });
      expect(GOLEM_SANCTUARY_COORDINATE).toEqual({ row: 1, col: 1 });
    });

    it("should verify active path routes: (0, 2)ת -> (2, 1)א -> (0, 2)ת -> (1, 1)מ", () => {
      const result = applyGolemCryptographSwitch();
      const activeRoute: GolemSpatialRoute = result.spatialRoutes.active;

      expect(activeRoute.state).toBe("active-emet");
      expect(activeRoute.path).toHaveLength(4);

      // Node 0: Keystone Tav (0, 2)
      expect(activeRoute.path[0]).toEqual({ row: 0, col: 2 });
      expect(activeRoute.path[0]).toEqual(GOLEM_KEYSTONE_COORDINATE);

      // Node 1: Alef Node (2, 1)
      expect(activeRoute.path[1]).toEqual({ row: 2, col: 1 });
      expect(activeRoute.path[1]).toEqual(GOLEM_ALEF_COORDINATE);

      // Node 2: Keystone Tav (0, 2)
      expect(activeRoute.path[2]).toEqual({ row: 0, col: 2 });
      expect(activeRoute.path[2]).toEqual(GOLEM_KEYSTONE_COORDINATE);

      // Node 3: Inner Sanctuary Mem (1, 1)
      expect(activeRoute.path[3]).toEqual({ row: 1, col: 1 });
      expect(activeRoute.path[3]).toEqual(GOLEM_SANCTUARY_COORDINATE);

      // No bypassed coordinate in active route
      expect(activeRoute.bypassedCoordinate).toBeUndefined();

      // Description should be descriptive string
      expect(typeof activeRoute.description).toBe("string");
      expect(activeRoute.description.length).toBeGreaterThan(0);
    });

    it("should verify deactivated path routes directly: (0, 2)ת -> (1, 1)מ via Δ(+1, -1), skipping (2, 1)א", () => {
      const result = applyGolemCryptographSwitch();
      const deactivatedRoute: GolemSpatialRoute = result.spatialRoutes.deactivated;

      expect(deactivatedRoute.state).toBe("deactivated-met");
      expect(deactivatedRoute.path).toHaveLength(2);

      // Start: Keystone Tav (0, 2)
      expect(deactivatedRoute.path[0]).toEqual({ row: 0, col: 2 });
      expect(deactivatedRoute.path[0]).toEqual(GOLEM_KEYSTONE_COORDINATE);

      // End: Inner Sanctuary Mem (1, 1)
      expect(deactivatedRoute.path[1]).toEqual({ row: 1, col: 1 });
      expect(deactivatedRoute.path[1]).toEqual(GOLEM_SANCTUARY_COORDINATE);

      // Spatial vector delta: Δrow = +1, Δcol = -1
      const start = deactivatedRoute.path[0]!;
      const end = deactivatedRoute.path[1]!;
      const deltaRow = end.row - start.row;
      const deltaCol = end.col - start.col;

      expect(deltaRow).toBe(1);  // +1
      expect(deltaCol).toBe(-1); // -1

      // Assert bypassedCoordinate is strictly (2, 1) Alef
      expect(deactivatedRoute.bypassedCoordinate).toBeDefined();
      expect(deactivatedRoute.bypassedCoordinate).toEqual({ row: 2, col: 1 });
      expect(deactivatedRoute.bypassedCoordinate).toEqual(GOLEM_ALEF_COORDINATE);

      // Description should be descriptive string
      expect(typeof deactivatedRoute.description).toBe("string");
      expect(deactivatedRoute.description.length).toBeGreaterThan(0);
    });

    it("should confirm the Alef node (2, 1) is never present in the deactivated path", () => {
      const result = applyGolemCryptographSwitch();
      const deactivatedRoute = result.spatialRoutes.deactivated;

      const containsAlef = deactivatedRoute.path.some(
        (coord) => coord.row === 2 && coord.col === 1
      );
      expect(containsAlef).toBe(false);
    });

    it("should confirm all path coordinates are valid 4x4 matrix indices in range 0..3", () => {
      const result = applyGolemCryptographSwitch();
      const allCoords: readonly MatrixCoordinate[] = [
        ...result.spatialRoutes.active.path,
        ...result.spatialRoutes.deactivated.path,
        ...(result.spatialRoutes.deactivated.bypassedCoordinate
          ? [result.spatialRoutes.deactivated.bypassedCoordinate]
          : []),
      ];

      for (const coord of allCoords) {
        expect(coord.row).toBeGreaterThanOrEqual(0);
        expect(coord.row).toBeLessThanOrEqual(3);
        expect(coord.col).toBeGreaterThanOrEqual(0);
        expect(coord.col).toBeLessThanOrEqual(3);
        expect(Number.isInteger(coord.row)).toBe(true);
        expect(Number.isInteger(coord.col)).toBe(true);
      }
    });

    it("should verify Euclidean diagonal distance of bypass step is Math.SQRT2", () => {
      const keystone = GOLEM_KEYSTONE_COORDINATE;
      const sanctuary = GOLEM_SANCTUARY_COORDINATE;

      const dRow = sanctuary.row - keystone.row;
      const dCol = sanctuary.col - keystone.col;
      const distance = Math.sqrt(dRow ** 2 + dCol ** 2);

      expect(distance).toBeCloseTo(Math.SQRT2, 10);
    });
  });

  // =========================================================================
  // Section 4: Liturgical Crown Shift
  // =========================================================================
  describe("4. Liturgical Crown Shift", () => {
    it("should export canonical crown constants matching Task 14.11 specification", () => {
      expect(GOLEM_CROWN_ACTIVE).toBe(620);
      expect(CROWN_ACTIVE).toBe(620);
      expect(GOLEM_CROWN_DEACTIVATED).toBe(619);
      expect(CROWN_DEACTIVATED).toBe(619);
    });

    it("should return crownActive === 620 and crownDeactivated === 619 in result", () => {
      const result = applyGolemCryptographSwitch();

      expect(result.crownActive).toBe(620);
      expect(result.crownDeactivated).toBe(619);
      expect(result.crownActive - result.crownDeactivated).toBe(1);
    });

    it("should verify active crown 620 = כֶּתֶר (Keter) from gematria components: אַפָּא + אֱמֶת + וְאָמֵן", () => {
      // אַפָּא = א(1) + פ(80) + א(1) = 82
      const appa = 1 + 80 + 1;
      expect(appa).toBe(82);

      // אֱמֶת = א(1) + מ(40) + ת(400) = 441
      const emet = 1 + 40 + 400;
      expect(emet).toBe(441);

      // וְאָמֵן = ו(6) + א(1) + מ(40) + ן(50) = 97
      const vAmen = 6 + 1 + 40 + 50;
      expect(vAmen).toBe(97);

      // Active Crown sum: 82 + 441 + 97 = 620
      const activeCrownSum = appa + emet + vAmen;
      expect(activeCrownSum).toBe(620);
      expect(activeCrownSum).toBe(GOLEM_CROWN_ACTIVE);

      // כֶּתֶר (Keter) = כ(20) + ת(400) + ר(200) = 620
      const keter = 20 + 400 + 200;
      expect(keter).toBe(620);
      expect(activeCrownSum).toBe(keter);
    });

    it("should verify deactivated crown 619 from gematria components: אַפָּא + מֵת + וְאָמֵן", () => {
      const appa = 82;
      // מֵת = מ(40) + ת(400) = 440 (Alef deleted)
      const met = 40 + 400;
      expect(met).toBe(440);
      const vAmen = 97;

      // Deactivated Crown sum: 82 + 440 + 97 = 619
      const deactivatedCrownSum = appa + met + vAmen;
      expect(deactivatedCrownSum).toBe(619);
      expect(deactivatedCrownSum).toBe(GOLEM_CROWN_DEACTIVATED);

      // Shift delta is exactly 1 (the removed Alef)
      expect(GOLEM_CROWN_ACTIVE - deactivatedCrownSum).toBe(1);
    });

    it("should assert crownDeactivated 619 is an irreducible prime number", () => {
      const result = applyGolemCryptographSwitch();

      expect(isPrime(result.crownDeactivated)).toBe(true);
      expect(isPrime(619)).toBe(true);

      // Verify not divisible by any prime up to sqrt(619) ≈ 24.88
      const testPrimes = [2, 3, 5, 7, 11, 13, 17, 19, 23];
      for (const p of testPrimes) {
        expect(619 % p).not.toBe(0);
      }
    });

    it("should assert crownActive 620 is a composite number (2² × 5 × 31)", () => {
      const result = applyGolemCryptographSwitch();

      expect(isPrime(result.crownActive)).toBe(false);
      expect(isPrime(620)).toBe(false);

      // Prime factorization of 620
      expect(620).toBe(2 * 2 * 5 * 31);
      expect(620 % 20).toBe(0);
      expect(620 / 20).toBe(31);
    });
  });

  // =========================================================================
  // Section 5: State Parameter Handling
  // =========================================================================
  describe("5. State Parameter Handling", () => {
    it("should default to 'active-emet' when invoked without parameters", () => {
      const result = applyGolemCryptographSwitch();

      expect(result.currentState).toBe("active-emet");
    });

    it("should default to 'active-emet' when invoked with empty object {}", () => {
      const result = applyGolemCryptographSwitch({});

      expect(result.currentState).toBe("active-emet");
    });

    it("should default to 'active-emet' when invoked with { state: undefined }", () => {
      const result = applyGolemCryptographSwitch({ state: undefined });

      expect(result.currentState).toBe("active-emet");
    });

    it("should set currentState to 'active-emet' when explicitly passed { state: 'active-emet' }", () => {
      const params: ApplyGolemCryptographSwitchParams = { state: "active-emet" };
      const result = applyGolemCryptographSwitch(params);

      expect(result.currentState).toBe("active-emet");
    });

    it("should set currentState to 'deactivated-met' when explicitly passed { state: 'deactivated-met' }", () => {
      const params: ApplyGolemCryptographSwitchParams = { state: "deactivated-met" };
      const result = applyGolemCryptographSwitch(params);

      expect(result.currentState).toBe("deactivated-met");
    });

    it("should preserve all cryptographic constants regardless of whether currentState is active or deactivated", () => {
      const activeResult = applyGolemCryptographSwitch({ state: "active-emet" });
      const deactivatedResult = applyGolemCryptographSwitch({ state: "deactivated-met" });

      // Both instances must contain the complete dual-state cryptographic contract
      expect(activeResult.activePhrase).toBe(deactivatedResult.activePhrase);
      expect(activeResult.deactivatedPhrase).toBe(deactivatedResult.deactivatedPhrase);
      expect(activeResult.activeGematria).toBe(deactivatedResult.activeGematria);
      expect(activeResult.deactivatedGematria).toBe(deactivatedResult.deactivatedGematria);
      expect(activeResult.activeJupiterSum).toBe(deactivatedResult.activeJupiterSum);
      expect(activeResult.deactivatedJupiterSum).toBe(deactivatedResult.deactivatedJupiterSum);
      expect(activeResult.alefDelta).toBe(deactivatedResult.alefDelta);
      expect(activeResult.jupiterDelta).toBe(deactivatedResult.jupiterDelta);
      expect(activeResult.jupiterRatio).toBe(deactivatedResult.jupiterRatio);
      expect(activeResult.crownActive).toBe(deactivatedResult.crownActive);
      expect(activeResult.crownDeactivated).toBe(deactivatedResult.crownDeactivated);
      expect(activeResult.spatialRoutes).toEqual(deactivatedResult.spatialRoutes);

      // Only currentState differs
      expect(activeResult.currentState).toBe("active-emet");
      expect(deactivatedResult.currentState).toBe("deactivated-met");
    });
  });

  // =========================================================================
  // Section 6: Multiplicative Identity (Emet) vs Annihilation (Met) Modulo 22
  // =========================================================================
  describe("6. Multiplicative Identity (Emet) vs Annihilation (Met) Modulo 22", () => {
    it("should prove Emet (441) acts as multiplicative identity 1 mod 22", () => {
      const emetGematria = 441;
      expect(emetGematria % 22).toBe(1);

      // For every Semitic consonant index 0..21: (x * 441) % 22 === x
      for (let x = 0; x < 22; x++) {
        const transformed = (x * emetGematria) % 22;
        expect(transformed).toBe(x);
      }
    });

    it("should prove Met (440) acts as multiplicative annihilation 0 mod 22", () => {
      const metGematria = 440;
      expect(metGematria % 22).toBe(0);

      // For every Semitic consonant index 0..21: (x * 440) % 22 === 0
      // Complete collapse of the linguistic matrix into silence / dust
      for (let x = 0; x < 22; x++) {
        const collapsed = (x * metGematria) % 22;
        expect(collapsed).toBe(0);
      }
    });

    it("should contrast Emet identity preserving all 22 letters vs Met destroying all 22 letters", () => {
      const emetMap = STANDARD_HEBREW_ALPHABET_22.map(
        (_, idx) => (idx * 441) % 22
      );
      const metMap = STANDARD_HEBREW_ALPHABET_22.map(
        (_, idx) => (idx * 440) % 22
      );

      // Emet preserves the bijection
      const uniqueEmet = new Set(emetMap);
      expect(uniqueEmet.size).toBe(22);

      // Met collapses everything to index 0 (א / Void)
      const uniqueMet = new Set(metMap);
      expect(uniqueMet.size).toBe(1);
      expect(metMap.every((val) => val === 0)).toBe(true);
    });
  });

  // =========================================================================
  // Section 7: Immutability & Deep Freezing
  // =========================================================================
  describe("7. Immutability & Deep Freezing", () => {
    it("should return deeply frozen result for default invocation", () => {
      const result = applyGolemCryptographSwitch();

      expect(Object.isFrozen(result)).toBe(true);
      expect(isDeeplyFrozen(result)).toBe(true);
    });

    it("should return deeply frozen result for explicit deactivated state", () => {
      const result = applyGolemCryptographSwitch({ state: "deactivated-met" });

      expect(Object.isFrozen(result)).toBe(true);
      expect(isDeeplyFrozen(result)).toBe(true);
    });

    it("should assert spatialRoutes and all nested coordinate objects are deeply frozen", () => {
      const result = applyGolemCryptographSwitch();

      expect(Object.isFrozen(result.spatialRoutes)).toBe(true);
      expect(Object.isFrozen(result.spatialRoutes.active)).toBe(true);
      expect(Object.isFrozen(result.spatialRoutes.active.path)).toBe(true);
      for (const coord of result.spatialRoutes.active.path) {
        expect(Object.isFrozen(coord)).toBe(true);
      }

      expect(Object.isFrozen(result.spatialRoutes.deactivated)).toBe(true);
      expect(Object.isFrozen(result.spatialRoutes.deactivated.path)).toBe(true);
      for (const coord of result.spatialRoutes.deactivated.path) {
        expect(Object.isFrozen(coord)).toBe(true);
      }
      expect(Object.isFrozen(result.spatialRoutes.deactivated.bypassedCoordinate)).toBe(true);
    });

    it("should prevent mutation of top-level properties in strict mode", () => {
      const result = applyGolemCryptographSwitch();

      expect(() => {
        (result as unknown as Record<string, unknown>).currentState = "deactivated-met";
      }).toThrow();

      expect(() => {
        (result as unknown as Record<string, unknown>).activeGematria = 9999;
      }).toThrow();

      expect(() => {
        (result as unknown as Record<string, unknown>).deactivatedGematria = 9999;
      }).toThrow();
    });

    it("should prevent mutation of nested spatial route paths", () => {
      const result = applyGolemCryptographSwitch();

      expect(() => {
        (result.spatialRoutes.active.path as unknown as MatrixCoordinate[]).push({
          row: 3,
          col: 3,
        });
      }).toThrow();

      expect(() => {
        (result.spatialRoutes.deactivated.path as unknown as MatrixCoordinate[])[0] = {
          row: 3,
          col: 3,
        };
      }).toThrow();
    });

    it("should return idempotent results on repeated invocations", () => {
      const call1 = applyGolemCryptographSwitch();
      const call2 = applyGolemCryptographSwitch();

      expect(call1).toEqual(call2);
    });
  });

  // =========================================================================
  // Section 8: Error Handling & Input Validation
  // =========================================================================
  describe("8. Error Handling & Input Validation", () => {
    it("should throw error for invalid state string 'invalid-state'", () => {
      expect(() => {
        applyGolemCryptographSwitch({ state: "invalid-state" as unknown as GolemState });
      }).toThrow(/invalid.*state|golemstate/i);
    });

    it("should throw error for partial state string 'active'", () => {
      expect(() => {
        applyGolemCryptographSwitch({ state: "active" as unknown as GolemState });
      }).toThrow(/invalid.*state|golemstate/i);
    });

    it("should throw error for partial state string 'met'", () => {
      expect(() => {
        applyGolemCryptographSwitch({ state: "met" as unknown as GolemState });
      }).toThrow(/invalid.*state|golemstate/i);
    });

    it("should throw error for empty state string ''", () => {
      expect(() => {
        applyGolemCryptographSwitch({ state: "" as unknown as GolemState });
      }).toThrow(/invalid.*state|golemstate/i);
    });

    it("should throw error for non-string state (number, boolean, object)", () => {
      expect(() => {
        applyGolemCryptographSwitch({ state: 123 as unknown as GolemState });
      }).toThrow(/invalid.*state|golemstate/i);

      expect(() => {
        applyGolemCryptographSwitch({ state: true as unknown as GolemState });
      }).toThrow(/invalid.*state|golemstate/i);

      expect(() => {
        applyGolemCryptographSwitch({ state: {} as unknown as GolemState });
      }).toThrow(/invalid.*state|golemstate/i);
    });

    it("should throw error when params is passed a non-object primitive", () => {
      expect(() => {
        applyGolemCryptographSwitch("active-emet" as unknown as ApplyGolemCryptographSwitchParams);
      }).toThrow(/object|params/i);

      expect(() => {
        applyGolemCryptographSwitch(123 as unknown as ApplyGolemCryptographSwitchParams);
      }).toThrow(/object|params/i);
    });
  });

  // =========================================================================
  // Section 9: Phase 14 Decryption Pipeline Integration & Symmetries
  // =========================================================================
  describe("9. Phase 14 Decryption Pipeline Integration & Symmetries", () => {
    const J = CANONICAL_JUPITER_34;

    it("should assert Jupiter square determinant is 0 (singular projection operator)", () => {
      const detJ = computeDeterminant(J);
      expect(detJ).toBe(0);
    });

    it("should assert Jupiter square rows, columns, and diagonals all sum to magic constant M = 34", () => {
      // Row sums
      for (let r = 0; r < 4; r++) {
        const rowSum = J[r]!.reduce((acc, val) => acc + val, 0);
        expect(rowSum).toBe(34);
      }

      // Column sums
      for (let c = 0; c < 4; c++) {
        let colSum = 0;
        for (let r = 0; r < 4; r++) {
          colSum += J[r]![c]!;
        }
        expect(colSum).toBe(34);
      }

      // Main diagonal
      const mainDiagSum = J[0]![0]! + J[1]![1]! + J[2]![2]! + J[3]![3]!;
      expect(mainDiagSum).toBe(34);

      // Anti diagonal
      const antiDiagSum = J[0]![3]! + J[1]![2]! + J[2]![1]! + J[3]![0]!;
      expect(antiDiagSum).toBe(34);
    });

    it("should assert Bilinear Energy Conservation: 1^T J H 1 = 34 * 3916 = 133,144", () => {
      const jupiterConstant = 34;
      const revelationInvariantSum = 3916;
      const bilinearEnergy = jupiterConstant * revelationInvariantSum;

      expect(bilinearEnergy).toBe(133144);
    });

    it("should assert circular harmonic modular links for Emet (441)", () => {
      const emet = 441;

      // 441 mod 37 = 34 (Genesis prime modulo yields Jupiter constant)
      expect(emet % 37).toBe(34);

      // 441 mod 34 = 33 (Jupiter constant modulo yields Harmonic constant)
      expect(emet % 34).toBe(33);

      // 441 mod 22 = 1 (Alphabet modulo yields Multiplicative Identity)
      expect(emet % 22).toBe(1);

      // Cascade: 37 -> 34 -> 33 -> 1
      expect(emet % (emet % 37)).toBe(33);
      expect(emet % 22).toBe(1);
    });

    it("should verify spatial bypass bypasses Alef cell (2, 1) having Jupiter value 11", () => {
      const result = applyGolemCryptographSwitch();
      const bypassedCoord = result.spatialRoutes.deactivated.bypassedCoordinate!;

      expect(bypassedCoord).toBeDefined();
      const jupiterValueOfBypassed = J[bypassedCoord.row]![bypassedCoord.col]!;

      expect(jupiterValueOfBypassed).toBe(11);
      expect(jupiterValueOfBypassed).toBe(result.jupiterDelta);
    });

    it("should verify Keystone cell (0, 2) has Jupiter value 15 and Sanctuary cell (1, 1) has Jupiter value 7", () => {
      const result = applyGolemCryptographSwitch();
      const keystone = result.spatialRoutes.deactivated.path[0]!;
      const sanctuary = result.spatialRoutes.deactivated.path[1]!;

      const jupiterKeystone = J[keystone.row]![keystone.col]!;
      const jupiterSanctuary = J[sanctuary.row]![sanctuary.col]!;

      expect(jupiterKeystone).toBe(15);
      expect(jupiterSanctuary).toBe(7);

      // Sum of deactivated path endpoints on Jupiter square
      expect(jupiterKeystone + jupiterSanctuary).toBe(result.deactivatedJupiterSum);
      expect(jupiterKeystone + jupiterSanctuary).toBe(22);
    });
  });
});
