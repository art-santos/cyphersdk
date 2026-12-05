/**
 * @file Number Theoretic Harmonies Analyzer Implementation
 * @module @geometry/matrix-sdk/pattern-engine/positive-engine/number-theoretic-harmonies
 *
 * ## The 50-Step Deciphering Lifecycle: Step 44
 * Positive Pattern Discovery & Number Theoretic Resonance Analysis
 */

import type {
  FibonacciFactorHarmonic,
  NumberTheoreticHarmoniesReport,
} from "./number-theoretic-harmonies.types.ts";

function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n === 2 || n === 3) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

function getPrimeFactors(n: number): readonly number[] {
  if (n <= 1) return Object.freeze([]);
  const factors: number[] = [];
  let current = n;

  while (current % 2 === 0) {
    factors.push(2);
    current = Math.floor(current / 2);
  }

  let divisor = 3;
  while (divisor * divisor <= current) {
    while (current % divisor === 0) {
      factors.push(divisor);
      current = Math.floor(current / divisor);
    }
    divisor += 2;
  }

  if (current > 1) {
    factors.push(current);
  }

  return Object.freeze(factors);
}

function getFibonacciFactor(value: number): FibonacciFactorHarmonic | undefined {
  if (value <= 1) return undefined;

  // Generate Fibonacci numbers up to value
  const fibs: { index: number; val: number }[] = [];
  let a = 1;
  let b = 1;
  let idx = 2;

  while (true) {
    const next = a + b;
    idx++;
    if (next > value) break;
    fibs.push({ index: idx, val: next });
    a = b;
    b = next;
  }

  // Search from highest Fibonacci number down to find highest divisor >= 2
  for (let i = fibs.length - 1; i >= 0; i--) {
    const candidate = fibs[i];
    if (candidate && candidate.val >= 2 && value % candidate.val === 0) {
      const multiplier = Math.floor(value / candidate.val);
      const harmonic: FibonacciFactorHarmonic = Object.freeze({
        index: candidate.index,
        fibonacciNumber: candidate.val,
        multiplier,
        n: candidate.index,
        value: candidate.val,
      });
      return harmonic;
    }
  }

  return undefined;
}

/**
 * Analyzes number-theoretic harmonies and invariants of a candidate integer scalar.
 *
 * @param value Integer scalar to analyze
 * @returns Deeply frozen {@link NumberTheoreticHarmoniesReport}
 */
export function analyzeNumberTheoreticHarmonies(
  value: number
): NumberTheoreticHarmoniesReport {
  // 1. Triangular number test: n = (sqrt(8S + 1) - 1) / 2
  let isTriangular = false;
  let triangularIndex: number | undefined = undefined;

  if (value > 0) {
    const disc = 8 * value + 1;
    const sqrtDisc = Math.round(Math.sqrt(disc));
    if (sqrtDisc * sqrtDisc === disc) {
      const n = (sqrtDisc - 1) / 2;
      if (Number.isInteger(n) && n > 0) {
        isTriangular = true;
        triangularIndex = n;
      }
    }
  }

  // 2. Fibonacci Factorization
  const fibonacciFactor = getFibonacciFactor(value);

  // 3. Digital Root Modulo 9
  let digitalRoot = 0;
  if (value > 0) {
    digitalRoot = 1 + ((value - 1) % 9);
  }

  // 4. Prime Factors
  const primeFactors = getPrimeFactors(value);

  // 5. Sophie Germain Prime: p is prime and 2p + 1 is prime
  let isSophieGermainPrime = false;
  let sophieGermainSafePrime: number | undefined = undefined;

  if (value > 1 && isPrime(value)) {
    const safeCandidate = 2 * value + 1;
    if (isPrime(safeCandidate)) {
      isSophieGermainPrime = true;
      sophieGermainSafePrime = safeCandidate;
    }
  }

  const report: NumberTheoreticHarmoniesReport = {
    value,
    isTriangular,
    ...(triangularIndex !== undefined ? { triangularIndex } : {}),
    ...(fibonacciFactor !== undefined ? { fibonacciFactor } : {}),
    digitalRoot,
    primeFactors,
    isSophieGermainPrime,
    ...(sophieGermainSafePrime !== undefined ? { sophieGermainSafePrime } : {}),
  };

  return Object.freeze(report);
}
