export type { MasterLemmaCard } from "../format-master-lemma-card/index.ts";

export interface ConsolidateOptions {
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly tier?: number;
}
