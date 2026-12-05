import type { CipherPipelineResult } from "../../ray-tracing-2d/index.ts";
import { generateCipherFilename } from "../generate-cipher-filename/index.ts";
import { formatCipherReport } from "../format-cipher-report/index.ts";
import { formatDirectWordsDocument } from "../format-direct-words-document/index.ts";
import { formatAlphaOmegaWordsDocument } from "../format-alpha-omega-words-document/index.ts";
import { formatTwoLetterReport } from "../format-two-letter-report/index.ts";
import type { SavedReportFiles } from "./save-cipher-report.types.ts";

/**
 * Saves both Page 1 (4 & 3-letter words report), Page 2 (2-letter words report),
 * and the two dedicated separated word documents (direct_words.txt and alpha_omega_words.txt).
 * Returns the file paths of all written files.
 */
export async function saveCipherReport(
  result: CipherPipelineResult,
  filePath?: string
): Promise<SavedReportFiles> {
  const primaryPath =
    filePath && filePath.trim() !== ""
      ? filePath
      : generateCipherFilename(result.sourceRaw);

  const dotIdx = primaryPath.lastIndexOf(".");
  const basePrefix = dotIdx !== -1 ? primaryPath.slice(0, dotIdx) : primaryPath;
  const ext = dotIdx !== -1 ? primaryPath.slice(dotIdx) : ".txt";

  const directWordsPath = `${basePrefix}_direct_words${ext}`;
  const alphaOmegaWordsPath = `${basePrefix}_alpha_omega_words${ext}`;
  const twoLetterPath = `${basePrefix}_2letters${ext}`;

  const primaryReport = formatCipherReport(result);
  const directReport = formatDirectWordsDocument(result);
  const alphaOmegaReport = formatAlphaOmegaWordsDocument(result);
  const twoLetterReport = formatTwoLetterReport(result);

  await Bun.write(primaryPath, primaryReport);
  await Bun.write(directWordsPath, directReport);
  await Bun.write(alphaOmegaWordsPath, alphaOmegaReport);
  await Bun.write(twoLetterPath, twoLetterReport);

  // Also write clean root mirrors for immediate convenience
  await Bun.write("direct_words.txt", directReport);
  await Bun.write("alpha_omega_words.txt", alphaOmegaReport);

  return {
    primaryPath,
    directWordsPath,
    alphaOmegaWordsPath,
    twoLetterPath
  };
}
