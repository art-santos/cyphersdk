import type { VisualizerPlugin, WindowOptions } from "../types.ts";

export interface BuildStandaloneHtmlParams {
  readonly plugins: readonly VisualizerPlugin[];
  readonly data: unknown;
  readonly options?: WindowOptions;
}
