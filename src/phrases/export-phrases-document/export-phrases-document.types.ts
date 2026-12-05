/**
 * Universal Linguistic Matrix Model (ULMM) - Phrases Document Exporter Types
 */

/**
 * Default filesystem export target paths for the canonical phrases document.
 */
export const DEFAULT_PHRASES_DOCUMENT_TARGET_PATHS: readonly string[] = Object.freeze([
  "phrases.txt",
  "ΜΕΤΑ_ΤΩΝ_ΑΓΙΩΝ_ΑΜΗΝ_phrases.txt",
]);

/**
 * Parameter object for exportPhrasesDocument.
 */
export interface ExportPhrasesDocumentParams {
  readonly targetPaths?: readonly string[];
  readonly content?: string;
}

/**
 * Result array of written file paths.
 */
export type ExportPhrasesDocumentResult = readonly string[];
