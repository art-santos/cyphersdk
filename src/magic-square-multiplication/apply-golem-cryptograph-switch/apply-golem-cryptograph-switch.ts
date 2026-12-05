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

export {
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
};

const ACTIVE_SPATIAL_ROUTE: GolemSpatialRoute = Object.freeze({
  state: "active-emet",
  path: Object.freeze([
    GOLEM_KEYSTONE_COORDINATE,
    GOLEM_ALEF_COORDINATE,
    GOLEM_KEYSTONE_COORDINATE,
    GOLEM_SANCTUARY_COORDINATE,
  ]),
  description:
    "Full Emet circuit traversing Keystone (0,2)ת -> Alef Node (2,1)א -> Keystone (0,2)ת -> Inner Sanctuary (1,1)מ",
});

const DEACTIVATED_SPATIAL_ROUTE: GolemSpatialRoute = Object.freeze({
  state: "deactivated-met",
  path: Object.freeze([
    GOLEM_KEYSTONE_COORDINATE,
    GOLEM_SANCTUARY_COORDINATE,
  ]),
  bypassedCoordinate: GOLEM_ALEF_COORDINATE,
  description:
    "Deactivated Met diagonal bypass from Keystone (0,2)ת directly to Inner Sanctuary (1,1)מ via Δ(+1,-1), skipping Alef Node (2,1)א",
});

const SPATIAL_ROUTES = Object.freeze({
  active: ACTIVE_SPATIAL_ROUTE,
  deactivated: DEACTIVATED_SPATIAL_ROUTE,
});

/**
 * Evaluates the Golem cryptograph switch mechanism (The Alef Deactivation Key).
 *
 * Implements the Sefer Yetzirah lifecycle protocol:
 * - Active state ("active-emet"): animated via divine breath (Emet = 441 = 1 mod 22)
 * - Deactivated state ("deactivated-met"): collapsed into dust via Alef deletion (Met = 440 = 0 mod 22)
 *
 * Pure, deterministic, and side-effect-free.
 *
 * @param params Optional parameters containing the desired GolemState.
 * @returns Completely frozen GolemCryptographResult.
 * @throws TypeError if params is not an object or undefined.
 * @throws Error if state is provided but is not 'active-emet' or 'deactivated-met'.
 */
export function applyGolemCryptographSwitch(
  params?: ApplyGolemCryptographSwitchParams
): GolemCryptographResult {
  if (params !== undefined) {
    if (typeof params !== "object" || params === null || Array.isArray(params)) {
      throw new TypeError(
        `Invalid params: expected an object or undefined, received ${
          params === null ? "null" : Array.isArray(params) ? "array" : typeof params
        }.`
      );
    }

    if ("state" in params && params.state !== undefined) {
      if (params.state !== "active-emet" && params.state !== "deactivated-met") {
        throw new Error(
          `Invalid GolemState: expected 'active-emet' or 'deactivated-met', received ${JSON.stringify(
            params.state
          )}.`
        );
      }
    }
  }

  const currentState: GolemState = params?.state ?? "active-emet";

  return Object.freeze({
    activePhrase: GOLEM_ACTIVE_PHRASE,
    activeGematria: GOLEM_ACTIVE_GEMATRIA,
    activeJupiterSum: GOLEM_ACTIVE_JUPITER_SUM,
    deactivatedPhrase: GOLEM_DEACTIVATED_PHRASE,
    deactivatedGematria: GOLEM_DEACTIVATED_GEMATRIA,
    deactivatedJupiterSum: GOLEM_DEACTIVATED_JUPITER_SUM,
    alefDelta: GOLEM_ALEF_DELTA,
    jupiterDelta: GOLEM_JUPITER_DELTA,
    jupiterRatio: GOLEM_JUPITER_RATIO,
    crownActive: GOLEM_CROWN_ACTIVE,
    crownDeactivated: GOLEM_CROWN_DEACTIVATED,
    spatialRoutes: SPATIAL_ROUTES,
    currentState,
  });
}
