# Verse and Versicle Importer Sub-Function

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk` / `src/features/codices-manuscripts/verse-importer/`  
> **50-Step Lifecycle Position:** Steps 1–2 (Manuscript Diplomatic Transcription & Verse Extraction)  
> **Invariants:** 100% offline purity, Codex Sinaiticus canonical baseline, Ring $\mathbb{Z}/22\mathbb{Z}$ preservation.

---

## 1. Domain Vocabulary & Capabilities

- **Versicle (Verse):** A numbered sentence/paragraph unit of canonical biblical scripture (e.g. Revelation 22:21, John 1:1).
- **Manuscript Line:** A single physical row of diplomatic characters penned by ancient scribes on parchment in uncial scriptio continua. In Codex Sinaiticus:
  - Revelation 22:21 Line 1: `ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ` (27 characters, $3 \times 3 \times 3$ Cube of Grace)
  - Revelation 22:21 Line 2: `ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ` (16 characters, $4 \times 4$ Keystone Matrix Seal)
- **Flexible Reference Resolution:** Supports:
  - Positional invocations: `importVerse("REV", 22, 21, 2)` or `importVerse("REV", "22:21", 2)`
  - Parameter records: `importVerse({ book: "REV", chapter: 22, verse: 21, line: 2 })`
  - Canonical default: Defaults to `"sinaiticus"` (Codex Sinaiticus).
- **Geometric Topology Detection:** Automatically computes character counts and flags:
  - $16$ characters: `isSquare16: true` ($4 \times 4$)
  - $25$ characters: `isSquare25: true` ($5 \times 5$)
  - $27$ characters: `isCube27: true` ($3 \times 3 \times 3$)
- **Offline Fallback Architecture:**
  - Tier 1: Local SQLite `geometry/data/manuscripts/manuscripts.db` when populated via `bun run download-codices`.
  - Tier 2: Cached raw diplomatic files under `geometry/data/manuscripts/raw/`.
  - Tier 3: Canonical embedded uncial lines for critical cryptanalysis exemplars.
