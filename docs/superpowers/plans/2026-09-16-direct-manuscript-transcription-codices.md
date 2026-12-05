# Direct Diplomatic Transcriptions (Codex Sinaiticus, Vaticanus, Alexandrinus) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Download, parse, index, and query the complete direct diplomatic transcriptions of the three Great Uncial Codices—Codex Sinaiticus ($\aleph$ / 01), Codex Vaticanus (B / 03), and Codex Alexandrinus (A / 02)—into structured SQLite storage and integrate them with the geometric matrix engine.

**Architecture:** A pure-functional parser domain (`geometry/src/codices/`) normalizes diplomatic uncials and detects geometric matrix candidate lines ($16$-char $4 \times 4$, $25$-char $5 \times 5$, $27$-char $3 \times 3 \times 3$), while an automated download and indexing pipeline (`geometry/scripts/download-codices.ts`) fetches authoritative raw diplomatic transcripts from the Center for New Testament Restoration (CNTR) / INTF, caches raw texts under `geometry/data/manuscripts/raw/`, and indexes them into `geometry/data/manuscripts.db`. CLI flags (`--codex`, `--census`) expose manuscript lookup and geometric census scanning.

**Tech Stack:** TypeScript (strict mode, zero `: any`), Bun (`bun test`, `bun:sqlite`, native `fetch`), SQLite with WAL mode.

---

## Global Constraints

- **Component Folder Triad:** Every function in `geometry/src/codices/` must reside in its own folder named in kebab-case containing `<fn>.types.ts`, `<fn>.test.ts`, `<fn>.ts`, and `index.ts`.
- **Strict Purity:** Pure computation functions (`normalize-diplomatic-uncial`, `parse-diplomatic-transcription`, `filter-geometric-lines`, `query-codex-verse`) must have zero side-effects, immutable parameters (`readonly`), and no direct disk/network I/O.
- **Direct Diplomatic Integrity:** Transcriptions must preserve original scribal orthography (uncials, nomina sacra, single vs double-nu spellings, physical line breaks, column numbers) without eclectically smoothing against Textus Receptus or modern Nestle-Aland editions.
- **Zero-Defect Quality Gate:** Every task must pass `bun test` with 100% green status and `bun x tsc -p ./geometry/tsconfig.json --noEmit` with zero errors.

---

## File Structure

```
geometry/
├── data/
│   └── manuscripts/
│       ├── raw/                       # Cached raw diplomatic texts (.txt)
│       └── manuscripts.db             # SQLite indexed database
├── scripts/
│   ├── download-codices.ts            # Download & SQLite ingestion script
│   └── download-codices.test.ts       # Integration tests for ingestion schema
├── src/
│   └── codices/
│       ├── normalize-diplomatic-uncial/
│       │   ├── normalize-diplomatic-uncial.types.ts
│       │   ├── normalize-diplomatic-uncial.test.ts
│       │   ├── normalize-diplomatic-uncial.ts
│       │   └── index.ts
│       ├── parse-diplomatic-transcription/
│       │   ├── parse-diplomatic-transcription.types.ts
│       │   ├── parse-diplomatic-transcription.test.ts
│       │   ├── parse-diplomatic-transcription.ts
│       │   └── index.ts
│       ├── filter-geometric-lines/
│       │   ├── filter-geometric-lines.types.ts
│       │   ├── filter-geometric-lines.test.ts
│       │   ├── filter-geometric-lines.ts
│       │   └── index.ts
│       ├── query-codex-verse/
│       │   ├── query-codex-verse.types.ts
│       │   ├── query-codex-verse.test.ts
│       │   ├── query-codex-verse.ts
│       │   └── index.ts
│       └── index.ts
├── cli.ts                             # Extended with --codex and --census
└── package.json                       # Script "download-codices"
```

---

## Phase 1: Pure Parsing & Geometric Line Extraction (`geometry/src/codices/`)

### Task 1: `normalize-diplomatic-uncial` Component

**Files:**
- Create: `geometry/src/codices/normalize-diplomatic-uncial/normalize-diplomatic-uncial.types.ts`
- Create: `geometry/src/codices/normalize-diplomatic-uncial/normalize-diplomatic-uncial.test.ts`
- Create: `geometry/src/codices/normalize-diplomatic-uncial/normalize-diplomatic-uncial.ts`
- Create: `geometry/src/codices/normalize-diplomatic-uncial/index.ts`

**Interfaces:**
- Produces:
  ```typescript
  export interface NormalizeDiplomaticUncialParams {
    readonly rawText: string;
    readonly expandNominaSacra?: boolean;
  }
  export function normalizeDiplomaticUncial(input: string | NormalizeDiplomaticUncialParams): string;
  ```

- [ ] **Step 1: Write the failing test**
- [ ] **Step 2: Run test to verify it fails**
- [ ] **Step 3: Implement Pure Uncial Normalizer**
- [ ] **Step 4: Run test to verify it passes**
- [ ] **Step 5: Commit**

---

### Task 2: `parse-diplomatic-transcription` Component

**Files:**
- Create: `geometry/src/codices/parse-diplomatic-transcription/parse-diplomatic-transcription.types.ts`
- Create: `geometry/src/codices/parse-diplomatic-transcription/parse-diplomatic-transcription.test.ts`
- Create: `geometry/src/codices/parse-diplomatic-transcription/parse-diplomatic-transcription.ts`
- Create: `geometry/src/codices/parse-diplomatic-transcription/index.ts`

**Interfaces:**
- Produces:
  ```typescript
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

  export function parseDiplomaticTranscription(
    codexId: CodexSiglum,
    fileContent: string
  ): readonly ManuscriptLineRecord[];
  ```

- [ ] **Step 1: Write the failing test**
- [ ] **Step 2: Run test to verify it fails**
- [ ] **Step 3: Implement Pure Parser**
- [ ] **Step 4: Run test to verify it passes**
- [ ] **Step 5: Commit**

---

### Task 3: `filter-geometric-lines` Component

**Files:**
- Create: `geometry/src/codices/filter-geometric-lines/filter-geometric-lines.types.ts`
- Create: `geometry/src/codices/filter-geometric-lines/filter-geometric-lines.test.ts`
- Create: `geometry/src/codices/filter-geometric-lines/filter-geometric-lines.ts`
- Create: `geometry/src/codices/filter-geometric-lines/index.ts`

**Interfaces:**
- Produces:
  ```typescript
  export type GeometricFormat = "4x4" | "5x5" | "3x3x3";

  export interface GeometricCandidateLine extends ManuscriptLineRecord {
    readonly geometryFormat: GeometricFormat;
    readonly hasMTAAnchor: boolean;
    readonly greekIsopsephySum: number;
  }

  export function filterGeometricLines(
    records: readonly ManuscriptLineRecord[],
    options?: { readonly requireMTAAnchor?: boolean }
  ): readonly GeometricCandidateLine[];
  ```

- [ ] **Step 1: Write the failing test**
- [ ] **Step 2: Run test to verify it fails**
- [ ] **Step 3: Implement Pure Geometric Line Filter**
- [ ] **Step 4: Run test to verify it passes**
- [ ] **Step 5: Commit**

---

## Phase 2: Ingestion & SQLite Engine (`geometry/scripts/download-codices.ts`)

### Task 4: Automated Download & SQLite Indexing Script

**Files:**
- Create: `geometry/scripts/download-codices.ts`
- Create: `geometry/scripts/download-codices.test.ts`
- Modify: `package.json:12` (add `"download-codices"` script)

**Interfaces:**
- SQLite schema: `geometry/data/manuscripts/manuscripts.db` with tables `manuscripts`, `manuscript_lines`.

- [ ] **Step 1: Write integration test for database schema**
- [ ] **Step 2: Run test to verify it fails**
- [ ] **Step 3: Implement `download-codices.ts`**
- [ ] **Step 4: Update `package.json`**
- [ ] **Step 5: Run tests to verify they pass**
- [ ] **Step 6: Commit**

---

## Phase 3: Query Component & CLI Integration

### Task 5: `query-codex-verse` Component

**Files:**
- Create: `geometry/src/codices/query-codex-verse/query-codex-verse.types.ts`
- Create: `geometry/src/codices/query-codex-verse/query-codex-verse.test.ts`
- Create: `geometry/src/codices/query-codex-verse/query-codex-verse.ts`
- Create: `geometry/src/codices/query-codex-verse/index.ts`
- Modify: `geometry/src/codices/index.ts`

**Interfaces:**
- Produces:
  ```typescript
  export interface CodexVerseResult {
    readonly codexId: CodexSiglum;
    readonly book: string;
    readonly chapter: number;
    readonly verse: number;
    readonly lines: readonly ManuscriptLineRecord[];
    readonly combinedUncial: string;
  }

  export function queryCodexVerse(
    db: Database,
    codexId: CodexSiglum,
    book: string,
    chapter: number,
    verse: number
  ): CodexVerseResult;
  ```

- [ ] **Step 1: Write the failing test**
- [ ] **Step 2: Run test to verify it fails**
- [ ] **Step 3: Implement Query Logic**
- [ ] **Step 4: Run test to verify it passes**
- [ ] **Step 5: Commit**

---

### Task 6: CLI Integration & Global Verification

**Files:**
- Modify: `geometry/cli.ts` (expose `--codex <id> [ref]`)

- [ ] **Step 1: Add `--codex` handler in `geometry/cli.ts`**
- [ ] **Step 2: Run verification**
- [ ] **Step 3: Commit**
