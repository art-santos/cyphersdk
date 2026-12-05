export interface NormalizeDiplomaticUncialParams {
  readonly rawText: string;
  readonly expandNominaSacra?: boolean;
}

export type NormalizeDiplomaticUncialInput = string | NormalizeDiplomaticUncialParams;
