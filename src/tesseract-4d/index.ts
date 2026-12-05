export * from "./get-tesseract-vertices/index.ts";
export * from "./get-tesseract-edges/index.ts";
export * from "./rotate-4d/index.ts";
export * from "./rotate-4d-composite/index.ts";
export * from "./project-4d-to-3d/index.ts";
export * from "./project-tesseract/index.ts";
export {
  DEFAULT_4D_CAMERA_DISTANCE,
  MIN_4D_CAMERA_DISTANCE,
  PROJECTION_EPSILON,
} from "./project-4d-to-3d/index.ts";
export * from "./compute-keystone-hyper-cross/index.ts";
export * from "./partition-tesseract-temple/index.ts";
export * from "./compute-4d-gray-code-ribbon/index.ts";
export * from "./calculate-dual-16-matrix-coupling/index.ts";
export * from "./build-tesseract-4d/index.ts";

// Explicit re-exports to resolve TS2308 duplicate export ambiguities
export type {
  Vector4,
  Vector4D,
  TesseractVertex4D,
} from "./get-tesseract-vertices/index.ts";
export type {
  TesseractEdge4D,
} from "./get-tesseract-edges/index.ts";
export type {
  Rotate4DCompositeParams,
  Rotate4DParams,
  Rotation4DAngles,
  RotationAngles4D,
  RotationPlane4D,
  Vector4DInput,
} from "./rotate-4d/index.ts";
export type {
  ProjectedTesseractModel,
  ProjectedVertex3D,
  Vector3,
  Vector3D,
} from "./project-4d-to-3d/index.ts";
export type {
  Tesseract4DModel,
} from "./build-tesseract-4d/index.ts";

