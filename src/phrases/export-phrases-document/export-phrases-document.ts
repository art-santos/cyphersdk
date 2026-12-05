/**
 * Universal Linguistic Matrix Model (ULMM) - Phrases Document Exporter
 *
 * Exports the canonical phrases document to target filesystem paths.
 * Defaults to ["phrases.txt", "ΜΕΤΑ_ΤΩΝ_ΑΓΙΩΝ_ΑΜΗΝ_phrases.txt"].
 */

import { writeFileSync } from "node:fs";
import { formatPhrasesDocument } from "../format-phrases-document/index.ts";
import {
  DEFAULT_PHRASES_DOCUMENT_TARGET_PATHS,
  type ExportPhrasesDocumentParams,
  type ExportPhrasesDocumentResult,
} from "./export-phrases-document.types.ts";

export { DEFAULT_PHRASES_DOCUMENT_TARGET_PATHS };

/**
 * Type guard for ExportPhrasesDocumentParams.
 */
function isExportPhrasesDocumentParams(
  input: unknown
): input is ExportPhrasesDocumentParams {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input) &&
    ("targetPaths" in input || "content" in input)
  );
}

/**
 * Exports the canonical phrases document to target filesystem paths.
 *
 * Supports dual invocation styles:
 * - Positional target paths array: `exportPhrasesDocument(targetPaths?)`
 * - Parameter object: `exportPhrasesDocument({ targetPaths?, content? })`
 *
 * @param targetPathsOrParams Target paths array or parameter object
 * @returns Immutable array of file paths written
 */
export function exportPhrasesDocument(
  targetPaths?: readonly string[]
): ExportPhrasesDocumentResult;
export function exportPhrasesDocument(
  params: ExportPhrasesDocumentParams
): ExportPhrasesDocumentResult;
export function exportPhrasesDocument(
  targetPathsOrParams?: readonly string[] | ExportPhrasesDocumentParams
): ExportPhrasesDocumentResult {
  let paths: readonly string[];
  let content: string;

  if (isExportPhrasesDocumentParams(targetPathsOrParams)) {
    paths =
      targetPathsOrParams.targetPaths && targetPathsOrParams.targetPaths.length > 0
        ? targetPathsOrParams.targetPaths
        : DEFAULT_PHRASES_DOCUMENT_TARGET_PATHS;
    content = targetPathsOrParams.content ?? formatPhrasesDocument();
  } else {
    paths =
      targetPathsOrParams && targetPathsOrParams.length > 0
        ? targetPathsOrParams
        : DEFAULT_PHRASES_DOCUMENT_TARGET_PATHS;
    content = formatPhrasesDocument();
  }

  for (const p of paths) {
    writeFileSync(p, content, "utf-8");
  }

  return Object.freeze([...paths]);
}
