# Ancient Numerals Feature (`src/features/ancient-numerals/`)

## 1. Domain Context & Mathematical Foundations
The `ancient-numerals` feature implements the canonical bidirectional conversion, place-value decomposition, and arithmetic summation engines for ancient Hebrew Gematria and Greek Milesian Isopsephy within `@geometry/matrix-sdk`.

### Mathematical Models & Invariants
1. **Hebrew Gematria:**
   - Standard units: $1 \dots 9$ ($\aleph \dots \text{ט}$).
   - Tens: $10 \dots 90$ ($\text{י} \dots \text{צ}$).
   - Hundreds: $100 \dots 400$ ($\text{ק} \dots \text{ת}$).
   - Final Letters (Gematria Gadol / Mathematical standard):
     $\text{ך} = 500, \text{ם} = 600, \text{ן} = 700, \text{ף} = 800, \text{ץ} = 900$.
   - Special sacred cases: $15$ is encoded as $\text{ט״ו}$ ($9+6$) and $16$ as $\text{ט״ז}$ ($9+7$).
   - Punctuation: Single letters take Geresh ($\text{׳}$); polyadic numerals take Gershayim ($\text{״}$) before the final character.
2. **Greek Milesian Isopsephy:**
   - Units: $\alpha \dots \theta$ ($1 \dots 9$, stigma $\text{ϛ} = 6$).
   - Tens: $\iota \dots \text{ϟ}$ ($10 \dots 90$, archaic koppa $\text{ϟ} = 90$).
   - Hundreds: $\rho \dots \text{ϡ}$ ($100 \dots 900$, archaic sampi $\text{ϡ} = 900$).
   - Final sigma $\varsigma = 200$.
   - Thousands are prefixed by lower keraia ($\text{͵}$); numerals terminated by upper keraia ($\text{ʹ}$).

## 2. File Organization (Curry-Howard Isomorphism)
- `numerals.models.ts`: Pure TypeScript domain types and interfaces (`ToHebrewResult`, `ToGreekResult`, `GematriaResult`, `IsopsephyResult`, `NumeralBreakdown`). Zero runtime code.
- `numerals.schema.ts`: Strict Zod validation schemas for input polymorphism. Zero business logic.
- `numerals.service.ts`: Pure, deterministic conversion and place-value decomposition functions (`toHebrew`, `fromHebrew`, `toGreek`, `fromGreek`, `decomposeHebrewUnder1000`, `renderPlaceValueCards`).
- `numerals.spec.ts`: Empirical tests verifying arithmetic invariants, boundary cases, and visualizers.

## 3. Terminal Visualizer: Place-Value Breakdown Cards
Renders place-value breakdown cards dividing numeric values into thousands, hundreds, tens, and units cards for CLI inspection.
