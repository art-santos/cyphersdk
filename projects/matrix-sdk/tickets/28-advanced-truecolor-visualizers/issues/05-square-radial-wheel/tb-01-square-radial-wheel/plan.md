# Stage Execution Plan: TB-170 Square Radial Wheel Cipher Renderer (22 sectors around 5x8 perimeter)

- **Target Workspace:** `src/features/visualizers/wheel-cylinder`
- **Parent Issue:** `../issue.md`
- **Context:** `./context.md`
- **CI Gate:** `./ci.md`
- **Target Test File:** `src/features/visualizers/wheel-cylinder/square-radial-wheel.spec.ts`

---

## Phase 1 RED: Outside-In BDD Behavioral Specification
- [x] Author test suite `src/features/visualizers/wheel-cylinder/square-radial-wheel.spec.ts` covering Given-When-Then behavioral specifications.
- [x] Test negative modulo bounds, zero cases, and invariant conservation.
- [x] Verify test runner asserts predictable RED failure (`bun test src/features/visualizers/wheel-cylinder/square-radial-wheel.spec.ts` exits with code 1).

## Phase 2 Skeletons: Curry-Howard Type Contracts & Compiling Stubs
- [x] Formalize strict TypeScript types in target `.models.ts` and Effect schemas in `.schema.ts` files with zero `: any` and zero suppressions.
- [x] Provide compiling class/function stubs with typed throws in target `.service.ts` files.
- [x] Mandatory compile-time proof gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with 0 (**FROZEN SIGNATURES**).

## Phase 3 GREEN: Pure Functional Logic & Mandatory TSDoc Documentation
- [x] Author/update root `README.md` in the target folder defining local domain vocabulary, Ring $\mathbb{Z}/22\mathbb{Z}$ invariants, state machines, and operational rules.
- [x] Implement pure, side-effect-free algorithms satisfying all Phase 1 tests.
- [x] Add comprehensive JSDoc/TSDoc annotations on every function, class, and exported type (explain mathematical logic, Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, time/space complexity $O(N)$, and include runnable `@example` code blocks).
- [x] Drive all unit tests to 100% GREEN without altering frozen signatures.

## Phase 4 CI: Deterministic Verification & Quality Gate
- [x] Execute `ci.md` gates: TypeScript compilation, test runner, and zero-defect static audit.
