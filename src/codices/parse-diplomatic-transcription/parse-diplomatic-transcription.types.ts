export type CodexSiglum = "sinaiticus" | "vaticanus" | "alexandrinus";

export interface ManuscriptLineRecord {
  readonly codexId: CodexSiglum;
  readonly book: string;
  readonly chapter: number;
  readonly verse: number;
  readonly columnNumber: number;
  readonly lineNumber: number;
  readonly rawDiplomaticText: string;
  readonly uncialClean: string;
  readonly characterCount: number;
}
