# Collapse Nested Root Directory and Symlink Seams Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Flatten the nested `geometry/geometry` directory structure into a single unified root module, eliminating circular symlinks, dual package manifests, and path translation friction while preserving 100% test pass rates and build integrity.

**Architecture:** The repository currently maintains an inner `geometry/` repository clone with 8 circular root symlinks (`src`, `ci`, `cipher`, `tables.ts`, `dictionary.ts`), two competing `package.json` manifests, and split tool configurations. This refactoring unifies the project root as the sole canonical module seam by promoting `geometry/src/`, `geometry/cipher/`, and root utilities to the top level, unifying `tsconfig.json` and `package.json`, and deleting the inner nesting and symlink indirection layers.

**Tech Stack:** Bun runtime & test runner (`bun test`), TypeScript 7.0 (`typescript@^7`, `@typescript/typescript6` compiler API bridge), `tsup` bundler (dual ESM/CJS emission), LibSQL / SQLite bindings.

**Spec:** `/tmp/architecture-review-20261005.html` (Architecture Review Candidate 1) and `FEATURE_COLOCATION_REFACTORING_PLAN.md`.

## Global Constraints

- Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean safe modulo normalization must be preserved across all promoted modules: `((n % 22) + 22) % 22`.
- Zero-Any Governance: zero instances of `any` types introduced.
- Zero-Suppression Directives: no `@ts-ignore`, `@ts-expect-error`, or `@ts-nocheck` allowed.
- Offline Purity: 100% offline execution; zero network requests in tests or build.
- Verification Gate: all 7,942 tests must pass (`bun test`) and dual ESM/CJS build must succeed (`bun run build`).

## Review Focus

- Circular symlink traversal failure: files moved out of `geometry/` must not leave dangling symlinks or broken relative import paths (`../src/` vs `./src/`).
- Package export resolution breakage: consumers importing from `.` or `./recipes` or `./visualization` via `tsup` or `package.json` exports must resolve correctly.
- Missing scripts or ingestion utilities: `geometry/scripts/` (codices and jastrow ingestion) must be safely merged into root `scripts/` without clobbering existing audit/runner scripts.
- SQLite database location integrity: `data/lexicon.db` path references in `dictionary.ts` and feature repositories must resolve without relying on nested `geometry/data` paths.
- TypeScript declaration generation: `tsconfig.json` path changes in `tsup.config.ts` must generate all `.d.ts` declaration maps without compilation errors.

---

### Task 1: Establish Root TypeScript Configuration and Unified Package Scripts

**Files:**
- Create: `tsconfig.json` (at project root, promoted from `geometry/tsconfig.json`)
- Modify: `package.json:34-49`
- Modify: `tsup.config.ts:78`
- Test: Verification via `bun run typecheck`

**Interfaces:**
- Consumes: `geometry/tsconfig.json`, `geometry/package.json`
- Produces: Root `tsconfig.json` valid for all project files, updated `package.json` scripts pointing directly to root paths without `./geometry/` prefix.

- [ ] **Step 1: Write the failing verification step for root tsconfig**

Check that running `bunx tsc -p ./tsconfig.json --noEmit` fails before `tsconfig.json` is created.
Run: `test -f tsconfig.json || echo "MISSING_ROOT_TSCONFIG"`
Expected: `MISSING_ROOT_TSCONFIG`

- [ ] **Step 2: Copy `geometry/tsconfig.json` to project root `./tsconfig.json`**

Promote `geometry/tsconfig.json` to `./tsconfig.json` preserving all compiler options:
```json
{
  "compilerOptions": {
    "lib": ["ESNext", "DOM"],
    "target": "ESNext",
    "module": "Preserve",
    "moduleDetection": "force",
    "jsx": "react-jsx",
    "allowJs": true,
    "types": ["bun"],
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "noEmit": true,
    "ignoreDeprecations": "6.0",
    "strict": true,
    "skipLibCheck": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noUnusedLocals": false,
    "noUnusedParameters": false,
    "noPropertyAccessFromIndexSignature": false
  }
}
```

- [ ] **Step 3: Update `tsup.config.ts` to reference root `./tsconfig.json`**

Edit line 78 in `tsup.config.ts` from:
```typescript
tsconfig: "./geometry/tsconfig.json",
```
to:
```typescript
tsconfig: "./tsconfig.json",
```

- [ ] **Step 4: Update `package.json` scripts and bin metadata**

Update `package.json` to run directly on the root workspace:
- Change `"test": "bun test ./geometry"` to `"test": "bun test"`
- Change `"test:ai": "bun test ./geometry > /dev/null && echo 'OK' || bun test ./geometry"` to `"test:ai": "bun test > /dev/null && echo 'OK' || bun test"`
- Change `"typecheck": "bunx tsc -p ./geometry/tsconfig.json --noEmit"` to `"typecheck": "bunx tsc -p ./tsconfig.json --noEmit"`
- Change `"typecheck:ai": "bunx tsc -p ./geometry/tsconfig.json --noEmit > /dev/null && echo 'OK' || bunx tsc -p ./geometry/tsconfig.json --noEmit"` to `"typecheck:ai": "bunx tsc -p ./tsconfig.json --noEmit > /dev/null && echo 'OK' || bunx tsc -p ./tsconfig.json --noEmit"`
- Add CLI bin commands from `geometry/package.json`:
```json
"bin": {
  "geometry-calc": "./cli.ts",
  "geometry-dict": "./dict-cli.ts"
}
```

- [ ] **Step 5: Verify typecheck passes with root `tsconfig.json`**

Run: `bun run typecheck`
Expected: Process exits 0 with zero diagnostic errors.

- [ ] **Step 6: Commit**

```bash
git add tsconfig.json tsup.config.ts package.json
git commit -m "chore(arch): establish root tsconfig and unify package scripts"
```

---

### Task 2: Merge Ingestion Scripts and Database Assets to Root

**Files:**
- Modify: `scripts/` (incorporating `geometry/scripts/*`)
- Create: `data/` (moving `geometry/data/*` to `./data/`)
- Test: `bun test scripts/download-codices.test.ts` and verify `data/lexicon.db` presence

**Interfaces:**
- Consumes: `geometry/scripts/codices-ingestion.*`, `geometry/scripts/jastrow-ingestion.*`, `geometry/scripts/download-codices.*`, `geometry/data/lexicon.db`
- Produces: Root `data/lexicon.db` and unified `scripts/` containing all ingestion models, schemas, and services.

- [ ] **Step 1: Write test checking root `data/lexicon.db` existence**

Verify test command before move:
Run: `test -f data/lexicon.db || echo "LEXICON_DB_NOT_IN_ROOT"`
Expected: `LEXICON_DB_NOT_IN_ROOT`

- [ ] **Step 2: Move `geometry/data` to `./data`**

Move directory:
```bash
mv geometry/data ./data
```

- [ ] **Step 3: Copy missing scripts from `geometry/scripts/` into `./scripts/`**

Copy the following files into `./scripts/`:
- `geometry/scripts/README.md` -> `scripts/INGESTION_README.md`
- `geometry/scripts/codices-ingestion.models.ts` -> `scripts/codices-ingestion.models.ts`
- `geometry/scripts/codices-ingestion.schema.ts` -> `scripts/codices-ingestion.schema.ts`
- `geometry/scripts/codices-ingestion.service.ts` -> `scripts/codices-ingestion.service.ts`
- `geometry/scripts/codices-ingestion.spec.ts` -> `scripts/codices-ingestion.spec.ts`
- `geometry/scripts/download-codices.test.ts` -> `scripts/download-codices.test.ts`
- `geometry/scripts/download-codices.ts` -> `scripts/download-codices.ts`
- `geometry/scripts/jastrow-ingestion.models.ts` -> `scripts/jastrow-ingestion.models.ts`
- `geometry/scripts/jastrow-ingestion.schema.ts` -> `scripts/jastrow-ingestion.schema.ts`
- `geometry/scripts/jastrow-ingestion.service.ts` -> `scripts/jastrow-ingestion.service.ts`
- `geometry/scripts/jastrow-ingestion.spec.ts` -> `scripts/jastrow-ingestion.spec.ts`

- [ ] **Step 4: Run script tests to verify they pass from the new root location**

Run: `bun test scripts/download-codices.test.ts scripts/jastrow-ingestion.spec.ts scripts/codices-ingestion.spec.ts`
Expected: PASS (all tests green)

- [ ] **Step 5: Commit**

```bash
git add data scripts
git commit -m "chore(arch): promote lexicon database and ingestion scripts to root"
```

---

### Task 3: Replace Symlinks with Canonical Source Directories (`src` and `cipher`)

**Files:**
- Modify: `src` (remove symlink `src -> geometry/src`, move real directory `geometry/src` to `./src`)
- Modify: `cipher` (remove symlink `cipher -> geometry/cipher`, move real directory `geometry/cipher` to `./cipher`)
- Modify: `ci` (remove symlink `ci -> geometry/src/ci`)
- Modify: `tables.ts` (remove symlink, move `geometry/tables.ts` to `./tables.ts`)
- Modify: `dictionary.ts` (remove symlink, move `geometry/dictionary.ts` to `./dictionary.ts`)
- Test: `bun test src/sdk.test.ts test/seams/public-seams.test.ts`

**Interfaces:**
- Consumes: Real directories inside `geometry/`
- Produces: Native directories and root files in root directory, zero symlink indirection.

- [ ] **Step 1: Verify current root entries are symlinks**

Run: `[ -L src ] && [ -L cipher ] && [ -L tables.ts ] && [ -L dictionary.ts ] && [ -L ci ] && echo "ALL_SYMLINKS_PRESENT"`
Expected: `ALL_SYMLINKS_PRESENT`

- [ ] **Step 2: Unlink symlinks and promote physical directories**

Remove symlinks and move physical directories to project root:
```bash
rm src cipher tables.ts dictionary.ts ci
mv geometry/src ./src
mv geometry/cipher ./cipher
mv geometry/tables.ts ./tables.ts
mv geometry/dictionary.ts ./dictionary.ts
```

- [ ] **Step 3: Move remaining top-level utility files from `geometry/` to root**

Move the following files from `geometry/` to `./`:
- `geometry/calculator.ts` -> `./calculator.ts`
- `geometry/calculator.test.ts` -> `./calculator.test.ts`
- `geometry/dictionary.test.ts` -> `./dictionary.test.ts`
- `geometry/digit-converter.ts` -> `./digit-converter.ts`
- `geometry/digit-converter.test.ts` -> `./digit-converter.test.ts`
- `geometry/cli.ts` -> `./cli.ts`
- `geometry/dict-cli.ts` -> `./dict-cli.ts`
- `geometry/server.ts` -> `./server.ts`
- `geometry/server.test.ts` -> `./server.test.ts`
- `geometry/cipher-matrix.ts` -> `./cipher-matrix.ts`
- `geometry/cipher-matrix.test.ts` -> `./cipher-matrix.test.ts`
- `geometry/facade-exports.test.ts` -> `./facade-exports.test.ts`

- [ ] **Step 4: Run core tests to ensure zero path breakages**

Run: `bun test calculator.test.ts dictionary.test.ts digit-converter.test.ts src/sdk.test.ts`
Expected: PASS (all tests pass)

- [ ] **Step 5: Commit**

```bash
git add src cipher tables.ts dictionary.ts calculator.ts calculator.test.ts dictionary.test.ts digit-converter.ts digit-converter.test.ts cli.ts dict-cli.ts server.ts server.test.ts cipher-matrix.ts cipher-matrix.test.ts facade-exports.test.ts
git commit -m "chore(arch): promote physical src, cipher, and root utilities out of nested folder"
```

---

### Task 4: Consolidate Unified Root Entrypoint (`index.ts`)

**Files:**
- Modify: `index.ts`
- Test: `bun test facade-exports.test.ts test/seams/public-seams.test.ts`

**Interfaces:**
- Consumes: `./tables.ts`, `./calculator.ts`, `./dictionary.ts`, `./digit-converter.ts`, `./cipher-matrix.ts`, `./src/index.ts`
- Produces: Single unified master package entrypoint exporting all legacy backward-compatible helpers AND the unified `CipherSDK` / `cyphersdk` singleton, satisfying both default and named imports.

- [ ] **Step 1: Check existing `index.ts` contents**

Existing `index.ts` currently reads:
```typescript
export * from "./geometry/index.ts";
export { default } from "./geometry/index.ts";
```
Verify before change that `geometry/index.ts` can be merged cleanly into `index.ts`.

- [ ] **Step 2: Rewrite `index.ts` with direct local references**

Replace `index.ts` with the consolidated implementation formerly in `geometry/index.ts`:
```typescript
/**
 * @file Public Entrypoint Barrel for @geometry/matrix-sdk
 * @module @geometry/matrix-sdk
 */

export { greekMathLookup, hebrewMathLookup } from "./tables.ts";

export {
  Calculator,
  calculate,
  toHebrew,
  toGreek,
  fromHebrew,
  fromGreek,
  formatHebrewPunctuation
} from "./calculator.ts";

export type {
  NumeralBreakdown,
  HebrewResult,
  GreekResult,
  CalculationResult,
  HebrewOptions,
  GreekOptions,
  CalculatorOptions
} from "./calculator.ts";

export {
  Lexicon,
  getLexicon,
  lookupWord,
  searchMeaning,
  findByStrong,
  findWordsByValue,
  searchByLetters,
  resolveLetter
} from "./dictionary.ts";

export type {
  LexiconEntry,
  SearchOptions,
  LetterSearchOptions,
  ResolvedLetter
} from "./dictionary.ts";

export {
  splitByZeroWords,
  formatReport,
  saveReport
} from "./digit-converter.ts";

export type {
  DigitToken,
  LetterToken,
  ZeroWordChunk,
  ZeroSplitResult,
  DigitConverterOptions,
  BoundaryDirectionResult,
  BoundaryWordsResult,
  LanguageWordData
} from "./digit-converter.ts";

export * from "./cipher-matrix.ts";
export * from "./src/visualization/index.ts";
export * from "./src/index.ts";

import { greekMathLookup, hebrewMathLookup } from "./tables.ts";
import {
  Calculator,
  calculate,
  toHebrew,
  toGreek,
  fromHebrew,
  fromGreek,
  formatHebrewPunctuation
} from "./calculator.ts";
import {
  Lexicon,
  getLexicon,
  lookupWord,
  searchMeaning,
  findByStrong,
  findWordsByValue,
  searchByLetters,
  resolveLetter
} from "./dictionary.ts";
import {
  splitByZeroWords,
  formatReport,
  saveReport
} from "./digit-converter.ts";
import * as cipherMatrix from "./cipher-matrix.ts";

export default {
  Calculator,
  calculate,
  toHebrew,
  toGreek,
  fromHebrew,
  fromGreek,
  formatHebrewPunctuation,
  Lexicon,
  getLexicon,
  lookupWord,
  searchMeaning,
  findByStrong,
  findWordsByValue,
  searchByLetters,
  resolveLetter,
  splitByZeroWords,
  formatReport,
  saveReport,
  ...cipherMatrix,
  greekMathLookup,
  hebrewMathLookup,
  greek: greekMathLookup,
  hebrew: hebrewMathLookup
};
```

- [ ] **Step 3: Run seam and facade export tests to verify imports**

Run: `bun test facade-exports.test.ts test/seams/public-seams.test.ts`
Expected: PASS (all tests pass)

- [ ] **Step 4: Commit**

```bash
git add index.ts
git commit -m "refactor(arch): consolidate unified root index.ts entrypoint"
```

---

### Task 5: Delete Nested `geometry/` Directory and Clean Up Repository Scaffolding

**Files:**
- Delete: `geometry/` directory and all remaining artifacts inside it
- Modify: `.gitignore` (remove stale references if any)
- Test: Verify directory tree is clean with `ls geometry` returning "No such file or directory"

**Interfaces:**
- Consumes: Emptied `geometry/` directory
- Produces: Clean single-root workspace with zero nested monorepo fragments.

- [ ] **Step 1: Verify all unique files were extracted from `geometry/`**

Run: `ls -la geometry/`
Verify that only redundant duplicates (e.g. `bun.lock`, `package.json`, symlinks to `../`, empty folders) remain.

- [ ] **Step 2: Remove the nested `geometry/` directory**

Run:
```bash
rm -rf geometry
```

- [ ] **Step 3: Verify `geometry/` is gone**

Run: `test ! -d geometry && echo "GEOMETRY_FOLDER_REMOVED"`
Expected: `GEOMETRY_FOLDER_REMOVED`

- [ ] **Step 4: Commit**

```bash
git rm -rf geometry
git commit -m "chore(arch): delete obsolete nested geometry directory"
```

---

### Task 6: Comprehensive Verification Gate (Build, Full Test Suite, Typecheck)

**Files:**
- Test: Full repository test suite (`bun test`)
- Test: Full production bundle build (`bun run build`)
- Test: Full TypeScript strict typecheck (`bun run typecheck`)
- Test: Packaging subpath verification (`bun test test/build/packaging.test.ts`)

**Interfaces:**
- Consumes: The consolidated root codebase
- Produces: Verified production artifacts in `dist/` and 100% green test suite.

- [ ] **Step 1: Execute full test suite across the monorepo**

Run: `bun test`
Expected: Exactly 7,942+ tests pass with 0 failures across all test files.

- [ ] **Step 2: Execute packaging and subpath export tests**

Run: `bun test test/build/packaging.test.ts test/packaging/subpath-exports.spec.ts`
Expected: PASS with 0 failures.

- [ ] **Step 3: Execute strict TypeScript typecheck**

Run: `bun run typecheck`
Expected: Exits 0 with zero diagnostic errors.

- [ ] **Step 4: Execute production bundle build**

Run: `bun run build`
Expected: Generates dual ESM (`.js`) and CJS (`.cjs`) builds in `dist/` with `.d.ts` declaration maps.

- [ ] **Step 5: Verify git status is clean**

Run: `git status`
Expected: Clean working tree or only intended tracked modifications.

- [ ] **Step 6: Commit checkpoint if any adjustments were required**

```bash
git commit --allow-empty -m "chore(arch): certify complete flattening and seam consolidation"
```
