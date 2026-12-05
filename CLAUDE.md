# AGENT GUIDELINES & PROJECT COMMANDS

See [RULES.md](./docs/RULES.md) for the authoritative mathematical, cryptographic, geometric, and linguistic specification for the Geometric Matrix Cipher.

## Key Principles & Mandates
1. **Mathematical Invariants:** Invariant grand total sum is `3916`. Corner sum `1690` matches Greek plaintext diagonal. Anti-diagonal sum `92` matches `נאם` and `מאן`.
2. **Four-Tier Rigor:** Always classify extracted words into Tier 1 (Linear Rays), Tier 2 (Serpent Ribbon), Tier 3 (Symmetrical Polygons), or Tier 4 (ELS).
3. **Orthographic Deduplication:** Consolidate multiple grid and sofit occurrences under a single master lemma card.
4. **Coordinate Accuracy:** Never fabricate coordinates or confuse Cartesian `(row, col)` with Semitic reading direction. Coordinates are zero-indexed (`0..3`).
5. **Toponym Classification:** Categorize proper names into Covenant Typology (*Mamre, Pithom, Perath, Etham, Aram*) vs Minor Genealogies (*Zethar, Zetham, Zaza, Amam, Remeth, Ara*).

## Common Commands
* Run all tests: `bun test`
* Run cipher CLI: `bun run calc --cipher`
* Download/build dictionaries: `bun run download-dicts`
