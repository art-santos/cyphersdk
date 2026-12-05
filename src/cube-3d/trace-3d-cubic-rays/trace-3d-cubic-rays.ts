/**
 * Universal Linguistic Matrix Model (ULMM) - 3D Cube Ray-Tracing Engine
 *
 * Implements exhaustive 3D ray tracing across the 3x3x3 cubic lattice,
 * extracting exactly 178 directed geometric trajectories:
 * - 54 1D Orthogonal Rays (18 along X, 18 along Y, 18 along Z, all length 3)
 * - 108 2D Planar Face Diagonals across 9 planes (12 per plane: 4 length 3, 8 length 2)
 * - 16 3D Space Diagonals (8 corner-to-corner length 3, 8 radial corner-to-centroid length 2)
 *
 * All linear path reductions delegate to the foundational bilinearSum matrix primitive
 * in strict compliance with the Matrix Multiplication Law.
 */

import { bilinearSum } from "../../matrix-engine/bilinear-sum/index.ts";
import {
  greekCharToIsopsephy,
  HEBREW_MISPAR_GADOL_TO_VALUE,
} from "../../matrix-2d/index.ts";
import {
  lookupDirectGreekLexicon,
  lookupDirectLexicon,
  type LexiconMatchSummary,
} from "../../ray-tracing-2d/index.ts";
import type { Cube3DCoordinate } from "../get-3d-cube-centroid/get-3d-cube-centroid.types.ts";
import type {
  Cube3DRay,
  CubeRayType,
  Trace3DCubicRaysInput,
  Trace3DCubicRaysParams,
  Trace3DCubicRaysResult,
} from "./trace-3d-cubic-rays.types.ts";

/**
 * Builds a comprehensive Cube3DRay object from coordinate path and cubic tensor.
 * Evaluates the ray's isopsephic sum via bilinear matrix contraction.
 */
export function buildCubeRay(
  id: string,
  name: string,
  type: CubeRayType,
  coords: readonly Cube3DCoordinate[],
  direction: string,
  cube: readonly (readonly (readonly string[])[])[],
  plane?: string,
  language?: string
): Cube3DRay {
  const characters = coords.map(c => cube[c.z]![c.y]![c.x]!);
  const values = characters.map(ch =>
    language === "hebrew"
      ? (HEBREW_MISPAR_GADOL_TO_VALUE[ch] ?? 0)
      : greekCharToIsopsephy(ch)
  );
  const gematriaSum = bilinearSum({ matrix: [values] }).total;
  const word = characters.join("");
  const numericalSequence =
    coords
      .map((_, i) => `${characters[i]}: ${values[i]}`)
      .join(" + ") + ` = ${gematriaSum}`;

  let hebrewMatches: readonly LexiconMatchSummary[] | undefined;
  let greekMatches: readonly LexiconMatchSummary[] | undefined;
  let aramaicMatches: readonly LexiconMatchSummary[] | undefined;
  let hasDictionaryMatch = false;

  if (language) {
    try {
      if (language === "greek") {
        const matches = lookupDirectGreekLexicon(word);
        if (matches.length > 0) {
          greekMatches = matches;
          hasDictionaryMatch = true;
        }
      } else if (language === "hebrew") {
        const matches = lookupDirectLexicon(word, "hebrew");
        if (matches.length > 0) {
          hebrewMatches = matches;
          hasDictionaryMatch = true;
        }
      } else if (language === "aramaic") {
        const matches = lookupDirectLexicon(word, "aramaic");
        if (matches.length > 0) {
          aramaicMatches = matches;
          hasDictionaryMatch = true;
        }
      }
    } catch {
      // Gracefully ignore lookup failure if lexicon db is uninitialized
    }
  }

  return {
    id,
    name,
    type,
    algorithmType: type,
    rayType: type,
    coordinates: coords,
    characters,
    chars: characters,
    text: word,
    word,
    length: coords.length,
    values,
    gematriaSum,
    numericalSequence,
    direction,
    plane,
    hebrewMatches,
    greekMatches,
    aramaicMatches,
    hasDictionaryMatch,
  };
}

/**
 * Type guard verifying if input conforms to the parameter object interface.
 */
function isParamsObject(
  input: Trace3DCubicRaysInput
): input is Trace3DCubicRaysParams {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    "cube" in input
  );
}

/**
 * Traces exactly 178 rays across a 3x3x3 cubic grid:
 * - 54 1D orthogonal rays (18 X, 18 Y, 18 Z, all length 3)
 * - 108 2D planar face diagonals across 9 orthogonal planes (12 per plane: 4 len-3, 8 len-2)
 * - 16 3D space diagonals (8 corner-to-corner len-3, 8 radial corner-to-centroid len-2)
 *
 * Supports dual invocation signatures:
 * - Direct arguments: `trace3DCubicRays(cube, language?)`
 * - Parameter object: `trace3DCubicRays({ cube, language? })`
 */
export function trace3DCubicRays(
  cube: readonly (readonly (readonly string[])[])[],
  language?: string
): Cube3DRay[];
export function trace3DCubicRays(
  params: Trace3DCubicRaysParams
): Cube3DRay[];
export function trace3DCubicRays(
  input: Trace3DCubicRaysInput,
  maybeLanguage?: string
): Cube3DRay[];
export function trace3DCubicRays(
  input: Trace3DCubicRaysInput,
  maybeLanguage?: string
): Trace3DCubicRaysResult {
  const cube = isParamsObject(input) ? input.cube : input;
  const language = isParamsObject(input)
    ? (input.language ?? maybeLanguage)
    : maybeLanguage;

  const rays: Cube3DRay[] = [];

  // 1. 54 1D Orthogonal Rays
  // X lines (vary x, fixed z, y) -> 3 z * 3 y * 2 dirs = 18
  for (let z = 0; z < 3; z++) {
    for (let y = 0; y < 3; y++) {
      const fwd: readonly Cube3DCoordinate[] = [
        { z, y, x: 0 },
        { z, y, x: 1 },
        { z, y, x: 2 },
      ];
      const rev: readonly Cube3DCoordinate[] = [
        { z, y, x: 2 },
        { z, y, x: 1 },
        { z, y, x: 0 },
      ];
      rays.push(
        buildCubeRay(
          `ORTH_X_Z${z}_Y${y}_FWD`,
          `Orthogonal X Line (Z=${z}, Y=${y}) Forward`,
          "ORTHOGONAL_1D",
          fwd,
          "LTR",
          cube,
          undefined,
          language
        )
      );
      rays.push(
        buildCubeRay(
          `ORTH_X_Z${z}_Y${y}_REV`,
          `Orthogonal X Line (Z=${z}, Y=${y}) Reverse`,
          "ORTHOGONAL_1D",
          rev,
          "RTL",
          cube,
          undefined,
          language
        )
      );
    }
  }

  // Y lines (vary y, fixed z, x) -> 3 z * 3 x * 2 dirs = 18
  for (let z = 0; z < 3; z++) {
    for (let x = 0; x < 3; x++) {
      const fwd: readonly Cube3DCoordinate[] = [
        { z, y: 0, x },
        { z, y: 1, x },
        { z, y: 2, x },
      ];
      const rev: readonly Cube3DCoordinate[] = [
        { z, y: 2, x },
        { z, y: 1, x },
        { z, y: 0, x },
      ];
      rays.push(
        buildCubeRay(
          `ORTH_Y_Z${z}_X${x}_FWD`,
          `Orthogonal Y Line (Z=${z}, X=${x}) Forward`,
          "ORTHOGONAL_1D",
          fwd,
          "TTB",
          cube,
          undefined,
          language
        )
      );
      rays.push(
        buildCubeRay(
          `ORTH_Y_Z${z}_X${x}_REV`,
          `Orthogonal Y Line (Z=${z}, X=${x}) Reverse`,
          "ORTHOGONAL_1D",
          rev,
          "BTT",
          cube,
          undefined,
          language
        )
      );
    }
  }

  // Z lines (vary z, fixed y, x) -> 3 y * 3 x * 2 dirs = 18
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 3; x++) {
      const fwd: readonly Cube3DCoordinate[] = [
        { z: 0, y, x },
        { z: 1, y, x },
        { z: 2, y, x },
      ];
      const rev: readonly Cube3DCoordinate[] = [
        { z: 2, y, x },
        { z: 1, y, x },
        { z: 0, y, x },
      ];
      rays.push(
        buildCubeRay(
          `ORTH_Z_Y${y}_X${x}_FWD`,
          `Orthogonal Z Line (Y=${y}, X=${x}) Forward`,
          "ORTHOGONAL_1D",
          fwd,
          "FTB",
          cube,
          undefined,
          language
        )
      );
      rays.push(
        buildCubeRay(
          `ORTH_Z_Y${y}_X${x}_REV`,
          `Orthogonal Z Line (Y=${y}, X=${x}) Reverse`,
          "ORTHOGONAL_1D",
          rev,
          "BTF",
          cube,
          undefined,
          language
        )
      );
    }
  }

  // 2. 108 2D Planar Diagonals
  const addPlaneDiagonals = (
    planeName: string,
    mapCoord: (u: number, v: number) => Cube3DCoordinate
  ): void => {
    // Main diagonal (len 3)
    const mainFwd: readonly Cube3DCoordinate[] = [
      mapCoord(0, 0),
      mapCoord(1, 1),
      mapCoord(2, 2),
    ];
    const mainRev: readonly Cube3DCoordinate[] = [
      mapCoord(2, 2),
      mapCoord(1, 1),
      mapCoord(0, 0),
    ];
    rays.push(
      buildCubeRay(
        `PLANAR_${planeName}_MAIN_FWD`,
        `Planar Diagonal ${planeName} Main Forward`,
        "PLANAR_DIAGONAL_2D",
        mainFwd,
        "DIAG_DOWN",
        cube,
        planeName,
        language
      )
    );
    rays.push(
      buildCubeRay(
        `PLANAR_${planeName}_MAIN_REV`,
        `Planar Diagonal ${planeName} Main Reverse`,
        "PLANAR_DIAGONAL_2D",
        mainRev,
        "DIAG_UP",
        cube,
        planeName,
        language
      )
    );

    // Anti diagonal (len 3)
    const antiFwd: readonly Cube3DCoordinate[] = [
      mapCoord(0, 2),
      mapCoord(1, 1),
      mapCoord(2, 0),
    ];
    const antiRev: readonly Cube3DCoordinate[] = [
      mapCoord(2, 0),
      mapCoord(1, 1),
      mapCoord(0, 2),
    ];
    rays.push(
      buildCubeRay(
        `PLANAR_${planeName}_ANTI_FWD`,
        `Planar Diagonal ${planeName} Anti Forward`,
        "PLANAR_DIAGONAL_2D",
        antiFwd,
        "ANTI_DIAG_DOWN",
        cube,
        planeName,
        language
      )
    );
    rays.push(
      buildCubeRay(
        `PLANAR_${planeName}_ANTI_REV`,
        `Planar Diagonal ${planeName} Anti Reverse`,
        "PLANAR_DIAGONAL_2D",
        antiRev,
        "ANTI_DIAG_UP",
        cube,
        planeName,
        language
      )
    );

    // Offset Main Upper (len 2)
    const offMainUpFwd: readonly Cube3DCoordinate[] = [
      mapCoord(0, 1),
      mapCoord(1, 2),
    ];
    const offMainUpRev: readonly Cube3DCoordinate[] = [
      mapCoord(1, 2),
      mapCoord(0, 1),
    ];
    rays.push(
      buildCubeRay(
        `PLANAR_${planeName}_OFFSET_MAIN_UP_FWD`,
        `Planar Diagonal ${planeName} Offset Main Upper Forward`,
        "PLANAR_DIAGONAL_2D",
        offMainUpFwd,
        "OFFSET_MAIN_FWD",
        cube,
        planeName,
        language
      )
    );
    rays.push(
      buildCubeRay(
        `PLANAR_${planeName}_OFFSET_MAIN_UP_REV`,
        `Planar Diagonal ${planeName} Offset Main Upper Reverse`,
        "PLANAR_DIAGONAL_2D",
        offMainUpRev,
        "OFFSET_MAIN_REV",
        cube,
        planeName,
        language
      )
    );

    // Offset Main Lower (len 2)
    const offMainDownFwd: readonly Cube3DCoordinate[] = [
      mapCoord(1, 0),
      mapCoord(2, 1),
    ];
    const offMainDownRev: readonly Cube3DCoordinate[] = [
      mapCoord(2, 1),
      mapCoord(1, 0),
    ];
    rays.push(
      buildCubeRay(
        `PLANAR_${planeName}_OFFSET_MAIN_DOWN_FWD`,
        `Planar Diagonal ${planeName} Offset Main Lower Forward`,
        "PLANAR_DIAGONAL_2D",
        offMainDownFwd,
        "OFFSET_MAIN_FWD",
        cube,
        planeName,
        language
      )
    );
    rays.push(
      buildCubeRay(
        `PLANAR_${planeName}_OFFSET_MAIN_DOWN_REV`,
        `Planar Diagonal ${planeName} Offset Main Lower Reverse`,
        "PLANAR_DIAGONAL_2D",
        offMainDownRev,
        "OFFSET_MAIN_REV",
        cube,
        planeName,
        language
      )
    );

    // Offset Anti Upper (len 2)
    const offAntiUpFwd: readonly Cube3DCoordinate[] = [
      mapCoord(0, 1),
      mapCoord(1, 0),
    ];
    const offAntiUpRev: readonly Cube3DCoordinate[] = [
      mapCoord(1, 0),
      mapCoord(0, 1),
    ];
    rays.push(
      buildCubeRay(
        `PLANAR_${planeName}_OFFSET_ANTI_UP_FWD`,
        `Planar Diagonal ${planeName} Offset Anti Upper Forward`,
        "PLANAR_DIAGONAL_2D",
        offAntiUpFwd,
        "OFFSET_ANTI_FWD",
        cube,
        planeName,
        language
      )
    );
    rays.push(
      buildCubeRay(
        `PLANAR_${planeName}_OFFSET_ANTI_UP_REV`,
        `Planar Diagonal ${planeName} Offset Anti Upper Reverse`,
        "PLANAR_DIAGONAL_2D",
        offAntiUpRev,
        "OFFSET_ANTI_REV",
        cube,
        planeName,
        language
      )
    );

    // Offset Anti Lower (len 2)
    const offAntiDownFwd: readonly Cube3DCoordinate[] = [
      mapCoord(1, 2),
      mapCoord(2, 1),
    ];
    const offAntiDownRev: readonly Cube3DCoordinate[] = [
      mapCoord(2, 1),
      mapCoord(1, 2),
    ];
    rays.push(
      buildCubeRay(
        `PLANAR_${planeName}_OFFSET_ANTI_DOWN_FWD`,
        `Planar Diagonal ${planeName} Offset Anti Lower Forward`,
        "PLANAR_DIAGONAL_2D",
        offAntiDownFwd,
        "OFFSET_ANTI_FWD",
        cube,
        planeName,
        language
      )
    );
    rays.push(
      buildCubeRay(
        `PLANAR_${planeName}_OFFSET_ANTI_DOWN_REV`,
        `Planar Diagonal ${planeName} Offset Anti Lower Reverse`,
        "PLANAR_DIAGONAL_2D",
        offAntiDownRev,
        "OFFSET_ANTI_REV",
        cube,
        planeName,
        language
      )
    );
  };

  // 3 XY planes (fixed Z)
  for (let z = 0; z < 3; z++) {
    addPlaneDiagonals(`XY_Z${z}`, (u, v) => ({ z, y: u, x: v }));
  }
  // 3 XZ planes (fixed Y)
  for (let y = 0; y < 3; y++) {
    addPlaneDiagonals(`XZ_Y${y}`, (u, v) => ({ z: u, y, x: v }));
  }
  // 3 YZ planes (fixed X)
  for (let x = 0; x < 3; x++) {
    addPlaneDiagonals(`YZ_X${x}`, (u, v) => ({ z: u, y: v, x }));
  }

  // 3. 16 3D Space Diagonals
  // 8 Corner-to-Corner (len 3)
  const spaceAxes: readonly (readonly [
    Cube3DCoordinate,
    Cube3DCoordinate,
    Cube3DCoordinate
  ])[] = [
    [
      { z: 0, y: 0, x: 0 },
      { z: 1, y: 1, x: 1 },
      { z: 2, y: 2, x: 2 },
    ],
    [
      { z: 0, y: 0, x: 2 },
      { z: 1, y: 1, x: 1 },
      { z: 2, y: 2, x: 0 },
    ],
    [
      { z: 0, y: 2, x: 0 },
      { z: 1, y: 1, x: 1 },
      { z: 2, y: 0, x: 2 },
    ],
    [
      { z: 0, y: 2, x: 2 },
      { z: 1, y: 1, x: 1 },
      { z: 2, y: 0, x: 0 },
    ],
  ];

  spaceAxes.forEach((axis, i) => {
    const axisNum = i + 1;
    const fwd = axis;
    const rev: readonly Cube3DCoordinate[] = [axis[2], axis[1], axis[0]];
    rays.push(
      buildCubeRay(
        `SPACE_CORNER_TO_CORNER_${axisNum}_FWD`,
        `Space Diagonal Corner-to-Corner ${axisNum} Forward`,
        "SPACE_DIAGONAL_3D",
        fwd,
        "SPACE_DIAG_FWD",
        cube,
        undefined,
        language
      )
    );
    rays.push(
      buildCubeRay(
        `SPACE_CORNER_TO_CORNER_${axisNum}_REV`,
        `Space Diagonal Corner-to-Corner ${axisNum} Reverse`,
        "SPACE_DIAGONAL_3D",
        rev,
        "SPACE_DIAG_REV",
        cube,
        undefined,
        language
      )
    );
  });

  // 8 Radial Corner-to-Centroid (len 2)
  const corners: readonly Cube3DCoordinate[] = [
    { z: 0, y: 0, x: 0 },
    { z: 0, y: 0, x: 2 },
    { z: 0, y: 2, x: 0 },
    { z: 0, y: 2, x: 2 },
    { z: 2, y: 0, x: 0 },
    { z: 2, y: 0, x: 2 },
    { z: 2, y: 2, x: 0 },
    { z: 2, y: 2, x: 2 },
  ];
  const centroidCoord: Cube3DCoordinate = { z: 1, y: 1, x: 1 };

  corners.forEach((corner, i) => {
    const coords: readonly Cube3DCoordinate[] = [corner, centroidCoord];
    rays.push(
      buildCubeRay(
        `SPACE_RADIAL_CORNER_${i}_TO_CENTROID`,
        `Space Diagonal Radial Corner ${i} to Centroid`,
        "SPACE_DIAGONAL_3D",
        coords,
        "RADIAL_TO_CENTROID",
        cube,
        undefined,
        language
      )
    );
  });

  return rays;
}
