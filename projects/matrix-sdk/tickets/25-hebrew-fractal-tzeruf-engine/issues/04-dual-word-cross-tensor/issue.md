# Issue 04: [Ticket 25] Red-Green Cycle: Dual-Word Cross-Tensor Generator Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-141)

## 1. Problem & Context (Why This Matters)
Cryptanalysts exploring matrix ciphers frequently investigate the interaction of two thematic keywords (e.g. `אמת` and `חסד`, or `יהוה` and `אדני`).
Without an isolated dual-word cross-tensor generator:
- Generating 2D matrices from two independent word streams is done through manual, ad-hoc nested loops.
- Negative residues from subtraction break Ring $\mathbb{Z}/22\mathbb{Z}$ invariants.
- Upstream callers cannot toggle between modular addition, subtraction, or Kronecker tensor scaling.

This issue delivers `dualWordCrossTensor` under `geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/`.

## 2. Outcome & User Value (Survives-Without-You)
Delivers `generateDualWordMatrix` in `geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/`:
1. Constructs a 2D matrix $M \in (\mathbb{Z}/22\mathbb{Z})^{R \times C}$ from two input words $W_1$ (rows) and $W_2$ (columns).
2. Supports modular operators: `"add"` ($(a_i + b_j) \pmod{22}$), `"subtract"` ($(a_i - b_j) \pmod{22}$), and `"multiply"` ($(a_i \cdot b_j) \pmod{22}$).
3. When both words have length 3 (e.g. from Miluy triads), forms a $3 \times 3$ macro-cell; when both have length 9, forms a $9 \times 9$ fractal grid.
4. Guaranteed non-negative residue modulo 22 and deep immutability.

## 3. The 3-Subagent Phased Handoff Architecture
1. **🔴 Phase 1: BDD Tests First (`sdk-bdd-test-architect` ──► Skill: `/bdd-specification`)**
   - Authors `dual-word-cross-tensor.test.ts` covering dimensions $R \times C$, additive sum, subtractive difference, multiplication, self-symmetry ($W_1 = W_2 \implies M = M^T$), negative modulo, and immutability across 8 scenarios.
2. **📐 Phase 2: Curry-Howard Types & Skeletons (`sdk-curry-howard-architect` ──► Skill: `/curry-howard`)**
   - Authors `dual-word-cross-tensor.types.ts` defining `DualWordMatrixOptions`, `DualWordMatrixResult`.
   - Authors function skeleton with typed throwing stubs.
3. **🟢 Phase 3: Pure Logic Implementation (`sdk-pure-logic-implementer` ──► Skill: `/implement`)**
   - Implements tensor product logic and drives tests to 100% GREEN.
4. **🛡️ CI Gatekeeper (`diagnosing-bugs`)**
   - Runs `ci.md` automated step gates.

## 4. Acceptance Criteria
- [ ] Matrix dimensions strictly equal $W_1\text{.length} \times W_2\text{.length}$.
- [ ] Modulo 22 reduction strictly non-negative: `((n % 22) + 22) % 22`.
- [ ] Identical word inputs under addition produce symmetric matrix ($M = M^T$).
- [ ] 100% test pass via `bun test` and zero TypeScript errors.
