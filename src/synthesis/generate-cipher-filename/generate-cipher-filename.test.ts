import { describe, it, expect } from "bun:test";
import { generateCipherFilename } from "./generate-cipher-filename.ts";

describe("generateCipherFilename", () => {
  it("should generate clean filename from Greek text", () => {
    const fn = generateCipherFilename("ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ ΑΜΗΝ");
    expect(fn).toBe("ΜΕΤΑ_ΤΩΝ_ΑΓΙΩΝ_ΑΜΗΝ.txt");
  });

  it("should handle custom extension", () => {
    const fn = generateCipherFilename("TEST", "json");
    expect(fn).toBe("TEST.json");
  });

  it("should fall back to default when empty", () => {
    expect(generateCipherFilename("")).toBe("cipher_output.txt");
    expect(generateCipherFilename("   ")).toBe("cipher_output.txt");
  });
});
