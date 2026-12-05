# Revelation 22:21 Line 2 Keystone & Word Isolation Workspace

This workspace provides an environment, CLI runner, and API for **Revelation 22:21 Line 2** (*ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.*) operating **100% dynamically via `CipherSDK` methods with zero hardcoded constants**.

---

## 1. Dynamic Architecture (No Hardcoded Variables)

All properties—matrices, sums, diagonal traces, temple partitions, word paths, and coordinate handoffs—are computed dynamically at runtime directly through the SDK pipeline:

1. **Text Normalization:** `sdk.normalizeUncialGreek(inputText)`
2. **Matrix Construction:** `sdk.createSquareMatrix({ sequence, dimension: 4 })`
3. **Numerical Transposition:** `sdk.matrixToNumericalGrid(matrix)`
4. **Greek Atbash & Reflection:** `sdk.applyGreekAtbashMatrix(...)` $\to$ `sdk.mirrorMatrix({ axis: "horizontal" })`
5. **Hebrew Matrix Projection:** `sdk.numericalGridToHebrewMatrix(...)`
6. **Deterministic Traces:**
   - Main Diagonal Trace: `sdk.traceOperator({ matrix })`
   - Anti-Diagonal Trace: `sdk.antitraceOperator({ matrix })`
7. **Temple Sanctuary Partitioning:** `decomposeTempleStructure(numericalGrid)`
8. **Dynamic Word Isolation & Contiguity:** `sdk.isolateWord({ matrix, word, numericalGrid })`

---

## 2. Dynamic Word Isolation via SDK

You can isolate **any word** in the Hebrew matrix dynamically to extract:
- Exact coordinate path: `(row, col) -> (row, col) -> ...`
- Cell values and dynamic gematria sum
- Trajectory step deltas: `Δ(row, col)`
- Geometric classification: Linear, Knight's Leap, Chevron, etc.
- Contiguity handoff verification to another word: `wordA.isContiguousWith(wordB)`

### The Patar-Remez Discovery:
- **`פָּתַר` (*Patar*):** Coordinates `(2,2) -> (0,2) -> (3,1)`, Gematria = `680`, Geometry = `Triangle / Chevron`
- **`רֶמֶז` (*Remez*):** Coordinates `(3,1) -> (1,1) -> (0,1)`, Gematria = `247`, Geometry = `Linear Column (Vertical)`
- **Contiguity:** `patar.isContiguousWith(remez) === true` (Exact pivot handoff at coordinate `(3, 1)`).

---

## 3. CLI Usage

### Run the Full Dynamic Pipeline
```bash
bun run workspace/revelation-22-21/runner.ts
```

### Isolate Arbitrary Words
Isolate any target Hebrew word dynamically in the matrix:
```bash
bun run workspace/revelation-22-21/runner.ts --word=פתר
bun run workspace/revelation-22-21/runner.ts --word=רמז
bun run workspace/revelation-22-21/runner.ts --word=מרנ
bun run workspace/revelation-22-21/runner.ts --word=אמן
bun run workspace/revelation-22-21/runner.ts --word=נאם
```

### Export Dynamic Report
```bash
bun run workspace/revelation-22-21/runner.ts --export
```
Writes `REVELATION_22_21_REPORT.txt`.

### Machine-Readable JSON Output
```bash
bun run workspace/revelation-22-21/runner.ts --json
```

---

## 4. Programmatic API

```typescript
import { cyphersdk } from "../../src/sdk.ts";
import { solveRevelation2221 } from "./index.ts";

// 1. Solve the full dynamic pipeline
const solution = solveRevelation2221("ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.");
console.log("Greek Sum:", solution.greek.totalSum);
console.log("Hebrew Matrix Sum:", solution.hebrew.totalSum);
console.log("Trace:", solution.hebrew.trace.trace);
console.log("AntiTrace:", solution.hebrew.antiTrace.antitrace);

// 2. Isolate any word dynamically via the SDK
const isolation = cyphersdk.isolateWord({
  matrix: solution.hebrew.matrix,
  word: "פתר",
  numericalGrid: solution.hebrew.numericalGrid,
});

console.log("Path:", isolation.primaryPath?.coordinates);
console.log("Gematria:", isolation.gematria);
console.log("Geometry:", isolation.primaryPath?.geometryType);
```
