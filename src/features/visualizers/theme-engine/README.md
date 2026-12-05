# 24-Bit TrueColor Hex Parser & ANSI-Safe Width Padding Formatter (theme-engine)

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk`  
> **Lifecycle Position:** Step 49 (Terminal Optics & ANSI Graphics)  
> **Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, 100% offline purity, zero barrel files.

---

## 1. Domain Overview & Vocabulary

The `theme-engine` feature provides high-performance, offline-pure terminal graphic primitives for the Geometric Matrix SDK visualizers. It eliminates visual clutter and ASCII connector arrows by utilizing 24-bit TrueColor fills, luminance contrast masking, and ANSI-safe alignment padding.

### Key Terminology
- **24-Bit TrueColor (Direct Color):** Terminal color encoding utilizing full 24-bit RGB space via ANSI SGR sequences (`\x1b[38;2;R;G;Bm` for foreground, `\x1b[48;2;R;G;Bm` for background).
- **Visible Column Width:** The actual printable width of a string in terminal cells, computed by stripping all ANSI escape sequences prior to length measurement.
- **ANSI-Safe Padding:** Padding formatting (left, right, center) that accounts for invisible ANSI escape sequences to prevent misalignment of tables and terminal grids.
- **Optical Relative Luminance:** Perceived brightness computed according to ITU-R BT.709:
  $$Y = 0.2126 \left(\frac{R}{255}\right) + 0.7152 \left(\frac{G}{255}\right) + 0.0722 \left(\frac{B}{255}\right) \in [0.0, 1.0]$$
- **WCAG Contrast Ratio:** Relative visual contrast between two colors:
  $$\text{CR} = \frac{L_{\text{lighter}} + 0.05}{L_{\text{darker}} + 0.05} \in [1.0, 21.0]$$
- **Ring $\mathbb{Z}/22\mathbb{Z}$ Palette Wheel:** Deterministic mapping between the 22 consonant glyphs of the ancient Semitic alphabet and a 22-color harmonic palette using Euclidean modular reduction.

---

## 2. Mathematical Invariants & Ring $\mathbb{Z}/22\mathbb{Z}$ Laws

1. **Euclidean Modulo Reduction:** All letter ordinal and color wheel indices are reduced via:
   $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
   Negative dividends (e.g. $-1 \equiv 21$) wrap around cleanly without negative indices or out-of-bounds exceptions.
2. **Grand Total Sum Invariant:** $\Sigma = 3916 \equiv 0 \pmod{22}$.
3. **Immutability & Offline Purity:** All parsed color tuples and returned theme inspections are deeply frozen (`Object.freeze`).

---

## 3. Transformation Pipeline & State Flow

```
[ Hex String / RGB Record / Tuple ]
               │
               ▼
      parseHexColor()
               │
               ▼
       [r, g, b] (Frozen RgbColorTuple)
      ┌────────┴────────┐
      ▼                 ▼
formatTrueColorFg()  formatTrueColorBg()
      │                 │
      └────────┬────────┘
               ▼
     styleAnsi() (with SGR flags)
               │
               ▼
       padAnsi() / padRightAnsi()
 (Using visibleWidth() via stripAnsi())
               │
               ▼
[ Terminal Output with Guaranteed Column Alignment ]
```

---

## 4. The Curry-Howard File Roles

- `theme.models.ts`: Pure TypeScript domain interfaces for 24-bit TrueColor parsing (The Axioms). Zero runtime code.
- `theme.schema.ts`: Strict Effect validation schemas for TrueColor inputs and ANSI styling (The I/O Propositions).
- `theme.service.ts`: Pure deterministic 24-bit color parsing, ANSI escaping, and visible width calculation (The Constructive Proof).
- `theme.spec.ts`: Colocated unit and BDD test suite for TB-166 (The Empirical Proofs).
- `theme-config.models.ts`: Pure TypeScript domain interfaces for theme definitions, customizable tokens, and `theme.config.json` (The Axioms).
- `theme-config.schema.ts`: Strict Effect validation schemas for theme configs, palettes, and user overrides (The I/O Propositions).
- `theme-config.service.ts`: Pure deterministic ThemePaletteManager, JSON config loaders, and Ring $\mathbb{Z}/22\mathbb{Z}$ color resolution (The Constructive Proof).
- `theme-config.spec.ts`: Colocated unit and BDD test suite for TB-167 (The Empirical Proofs).

---

## 5. Non-Negotiable Operational Laws

1. **BANNED: Barrel Export Files (`index.ts`):** Never create `index.ts` inside feature directories.
2. **BANNED: Type-Checking Suppressions:** Zero occurrences of `@ts-ignore`, `@ts-expect-error`, `@ts-nocheck`.
3. **BANNED: `any` Types:** Zero usage of `any`.
4. **BANNED: Raw String Padding on ANSI Text:** Never call standard `.padEnd()` or `.padStart()` directly on strings containing ANSI sequences; always use `padRightAnsi()`, `padLeftAnsi()`, or `padCenterAnsi()`.
