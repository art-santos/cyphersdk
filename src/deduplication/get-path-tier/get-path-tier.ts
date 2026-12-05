import type { ExtractedWordPath } from "../../ray-tracing-2d/index.ts";
import type { PrecedenceTier, PathTierDeterminant } from "./get-path-tier.types.ts";

/**
 * Determines the precedence tier of an extracted path:
 * Tier 1: Linear Rays (STRAIGHT_RAY, LINEAR_RAY, rows, columns, diagonals)
 * Tier 2: Serpent Ribbon (BOUSTROPHEDON_RIBBON, BOUSTROPHEDON_SERPENT)
 * Tier 3: Symmetrical Polygons (GEOMETRIC_TRIANGLE, DISCRETE_TRIANGLE, DIAMOND_RHOMBUS, SPIRAL_PERIMETER)
 * Tier 4: Equidistant Skips (EQUIDISTANT_SKIP, ELS_SKIP)
 */
export function getPathTier(path: ExtractedWordPath | PathTierDeterminant): PrecedenceTier {
  const algo = (path.algorithmType as string) || "";
  const dir = (path.direction as string) || "";
  const rayName = path.rayName || "";

  // Tier 1: Linear Rays
  if (
    algo === "STRAIGHT_RAY" ||
    algo === "LINEAR_RAY" ||
    rayName.includes("Linear Ray") ||
    rayName.includes("Row ") ||
    rayName.includes("Col ") ||
    rayName.includes("Diagonal") ||
    dir.startsWith("HORIZONTAL_") ||
    dir.startsWith("VERTICAL_") ||
    dir.startsWith("MAIN_DIAG_") ||
    dir.startsWith("ANTI_DIAG_") ||
    dir.startsWith("OFFSET_DIAG_")
  ) {
    return 1;
  }

  // Tier 2: Serpent Ribbon
  if (
    algo === "BOUSTROPHEDON_RIBBON" ||
    dir === "BOUSTROPHEDON_SERPENT" ||
    rayName.includes("Boustrophedon") ||
    rayName.includes("Serpent")
  ) {
    return 2;
  }

  // Tier 3: Symmetrical Polygons (Triangles, Diamond, Spiral)
  if (
    algo === "GEOMETRIC_TRIANGLE" ||
    algo === "DISCRETE_TRIANGLE" ||
    algo === "DIAMOND_RHOMBUS" ||
    algo === "DIAMOND_SYMMETRY" ||
    algo === "SPIRAL_PERIMETER" ||
    dir === "GEOMETRIC_TRIANGLE" ||
    dir === "DIAMOND_RHOMBUS" ||
    dir === "SPIRAL_PERIMETER" ||
    rayName.includes("Triangle") ||
    rayName.includes("Chevron") ||
    rayName.includes("Diamond") ||
    rayName.includes("Spiral")
  ) {
    return 3;
  }

  // Tier 4: ELS Skips
  if (
    algo === "EQUIDISTANT_SKIP" ||
    algo === "ELS_SKIP" ||
    dir === "EQUIDISTANT_SKIP" ||
    rayName.includes("ELS") ||
    rayName.includes("Skip")
  ) {
    return 4;
  }

  return 4;
}
