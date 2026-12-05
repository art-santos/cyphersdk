# Codex Gospels & Revelation Ingestion and TileDB Matrix Storage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ingest and index the four Gospels and Revelation from Codex Sinaiticus (01) and the four Gospels from Codex Vaticanus (03) into a local SQLite repository and convert them into persistent TileDB multi-dimensional dense arrays (per-book grids and native/amen-coupled geometric candidate matrices) encoded in dual Milesian Greek isopsephy and Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean residues.

**Architecture:** A multi-tier offline pipeline where ancient Greek diplomatic transcriptions are fetched from official CNTR repositories, parsed with physical line preservation, stored with full-text indexing in SQLite (`manuscripts.db`), and transformed via a pure mathematical service into 2D/3D TileDB dense arrays via `bun:ffi` (`libtiledb_bridge.so`). Lines are systematically classified into native geometric matrices (16, 25, 27) and Amen-coupled candidates (12, 21, 23 characters $+ \text{ΑΜΗΝ} \rightarrow 16, 25, 27$) for direct cryptanalytic matrix manipulation.

**Tech Stack:** TypeScript, Bun, Bun FFI, Bun SQLite, Native TileDB C Library (`libtiledb.so.2.30`), Effect Schema.

**Spec:** Option A from conversation: Strict Manuscript Purity (Vaticanus 03 covers Matthew, Mark, Luke, John and documents a lacuna for Revelation; Sinaiticus 01 covers all four Gospels and Revelation).

---

## Global Constraints

- **Quotient Ring $\mathbb{Z}/22\mathbb{Z}$:** All modular reductions must use Euclidean safe reduction: $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$.
- **Milesian Greek Isopsephy:** Character valuations strictly follow ancient additive Greek numerals ($A=1 \dots \Omega=800$) via `greekCharToIsopsephy`.
- **Amen Seal Constant:** $\text{ΑΜΗΝ} = \text{Α}(1) + \text{Μ}(40) + \text{Η}(8) + \text{Ν}(50) = 99 \equiv 11 \pmod{22}$. Character vector: `[1, 40, 8, 50]`.
- **Curry-Howard Monorepo Laws:** Zero barrel files (`index.ts`) in feature directories; zero `@ts-ignore` / `@ts-expect-error` suppressions; zero `any` types; 100% offline purity with zero network requests during query execution.
- **TileDB Persistence Root:** All TileDB arrays persist under `geometry/data/tiledb/` partitioned by codex and book/geometry.

---

## Review Focus

1. **Vaticanus Revelation Lacuna Query:** Querying Revelation under Codex Vaticanus must fail with an informative historical lacuna error rather than returning empty lines or crashing.
2. **Amen-Coupling Padding & Boundary Alignment:** A 12-character line coupled with $\text{ΑΜΗΝ}$ must produce an exact $4 \times 4$ (16-cell) array where the last 4 cells are exactly `[1, 40, 8, 50]`.
3. **Empty / Damaged Physical Scribal Lines:** Trailing column or foliation markers in CNTR transcription (e.g. `36|3`, `\522`) must be stripped and not count towards character counts.
4. **TileDB Schema Data Type & Dimension Ranges:** Subarray reads beyond the dimension extents must raise clear bounds errors instead of memory segfaults in `libtiledb.so`.
5. **Zero-Filled Cell Handling:** Grid cells in rectangular per-book arrays where lines are shorter than column max must store `val_isopsephy = 0` and sentinel `val_ring22 = -1`.

---

## File Structure

```text
geometry/
├── data/
│   ├── manuscripts/
│   │   ├── raw/                      # Downloaded CNTR 01.txt and 03.txt
│   │   └── manuscripts.db           # SQLite diplomatic lines index
│   └── tiledb/
│       ├── books/                    # Per-book 2D matrix arrays
│       └── geometric/                # Native & Amen-coupled candidate arrays
│
├── scripts/
│   ├── download-codices.ts           # Fetcher and SQLite DB seeder (updated URLs & parser)
│   ├── codices-ingestion.service.ts  # Parser and DB insertion routines
│   └── build-tiledb-codices.ts       # TileDB matrix converter script
│
├── src/
│   ├── codices/
│   │   └── parse-diplomatic-transcription/
│   │       └── parse-diplomatic-transcription.ts  # Address-aware physical line parser
│   │
│   └── features/
│       ├── codices-manuscripts/
│       │   └── verse-importer/
│       │       └── verse-importer.service.ts       # Database query resolution & lacuna handling
│       │
│       └── tiledb-matrix/
│           ├── tiledb-matrix.models.ts  # Types: AmenCoupling, TileDBBookMatrix, GeometricCandidate
│           ├── tiledb-matrix.schema.ts  # Effect schemas for matrix configurations
│           ├── tiledb-matrix.service.ts # Core TileDB array ingestion, numerical conversion, querying
│           └── tiledb-matrix.spec.ts    # Comprehensive unit and integration test suite
```

---

### Task 1: Update CNTR Upstream URLs & Address-Aware Physical Line Parser

**Files:**
- Modify: `geometry/src/codices/parse-diplomatic-transcription/parse-diplomatic-transcription.ts`
- Modify: `geometry/scripts/codices-ingestion.service.ts`
- Modify: `geometry/scripts/download-codices.ts`
- Test: `geometry/scripts/download-codices.test.ts`

**Interfaces:**
- Consumes: CNTR `class 1/01.txt` and `class 1/03.txt` address line streams.
- Produces: `parseDiplomaticTranscription(codexId, fileContent): readonly ManuscriptLineRecord[]` supporting both tab-delimited and CNTR `BBCCCCVVV` formats with `/` physical line expansion.

- [ ] **Step 1: Write failing unit test for CNTR address line parsing with slash line splits**

In `geometry/scripts/download-codices.test.ts`:
```typescript
it("parses CNTR address format with slash-delimited physical lines", () => {
  const cntrSample = "66022021 η χαρισ του /=κυ =ιυ μετα των αγι/ων αμην/36|3";
  const records = parseDiplomaticTranscription("sinaiticus", cntrSample);
  expect(records.length).toBe(3);
  expect(records[0]?.book).toBe("REV");
  expect(records[0]?.chapter).toBe(22);
  expect(records[0]?.verse).toBe(21);
  expect(records[0]?.lineNumber).toBe(1);
  expect(records[0]?.uncialClean).toBe("ΗΧΑΡΙΣΤΟΥ");
  expect(records[1]?.lineNumber).toBe(2);
  expect(records[1]?.uncialClean).toBe("ΚΥΙΥΜΕΤΑΤΩΝΑΓΙ");
  expect(records[2]?.lineNumber).toBe(3);
  expect(records[2]?.uncialClean).toBe("ΩΝΑΜΗΝ");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test geometry/scripts/download-codices.test.ts`
Expected: FAIL with `records.length` equals 0.

- [ ] **Step 3: Implement address parsing and line expansion in `parse-diplomatic-transcription.ts` & update URLs**

1. In `geometry/src/codices/parse-diplomatic-transcription/parse-diplomatic-transcription.ts`, add regex matching `/^(\d{8})\s+(.*)$/`:
   - Characters 0..2: Book number (`40`->MAT, `41`->MRK, `42`->LUK, `43`->JHN, `66`->REV).
   - Characters 2..5: Chapter.
   - Characters 5..8: Verse.
   - Split remaining text on `/`, ignoring column remnant annotations like `36|3`.
2. In `geometry/scripts/download-codices.ts` and `geometry/scripts/codices-ingestion.service.ts`, update `CODEX_URLS` and `CODICES_METADATA`:
   - `sinaiticus`: `https://raw.githubusercontent.com/Center-for-New-Testament-Restoration/transcriptions/main/class%201/01.txt`
   - `vaticanus`: `https://raw.githubusercontent.com/Center-for-New-Testament-Restoration/transcriptions/main/class%201/03.txt`

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test geometry/scripts/download-codices.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add geometry/src/codices/parse-diplomatic-transcription/parse-diplomatic-transcription.ts geometry/scripts/codices-ingestion.service.ts geometry/scripts/download-codices.ts geometry/scripts/download-codices.test.ts
git commit -m "feat(codices): support CNTR address transcription parsing and update upstream URLs"
```

---

### Task 2: Ingest Gospels & Revelation into SQLite `manuscripts.db`

**Files:**
- Modify: `geometry/scripts/download-codices.ts`
- Modify: `geometry/src/features/codices-manuscripts/verse-importer/verse-importer.service.ts`
- Test: `geometry/src/features/codices-manuscripts/verse-importer/verse-importer.spec.ts`

**Interfaces:**
- Consumes: `downloadAndIngestManuscripts(): Promise<void>`
- Produces: Populated `geometry/data/manuscripts/manuscripts.db` with indexed `manuscript_lines` and `manuscripts` tables.
- Produces: `importVerse` throwing specific error on `vaticanus` + `REV` queries explaining the 4th-century lacuna.

- [ ] **Step 1: Write test for Vaticanus Revelation lacuna error and Sinaiticus Revelation resolution**

In `geometry/src/features/codices-manuscripts/verse-importer/verse-importer.spec.ts`:
```typescript
it("Given: Codex Vaticanus, When: querying Revelation, Then: throws explicit 4th-century lacuna error", () => {
  expect(() => importVerse({ book: "REV", chapter: 1, verse: 1, codexId: "vaticanus" }))
    .toThrow("Revelation is not extant in Codex Vaticanus (B/03) due to 4th-century parchment lacuna");
});

it("Given: Codex Sinaiticus, When: querying Matthew 1:1, Then: resolves from ingested manuscripts.db", () => {
  const result = importVerse({ book: "MAT", chapter: 1, verse: 1, codexId: "sinaiticus" });
  expect(result.codexId).toBe("sinaiticus");
  expect(result.book).toBe("MAT");
  expect(result.chapter).toBe(1);
  expect(result.verse).toBe(1);
  expect(result.lineCount).toBeGreaterThan(0);
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `bun test geometry/src/features/codices-manuscripts/verse-importer/verse-importer.spec.ts`
Expected: FAIL (database does not exist yet).

- [ ] **Step 3: Implement database creation, download execution, and lacuna guard**

1. In `geometry/src/features/codices-manuscripts/verse-importer/verse-importer.service.ts`, add explicit guard:
   ```typescript
   if (codexId === "vaticanus" && book.toUpperCase() === "REV") {
     throw new Error(
       "Revelation is not extant in Codex Vaticanus (B/03) due to 4th-century parchment lacuna after Hebrews 9:14. Use Codex Sinaiticus ('sinaiticus') for Revelation."
     );
   }
   ```
2. Execute `bun run geometry/scripts/download-codices.ts` to fetch and populate `geometry/data/manuscripts/manuscripts.db`.

- [ ] **Step 4: Verify test passes and inspect SQLite record counts**

Run: `bun test geometry/src/features/codices-manuscripts/verse-importer/verse-importer.spec.ts`
Run: `bun -e 'import { Database } from "bun:sqlite"; const db = new Database("geometry/data/manuscripts/manuscripts.db"); console.log(db.query("SELECT codex_id, book, count(*) as count FROM manuscript_lines GROUP BY codex_id, book").all());'`
Expected: PASS; ~28,000 Sinaiticus lines (MAT, MRK, LUK, JHN, REV) and ~21,000 Vaticanus lines (MAT, MRK, LUK, JHN).

- [ ] **Step 5: Commit**

```bash
git add geometry/src/features/codices-manuscripts/verse-importer/verse-importer.service.ts geometry/src/features/codices-manuscripts/verse-importer/verse-importer.spec.ts geometry/scripts/download-codices.ts
git commit -m "feat(codices): ingest Gospels and Revelation into manuscripts.db and guard Vaticanus lacuna"
```

---

### Task 3: Numerical Greek Conversion & Amen Coupling Domain Types

**Files:**
- Create/Modify: `geometry/src/features/tiledb-matrix/tiledb-matrix.models.ts`
- Create/Modify: `geometry/src/features/tiledb-matrix/tiledb-matrix.schema.ts`
- Test: `geometry/src/features/tiledb-matrix/tiledb-matrix.spec.ts`

**Interfaces:**
- Produces: `AmenCouplingCandidateType = "native_16" | "amen_12" | "native_25" | "amen_21" | "native_27" | "amen_23" | "none"`
- Produces: `NumericalGreekCell = { isopsephy: number; ring22: number; char: string }`
- Produces: `AmenCoupledMatrixLine = { originalText: string; coupledText: string; isAmenCoupled: boolean; isopsephyVector: readonly number[]; ring22Vector: readonly number[]; format: GeometricFormat }`

- [ ] **Step 1: Write the failing tests for Amen-coupling classification and numerical vector conversion**

In `geometry/src/features/tiledb-matrix/tiledb-matrix.spec.ts`:
```typescript
it("converts uncial Greek line to dual isopsephy and ring22 vectors", () => {
  const line = "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ"; // 16 chars
  const result = convertUncialToNumericalLine(line);
  expect(result.isopsephyVector.length).toBe(16);
  expect(result.ring22Vector.length).toBe(16);
  expect(result.isopsephyVector[0]).toBe(40); // Μ
  expect(result.ring22Vector[0]).toBe(18);    // 40 mod 22 = 18
  expect(result.format).toBe("4x4");
  expect(result.isAmenCoupled).toBe(false);
});

it("couples 12-character line with ΑΜΗΝ into 16-character 4x4 matrix", () => {
  const line12 = "ΕΝΑΡΧΗΗΝΟΛΟΓ"; // 12 chars
  const result = convertUncialToNumericalLine(line12, { enableAmenCoupling: true });
  expect(result.isAmenCoupled).toBe(true);
  expect(result.coupledText).toBe("ΕΝΑΡΧΗΗΝΟΛΟΓΑΜΗΝ");
  expect(result.isopsephyVector.length).toBe(16);
  expect(result.isopsephyVector.slice(12)).toEqual([1, 40, 8, 50]); // Α, Μ, Η, Ν
  expect(result.ring22Vector.slice(12)).toEqual([1, 18, 8, 6]);    // residues
  expect(result.format).toBe("4x4");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test geometry/src/features/tiledb-matrix/tiledb-matrix.spec.ts`
Expected: FAIL with `convertUncialToNumericalLine` not defined.

- [ ] **Step 3: Define models, schemas, and implement `convertUncialToNumericalLine` in `tiledb-matrix.service.ts`**

1. In `geometry/src/features/tiledb-matrix/tiledb-matrix.models.ts`:
   Define `AmenCouplingCandidateType`, `AmenCoupledMatrixLine`, `NumericalGreekCell`.
2. In `geometry/src/features/tiledb-matrix/tiledb-matrix.schema.ts`:
   Define Effect schemas for the above types.
3. In `geometry/src/features/tiledb-matrix/tiledb-matrix.service.ts`:
   Implement `convertUncialToNumericalLine(text: string, options?: { enableAmenCoupling?: boolean }): AmenCoupledMatrixLine`:
   - Compute `isopsephy` using `greekCharToIsopsephy(char)` and `safeMod22`.
   - If `length === 12`, `21`, or `23` and `enableAmenCoupling: true`, append `ΑΜΗΝ` (`[1, 40, 8, 50]`).

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test geometry/src/features/tiledb-matrix/tiledb-matrix.spec.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add geometry/src/features/tiledb-matrix/tiledb-matrix.models.ts geometry/src/features/tiledb-matrix/tiledb-matrix.schema.ts geometry/src/features/tiledb-matrix/tiledb-matrix.service.ts geometry/src/features/tiledb-matrix/tiledb-matrix.spec.ts
git commit -m "feat(tiledb): add numerical Greek conversion and Amen-coupling models and logic"
```

---

### Task 4: Per-Book 2D Dense Matrix Storage in TileDB

**Files:**
- Modify: `geometry/src/features/tiledb-matrix/tiledb-matrix.service.ts`
- Test: `geometry/src/features/tiledb-matrix/tiledb-matrix.spec.ts`

**Interfaces:**
- Produces: `ingestBookMatrixToTileDB(params: { codexId: CodexSiglum; book: string; lines: readonly ManuscriptLineRecord[]; baseDir?: string }): { isopsephyUri: string; ring22Uri: string; rows: number; maxCols: number }`
- Produces: `readBookMatrixSlice(uri: string, range: MatrixSubarrayRange): number[][]`

- [ ] **Step 1: Write test for creating and slicing a per-book TileDB array**

In `geometry/src/features/tiledb-matrix/tiledb-matrix.spec.ts`:
```typescript
it("ingests book lines into per-book 2D TileDB arrays and allows fast sub-slice retrieval", () => {
  const dummyLines: ManuscriptLineRecord[] = [
    {
      codexId: "sinaiticus",
      book: "REV",
      chapter: 22,
      verse: 21,
      columnNumber: 1,
      lineNumber: 1,
      rawDiplomaticText: "Η ΧΑΡΙΣ ΤΟΥ",
      uncialClean: "ΗΧΑΡΙΣΤΟΥ", // 9 chars
      characterCount: 9,
    },
    {
      codexId: "sinaiticus",
      book: "REV",
      chapter: 22,
      verse: 21,
      columnNumber: 1,
      lineNumber: 2,
      rawDiplomaticText: "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ ΑΜΗΝ",
      uncialClean: "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ", // 16 chars
      characterCount: 16,
    },
  ];

  const baseDir = "/tmp/opencode/test_tiledb_books";
  const result = ingestBookMatrixToTileDB({
    codexId: "sinaiticus",
    book: "REV",
    lines: dummyLines,
    baseDir,
  });

  expect(result.rows).toBe(2);
  expect(result.maxCols).toBe(16);

  // Read line 2 (index 1) full columns [0..15]
  const line2Slice = readTileDBMatrix(result.isopsephyUri, {
    rowStart: 1,
    rowEnd: 1,
    colStart: 0,
    colEnd: 15,
  });

  expect(line2Slice[0]?.length).toBe(16);
  expect(line2Slice[0]?.[0]).toBe(40); // Μ
  expect(line2Slice[0]?.[15]).toBe(50); // Ν
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `bun test geometry/src/features/tiledb-matrix/tiledb-matrix.spec.ts`
Expected: FAIL with `ingestBookMatrixToTileDB` not defined.

- [ ] **Step 3: Implement `ingestBookMatrixToTileDB` in `tiledb-matrix.service.ts`**

Calculate max line length across `lines`, create two dense arrays at `<baseDir>/<codex>/<book>/isopsephy` and `<baseDir>/<codex>/<book>/ring22`, and write padded rows via `createTileDBDenseMatrix` and `writeTileDBMatrix`.

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test geometry/src/features/tiledb-matrix/tiledb-matrix.spec.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add geometry/src/features/tiledb-matrix/tiledb-matrix.service.ts geometry/src/features/tiledb-matrix/tiledb-matrix.spec.ts
git commit -m "feat(tiledb): implement per-book 2D dense matrix storage and slicing"
```

---

### Task 5: Geometric Candidate Matrix Storage in TileDB (Native & Amen-Coupled)

**Files:**
- Modify: `geometry/src/features/tiledb-matrix/tiledb-matrix.service.ts`
- Test: `geometry/src/features/tiledb-matrix/tiledb-matrix.spec.ts`

**Interfaces:**
- Produces: `ingestGeometricCandidatesToTileDB(params: { codexId: CodexSiglum; lines: readonly ManuscriptLineRecord[]; baseDir?: string }): GeometricIngestionSummary`
- Categories created:
  - `square_16`: Native $4 \times 4$ matrices
  - `square_16_amen`: 12-char lines coupled with $\text{ΑΜΗΝ} \rightarrow 4 \times 4$
  - `square_25`: Native $5 \times 5$ matrices
  - `square_25_amen`: 21-char lines coupled with $\text{ΑΜΗΝ} \rightarrow 5 \times 5$
  - `cube_27`: Native $3 \times 3 \times 3$ volumetric cubes
  - `cube_27_amen`: 23-char lines coupled with $\text{ΑΜΗΝ} \rightarrow 3 \times 3 \times 3$

- [ ] **Step 1: Write test asserting geometric partitioning and 4x4 matrix reconstruction**

In `geometry/src/features/tiledb-matrix/tiledb-matrix.spec.ts`:
```typescript
it("stores native and amen-coupled geometric candidates in dedicated TileDB matrices", () => {
  const sampleLines: ManuscriptLineRecord[] = [
    {
      codexId: "sinaiticus",
      book: "REV",
      chapter: 22,
      verse: 21,
      columnNumber: 1,
      lineNumber: 3290,
      rawDiplomaticText: "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ ΑΜΗΝ",
      uncialClean: "ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ", // 16 chars (native 4x4)
      characterCount: 16,
    },
    {
      codexId: "sinaiticus",
      book: "JHN",
      chapter: 1,
      verse: 1,
      columnNumber: 1,
      lineNumber: 10,
      rawDiplomaticText: "ΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓ", // 12 chars (amen candidate)
      uncialClean: "ΕΝΑΡΧΗΗΝΟΛΟΓ",
      characterCount: 12,
    },
  ];

  const baseDir = "/tmp/opencode/test_tiledb_geom";
  const summary = ingestGeometricCandidatesToTileDB({
    codexId: "sinaiticus",
    lines: sampleLines,
    baseDir,
  });

  expect(summary.nativeSquare16Count).toBe(1);
  expect(summary.amenSquare16Count).toBe(1);

  // Read native 4x4 matrix
  const native4x4 = readTileDBMatrix(summary.arrays.square_16.isopsephyUri, {
    rowStart: 0,
    rowEnd: 3,
    colStart: 0,
    colEnd: 3,
  });
  expect(native4x4.length).toBe(4);
  expect(native4x4[0]?.length).toBe(4);
  expect(native4x4[0]?.[0]).toBe(40); // Μ
  expect(native4x4[3]?.[3]).toBe(50); // Ν
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `bun test geometry/src/features/tiledb-matrix/tiledb-matrix.spec.ts`
Expected: FAIL with `ingestGeometricCandidatesToTileDB` not defined.

- [ ] **Step 3: Implement `ingestGeometricCandidatesToTileDB` in `tiledb-matrix.service.ts`**

Partition lines based on character counts ($16, 12, 25, 21, 27, 23$). Reshape flat vectors into $4 \times 4$ ($16$ and $12+\text{ΑΜΗΝ}$), $5 \times 5$ ($25$ and $21+\text{ΑΜΗΝ}$), and $3 \times 9$ / 3D cubes ($27$ and $23+\text{ΑΜΗΝ}$). Write them into TileDB arrays with dual isopsephy and ring22 attributes.

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test geometry/src/features/tiledb-matrix/tiledb-matrix.spec.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add geometry/src/features/tiledb-matrix/tiledb-matrix.service.ts geometry/src/features/tiledb-matrix/tiledb-matrix.spec.ts
git commit -m "feat(tiledb): implement native and amen-coupled geometric matrix candidate storage"
```

---

### Task 6: CLI Tool & Automation Script (`build-tiledb-codices.ts`)

**Files:**
- Create: `geometry/scripts/build-tiledb-codices.ts`
- Modify: `package.json`
- Test: `geometry/src/features/tiledb-matrix/tiledb-matrix.spec.ts`

**Interfaces:**
- Command: `bun run build:tiledb`
- Populates `geometry/data/tiledb/` from `geometry/data/manuscripts/manuscripts.db`.
- Emits summary table detailing all books and geometric candidate categories.

- [ ] **Step 1: Write test for script execution logic**

Ensure script exports `buildTileDBCodices(options)` so it can be verified in a unit test with an in-memory or fixture database.

- [ ] **Step 2: Implement `build-tiledb-codices.ts` and add npm script**

1. Create `geometry/scripts/build-tiledb-codices.ts` importing `ingestBookMatrixToTileDB` and `ingestGeometricCandidatesToTileDB`.
2. Connect to `geometry/data/manuscripts/manuscripts.db`, read lines for `sinaiticus` (MAT, MRK, LUK, JHN, REV) and `vaticanus` (MAT, MRK, LUK, JHN).
3. Ingest both codices into `geometry/data/tiledb/` and print an alignment table.
4. Add `"build:tiledb": "bun run geometry/scripts/build-tiledb-codices.ts"` in `package.json`.

- [ ] **Step 3: Run the build script to populate TileDB arrays**

Run: `bun run build:tiledb`
Expected: Output shows all per-book arrays and geometric candidate arrays created cleanly under `geometry/data/tiledb/`.

- [ ] **Step 4: Run full project test suite**

Run: `bun test`
Expected: 100% green across all tests.

- [ ] **Step 5: Commit**

```bash
git add geometry/scripts/build-tiledb-codices.ts package.json
git commit -m "feat(tiledb): add build:tiledb automation script and CLI integration"
```

---

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-10-05-codex-gospels-revelation-tiledb.md`. Please review the plan. Which execution approach would you prefer?

- **Subagent-driven** - A fresh subagent implements each task and a fresh reviewer checks it before the next one starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task and per review.
- **Native** - I implement every task myself in this session, the way this harness runs work, then one fresh reviewer on the most capable model checks the whole branch. Cheapest and fastest; no independent review until the end. Runs well with a mid-tier session model, since the plan carries the design.

For this plan I recommend **Native**, because the tasks are tightly coupled around the existing TileDB C bridge and SQLite database, allowing immediate iteration and end-to-end verification in this session. Does the plan capture what you want, and which approach should we use?
