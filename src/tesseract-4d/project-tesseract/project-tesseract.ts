/**
 * Universal Linguistic Matrix Model (ULMM) - Tesseract 4D-to-3D Projection Engine
 *
 * In the 4D hypercube architecture:
 * - The 4D tesseract (2⁴ = 16 vertices, 32 edges) lives in ℝ⁴ centered coordinates {-1, +1}⁴.
 * - Composite SO(4) 4D rotations rotate vertices across any of the 6 principal planes:
 *   XY, XZ, YZ, XW, YW, ZW (delegated to rotate4DComposite).
 * - The rotated 4D vertices are projected into 3D Euclidean space via perspective projection:
 *     scale = d / (d - w)
 *     v' = diag(scale, scale, scale) · [x, y, z]^T (delegated to project4Dto3D).
 * - Topological connectivity (32 edges) and linguistic metadata (Hebrew character,
 *   isopsephy/mispar gadol value, Keystone Tav flag, and Inner Sanctuary flag)
 *   are preserved invariantly throughout rotation and projection.
 */

import { rotate4DComposite } from "../rotate-4d-composite/index.ts";
import { getTesseractVertices } from "../get-tesseract-vertices/index.ts";
import { getTesseractEdges } from "../get-tesseract-edges/index.ts";
import { project4Dto3D } from "../project-4d-to-3d/index.ts";
import {
  DEFAULT_4D_CAMERA_DISTANCE,
  MIN_4D_CAMERA_DISTANCE,
  type ProjectedTesseractModel,
  type ProjectedVertex3D,
  type ProjectTesseractInput,
  type ProjectTesseractParams,
  type ProjectTesseractResult,
  type RotationAngles4D,
  type Tesseract4DModel,
} from "./project-tesseract.types.ts";

/**
 * Builds the canonical 16-vertex and 32-edge default Tesseract model.
 */
function buildDefaultTesseractModel(): Tesseract4DModel {
  return {
    vertices: getTesseractVertices(),
    edges: getTesseractEdges(),
    eulerPoincare: 0,
    grandInvariantSum: 3916,
  };
}

/**
 * Type guard verifying if input conforms to the parameter object interface.
 */
function isProjectTesseractParams(
  input: ProjectTesseractInput | undefined
): input is ProjectTesseractParams {
  if (input === undefined) return true;
  if (typeof input !== "object" || input === null) return false;
  if ("vertices" in input && "edges" in input) return false;
  return true;
}

/**
 * Projects an entire 4D Tesseract model into 3D space after applying composite 4D rotations.
 *
 * Supports dual invocation signatures:
 * - Positional arguments: `projectTesseract(tesseract?, angles?, cameraDistance?)`
 * - Parameter object: `projectTesseract({ tesseract?, angles?, cameraDistance? })`
 *
 * @param arg1 Tesseract 4D model or parameter object.
 * @param arg2 Optional 4D rotation angles across 6 planes (when using positional arguments).
 * @param arg3 Optional camera distance d (when using positional arguments, defaults to 3.0).
 * @returns Immutable ProjectedTesseractModel with 16 3D vertices, 32 edges, and metadata.
 */
export function projectTesseract(
  params?: ProjectTesseractParams
): ProjectTesseractResult;
export function projectTesseract(
  tesseract?: Tesseract4DModel,
  angles?: RotationAngles4D,
  cameraDistance?: number
): ProjectTesseractResult;
export function projectTesseract(
  arg1?: ProjectTesseractInput,
  arg2?: RotationAngles4D,
  arg3?: number
): ProjectTesseractResult {
  let model: Tesseract4DModel;
  let angles: RotationAngles4D;
  let cameraDistance: number;

  if (isProjectTesseractParams(arg1)) {
    model = arg1?.tesseract ?? buildDefaultTesseractModel();
    angles = arg1?.angles ?? {};
    cameraDistance = arg1?.cameraDistance ?? DEFAULT_4D_CAMERA_DISTANCE;
  } else {
    model = arg1 ?? buildDefaultTesseractModel();
    angles = arg2 ?? {};
    cameraDistance = arg3 ?? DEFAULT_4D_CAMERA_DISTANCE;
  }

  const clampedDistance = Math.max(cameraDistance, MIN_4D_CAMERA_DISTANCE);

  const projectedVertices: readonly ProjectedVertex3D[] = model.vertices.map((v) => {
    const rotated = rotate4DComposite(v.centered, angles);
    const p3d = project4Dto3D({
      point4D: rotated,
      cameraDistance: clampedDistance,
      minDistance: MIN_4D_CAMERA_DISTANCE,
    });

    const projectedVertex: ProjectedVertex3D = {
      x: p3d.x,
      y: p3d.y,
      z: p3d.z,
      index: v.index,
      char: v.char,
      value: v.value,
      isKeystone: v.isKeystone,
      isInnerSanctuary: v.isInnerSanctuary,
    };

    return projectedVertex;
  });

  const result: ProjectedTesseractModel = {
    projectedVertices,
    edges: model.edges,
    cameraDistance: clampedDistance,
    angles,
    isSingularityFree: true,
  };

  return result;
}
