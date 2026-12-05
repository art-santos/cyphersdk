import type { MatrixCoordinate } from "../../ray-tracing-2d/trace-geometric-rays/index.ts";

export type { MatrixCoordinate };

/**
 * Canonical binary state of the Golem cryptograph:
 * - "active-emet": The Golem is animated through the inscription of Truth (אֱמֶת, Emet).
 * - "deactivated-met": The initial Alef (א) is removed, leaving Death (מֵת, Met) and deactivating the structure.
 */
export type GolemState = "active-emet" | "deactivated-met";

/**
 * Spatial traversal route across the 4x4 matrix representing the Golem circuit state.
 *
 * In active mode:
 * Traverses from Keystone (0, 2) ת through Alef (2, 1) א to Inner Sanctuary (1, 1) מ.
 *
 * In deactivated mode:
 * Executes a direct diagonal bypass Δ(+1, -1) from Keystone (0, 2) ת straight
 * to Inner Sanctuary (1, 1) מ, skipping the Alef node (2, 1) entirely.
 */
export interface GolemSpatialRoute {
  readonly state: GolemState;
  readonly path: readonly MatrixCoordinate[];
  readonly bypassedCoordinate?: MatrixCoordinate;
  readonly description: string;
}

/**
 * Parameter contract for invoking the Golem cryptograph switch mechanism.
 * Allows toggling between the active "active-emet" state and deactivated "deactivated-met" state.
 */
export interface ApplyGolemCryptographSwitchParams {
  readonly state?: GolemState;
}

/**
 * Result contract returned by applyGolemCryptographSwitch (The Alef Deactivation Key).
 *
 * Encapsulates the profound Kabbalistic, mathematical, and cryptographic invariants:
 * - activePhrase: Full messianic phrase with בֶּאֱמֶת (4,144)
 * - activeGematria: Mispar Gadol 4144 (16 cells × 259; F_19 - 37)
 * - activeJupiterSum: Sum on Jupiter magic square = 33 (11 + 15 + 7)
 * - deactivatedPhrase: Phrase with Alef removed yielding בְּמֵת (4,143)
 * - deactivatedGematria: Mispar Gadol 4143 (4,144 - 1)
 * - deactivatedJupiterSum: Sum on Jupiter square = 22 (boundary of 22 Hebrew letters)
 * - alefDelta: 1 (gematria of removed א)
 * - jupiterDelta: 11 (Jupiter square value of cell (2, 1) א)
 * - jupiterRatio: "2/3" (22 / 33 = 2/3 mortal form vs 1/3 divine breath)
 * - crownActive: 620 = כֶּתֶר (אַפָּא אֱמֶת וְאָמֵן)
 * - crownDeactivated: 619 = Irreducible prime (אַפָּא מֵת וְאָמֵן)
 * - spatialRoutes: Spatial coordinates for active traversal vs deactivated bypass
 * - currentState: Currently selected or evaluated state
 */
export interface GolemCryptographResult {
  readonly activePhrase: string; // "נְאֻם מָרָן: פָּתַר רֶמֶז וּמוֹפֵת, רָפָא תִרְפָּא, נָתַן מַתָּת בֶּאֱמֶת, אָמֵן!"
  readonly activeGematria: 4144;
  readonly activeJupiterSum: 33;
  readonly deactivatedPhrase: string; // "נְאֻם מָרָן: פָּתַר רֶמֶז וּמוֹפֵת, רָפָא תִרְפָּא, נָתַן מַתָּת בְּמֵת, אָמֵן!"
  readonly deactivatedGematria: 4143;
  readonly deactivatedJupiterSum: 22;
  readonly alefDelta: 1;
  readonly jupiterDelta: 11;
  readonly jupiterRatio: "2/3";
  readonly crownActive: 620;
  readonly crownDeactivated: 619;
  readonly spatialRoutes: {
    readonly active: GolemSpatialRoute;
    readonly deactivated: GolemSpatialRoute;
  };
  readonly currentState: GolemState;
}

/**
 * Active phrase containing the full Emet inscription (בֶּאֱמֶת):
 * "נְאֻם מָרָן: פָּתַר רֶמֶז וּמוֹפֵת, רָפָא תִרְפָּא, נָתַן מַתָּת בֶּאֱמֶת, אָמֵן!"
 */
export const GOLEM_ACTIVE_PHRASE =
  "נְאֻם מָרָן: פָּתַר רֶמֶז וּמוֹפֵת, רָפָא תִרְפָּא, נָתַן מַתָּת בֶּאֱמֶת, אָמֵן!" as const;

/**
 * Deactivated phrase containing the Met inscription with Alef removed (בְּמֵת):
 * "נְאֻם מָרָן: פָּתַר רֶמֶז וּמוֹפֵת, רָפָא תִרְפָּא, נָתַן מַתָּת בְּמֵת, אָמֵן!"
 */
export const GOLEM_DEACTIVATED_PHRASE =
  "נְאֻם מָרָן: פָּתַר רֶמֶז וּמוֹפֵת, רָפָא תִרְפָּא, נָתַן מַתָּת בְּמֵת, אָמֵן!" as const;

/**
 * Canonical Mispar Gadol gematria of the active 10-node Eulerian circuit:
 * 16 cells × 259 = 4,144 (F_19 - 37 = 4,181 - 37 = 4,144).
 */
export const GOLEM_ACTIVE_GEMATRIA = 4144 as const;

/**
 * Canonical Mispar Gadol gematria of the deactivated circuit (Alef removed):
 * 4,144 - 1 = 4,143.
 */
export const GOLEM_DEACTIVATED_GEMATRIA = 4143 as const;

/**
 * Sum of the Emet cell values on the canonical Jupiter 34 magic square:
 * Cell (2, 1) [Alef] = 11, Cell (0, 2) [Tav] = 15, Cell (1, 1) [Mem] = 7.
 * 11 + 15 + 7 = 33.
 */
export const GOLEM_ACTIVE_JUPITER_SUM = 33 as const;

/**
 * Sum of the Met cell values on the canonical Jupiter 34 magic square:
 * Cell (0, 2) [Tav] = 15, Cell (1, 1) [Mem] = 7.
 * 15 + 7 = 22 (matches the 22 letters of the Hebrew alphabet).
 */
export const GOLEM_DEACTIVATED_JUPITER_SUM = 22 as const;

/**
 * Gematria reduction produced by deleting Alef (א = 1):
 * 4,144 - 4,143 = 1.
 */
export const GOLEM_ALEF_DELTA = 1 as const;

/**
 * Jupiter energy drop produced by deleting cell (2, 1) Alef:
 * 33 - 22 = 11.
 */
export const GOLEM_JUPITER_DELTA = 11 as const;

/**
 * Jupiter harmonic energy ratio of deactivated mortal form (22) to active divine breath (33):
 * 22 / 33 = 2/3.
 */
export const GOLEM_JUPITER_RATIO = "2/3" as const;

/**
 * Active liturgical crown:
 * אַפָּא (82) + אֱמֶת (441) + וְאָמֵן (97) = 620 = כֶּתֶר (Keter, The Crown).
 */
export const GOLEM_CROWN_ACTIVE = 620 as const;

/**
 * Deactivated liturgical crown:
 * אַפָּא (82) + מֵת (440) + וְאָמֵן (97) = 619 (Irreducible prime 619).
 */
export const GOLEM_CROWN_DEACTIVATED = 619 as const;

/**
 * Canonical coordinate of Keystone Tav: row 0, col 2.
 */
export const GOLEM_KEYSTONE_COORDINATE: MatrixCoordinate = Object.freeze({
  row: 0,
  col: 2,
});

/**
 * Canonical coordinate of Alef node: row 2, col 1.
 */
export const GOLEM_ALEF_COORDINATE: MatrixCoordinate = Object.freeze({
  row: 2,
  col: 1,
});

/**
 * Canonical coordinate of Inner Sanctuary Mem: row 1, col 1.
 */
export const GOLEM_SANCTUARY_COORDINATE: MatrixCoordinate = Object.freeze({
  row: 1,
  col: 1,
});

// Aliases matching alternative naming conventions
export const ACTIVE_PHRASE = GOLEM_ACTIVE_PHRASE;
export const DEACTIVATED_PHRASE = GOLEM_DEACTIVATED_PHRASE;
export const ACTIVE_GEMATRIA = GOLEM_ACTIVE_GEMATRIA;
export const DEACTIVATED_GEMATRIA = GOLEM_DEACTIVATED_GEMATRIA;
export const CROWN_ACTIVE = GOLEM_CROWN_ACTIVE;
export const CROWN_DEACTIVATED = GOLEM_CROWN_DEACTIVATED;
