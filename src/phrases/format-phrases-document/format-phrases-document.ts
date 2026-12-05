/**
 * Universal Linguistic Matrix Model (ULMM) - Phrases Document Formatter
 *
 * Implements canonical phrases document string formatting.
 * Returns the exhaustive, verified phrases document detailing the 10-node Eulerian loop,
 * the 4 Hamiltonian serpent ribbons, the 46 canonical chained pairs, and biblical theological synthesis.
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  CANONICAL_PHRASES_DOCUMENT_TEMPLATE,
  type FormatPhrasesDocumentParams,
  type FormatPhrasesDocumentResult,
} from "./format-phrases-document.types.ts";

export { CANONICAL_PHRASES_DOCUMENT_TEMPLATE };

/**
 * Type guard for FormatPhrasesDocumentParams.
 */
function isFormatPhrasesDocumentParams(
  input: unknown
): input is FormatPhrasesDocumentParams {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}

/**
 * Returns the fully formatted Canonical Phrases document string.
 *
 * Supports optional parameter object for custom template override,
 * checks filesystem caches if available, and falls back to the embedded canonical template.
 *
 * @param params Optional FormatPhrasesDocumentParams
 * @returns Complete canonical phrases document string
 */
export function formatPhrasesDocument(
  params?: FormatPhrasesDocumentParams
): FormatPhrasesDocumentResult {
  if (isFormatPhrasesDocumentParams(params) && params.template) {
    return params.template;
  }

  const potentialPaths = [
    resolve(process.cwd(), "phrases.txt"),
    resolve(process.cwd(), "artifacts/phrases.txt"),
    resolve(process.cwd(), "geometry/phrases.txt"),
    resolve(import.meta.dir ?? ".", "../../phrases.txt"),
    resolve(import.meta.dir ?? ".", "../../../../phrases.txt"),
  ];

  for (const p of potentialPaths) {
    try {
      if (existsSync(p)) {
        const content = readFileSync(p, "utf-8");
        if (content.length > 500 && content.includes("4144")) {
          return content;
        }
      }
    } catch {
      // Continue to next potential path or canonical template fallback
    }
  }

  return CANONICAL_PHRASES_DOCUMENT_TEMPLATE;
}
