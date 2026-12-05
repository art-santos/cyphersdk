# CI Step Gates: TB-01 Remove Game Client & HTML Artifacts

- **Target Workspace:** `geometry/src/game-client/` & Repo Root
- **Execution Mode:** In-Tree Monorepo Root
- **Governing Package:** `@geometry/matrix-sdk`

---

## 1. Mandatory Automated Step Gates

### Gate 1: Strict TypeScript Compilation
```bash
bun x tsc -p ./geometry/tsconfig.json --noEmit
```
- **Exit Code:** `0`
- **Requirement:** Clean compilation with zero unresolved symbols or missing imports.

### Gate 2: Headless Baseline Test Execution
```bash
bun test geometry/calculator.test.ts
```
- **Exit Code:** `0`
- **Requirement:** Core unit test suite runs completely green without WebGL or DOM warnings.

### Gate 3: File Purge & Residual Static Audit
```bash
test ! -d geometry/src/game-client && test ! -f geometry/demo-game-client.ts && test ! -f geometry/cipher_game.html && ! grep -q "demo-game-client" package.json
```
- **Exit Code:** `0`
- **Requirement:** Frontend artifacts are completely purged from disk and configuration.

---

## 2. CI Completion Definition of Done
```bash
bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/calculator.test.ts
```
