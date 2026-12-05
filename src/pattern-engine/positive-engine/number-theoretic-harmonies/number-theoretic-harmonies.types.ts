/**
 * @file Number Theoretic Harmonies Types and Report Contracts
 * @module @geometry/matrix-sdk/pattern-engine/positive-engine/number-theoretic-harmonies
 *
 * ## The 50-Step Deciphering Lifecycle: Step 44
 * Positive Pattern Discovery & Number Theoretic Resonance Analysis
 *
 * Formalizes number-theoretic harmony types evaluating deep arithmetic conservation
 * laws and symmetries on candidate deciphered matrix sums and constants:
 * - Triangular Number Invariant: $T_n = \frac{n(n+1)}{2}$, specifically $T_{88} = 3916$
 * - Fibonacci Factorization: $3916 = 44 \times F_{11}$ where $F_{11} = 89$
 * - Digital Root Modulo 9: $\text{dr}(n) = 1 + ((n - 1) \pmod 9)$
 * - Sophie Germain / Safe Prime Pairings: $p \to 2p + 1$, e.g. $2459 \to 4919$
 * - Complete Prime Factor Decomposition: $3916 = 2^2 \times 11 \times 89$
 */

/**
 * Structure representing a detected non-trivial Fibonacci factor harmonic.
 */
export interface FibonacciFactorHarmonic {
  /**
   * 1-indexed Fibonacci sequence rank $n$ such that $F_n = \text{fibonacciNumber}$.
   * (e.g., $F_{11} = 89$).
   */
  readonly index: number;

  /**
   * The Fibonacci number $F_n$ that divides the input value.
   */
  readonly fibonacciNumber: number;

  /**
   * Integer multiplier $k$ such that $\text{value} = k \times F_n$.
   */
  readonly multiplier: number;

  /**
   * Ergonomic DevEx shorthand alias for index ($n$).
   */
  readonly n?: number;

  /**
   * Ergonomic DevEx shorthand alias for fibonacciNumber ($F_n$).
   */
  readonly value?: number;
}

/**
 * Detailed, deep-frozen verification report capturing comprehensive
 * number-theoretic properties and harmonic resonances for a candidate scalar.
 */
export interface NumberTheoreticHarmoniesReport {
  /**
   * The input integer scalar value subjected to number-theoretic analysis.
   */
  readonly value: number;

  /**
   * Boolean flag indicating whether the value is an exact triangular number $T_n$:
   * $$T_n = \frac{n(n+1)}{2}$$
   */
  readonly isTriangular: boolean;

  /**
   * The 1-indexed triangular index $n$ if `isTriangular` is true, otherwise undefined.
   * Calculated via $n = \frac{\sqrt{8S + 1} - 1}{2}$.
   */
  readonly triangularIndex?: number;

  /**
   * Highest non-trivial Fibonacci factor harmonic ($F_n \ge 2$), if present.
   */
  readonly fibonacciFactor?: FibonacciFactorHarmonic;

  /**
   * Digital root of the integer modulo 9:
   * $$\text{dr}(n) = 1 + ((n - 1) \pmod 9)$$
   * For $n \le 0$, evaluates to 0.
   */
  readonly digitalRoot: number;

  /**
   * Sorted list of prime factors with multiplicity (e.g., $3916 \to [2, 2, 11, 89]$).
   */
  readonly primeFactors: readonly number[];

  /**
   * Boolean flag asserting whether the value is a Sophie Germain prime:
   * $p$ is prime and $2p + 1$ is also prime.
   */
  readonly isSophieGermainPrime: boolean;

  /**
   * The associated safe prime $2p + 1$ if `isSophieGermainPrime` is true, otherwise undefined.
   */
  readonly sophieGermainSafePrime?: number;
}

/**
 * Public functional contract for number-theoretic harmony analysis.
 *
 * @param value - Integer scalar to evaluate
 * @returns Deep-frozen {@link NumberTheoreticHarmoniesReport}
 */
export type AnalyzeNumberTheoreticHarmoniesFn = (
  value: number
) => NumberTheoreticHarmoniesReport;
