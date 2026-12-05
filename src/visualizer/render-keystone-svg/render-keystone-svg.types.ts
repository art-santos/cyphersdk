/**
 * Keystone 2D Vector SVG Generator Types and Constants.
 * Generates standalone SVG XML for the 4x4 Keystone Matrix and Temple Architecture.
 */

import type { CanonicalKeystoneWord } from "../../keystone/index.ts";
export {
  COLOR_OUTER_WALL_AMBER,
  COLOR_INNER_SANCTUARY_BLUE,
  COLOR_CENTROID_GOLD,
  COLOR_KEYSTONE_PURPLE,
  COLOR_KEYSTONE_GOLD,
  DEFAULT_SVG_VIEWBOX_SIZE,
} from "../constants.ts";

export interface KeystoneSvgOptions {
  readonly width?: number;
  readonly height?: number;
  readonly viewBox?: string;
  readonly viewBoxSize?: number;
  readonly templeMode?: boolean;
  readonly showRays?: boolean;
  readonly matrix?: readonly (readonly string[])[];
  readonly numericalGrid?: readonly (readonly number[])[];
  readonly keystoneWords?: readonly Partial<CanonicalKeystoneWord>[];
}
