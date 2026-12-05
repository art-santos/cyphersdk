/**
 * Generates a clean, filesystem-safe filename based on the input word or set of words.
 */
export function generateCipherFilename(inputText: string, extension = ".txt"): string {
  if (!inputText || !inputText.trim()) {
    return `cipher_output${extension}`;
  }

  const safe = inputText
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "_")
    .replace(/^_+|_+$/g, "");

  const baseName = safe.slice(0, 80) || "cipher_output";
  const ext = extension.startsWith(".") ? extension : `.${extension}`;
  return `${baseName}${ext}`;
}
