/**
 * @file Core Entities & Optics SDK Method Record
 * @module @geometry/matrix-sdk/unified-sdk/methods
 *
 * Exposes the immutable core domain entities (CipherWord, WordGroup, Phrase,
 * Grid), the core-vectors feature factories, letter isolation optics, and
 * toroidal D4 dihedral matrix geometry transforms as unified `CipherSDK`
 * instance properties.
 */

import { CipherWord } from "../../core/cipher-word/cipher-word.ts";
import { WordGroup } from "../../core/word-group/word-group.ts";
import { Phrase } from "../../core/phrase/phrase.ts";
import { Grid } from "../../core/grid/grid.ts";
import {
  normalizeRingOrdinal,
  createCipherWord,
  createWordGroup,
  createPhrase,
  createGrid,
  renderDualGraphemeMatrix,
} from "../../features/core-vectors/core-vectors.service.ts";
import { isolateCenterLetter } from "../../core/optics/isolate-center-letter/isolate-center-letter.ts";
import { isolateFirstLetter } from "../../core/optics/isolate-first-letter/isolate-first-letter.ts";
import { isolateLastLetter } from "../../core/optics/isolate-last-letter/isolate-last-letter.ts";
import {
  wrapToroidalCoordinate,
  rotate90,
  rotate180,
  rotate270,
  reflectHorizontal,
  reflectVertical,
  reflectDiagonal,
  reflectAntiDiagonal,
} from "../../core/optics/toroidal-matrix-geometry/toroidal-matrix-geometry.ts";
import { transformIsolatedWord } from "../../core/optics/transform-isolated-word/transform-isolated-word.ts";
import {
  letterCodeToHebrew,
  cipherWordToHebrew,
  filterValidWordGroup,
} from "../../core/word-group/filter-valid/filter-valid.ts";

export const coreSdkMethods = {
  CipherWord,
  WordGroup,
  Phrase,
  Grid,
  normalizeRingOrdinal,
  createCipherWord,
  createWordGroup,
  createPhrase,
  createGrid,
  renderDualGraphemeMatrix,
  isolateCenterLetter,
  isolateFirstLetter,
  isolateLastLetter,
  wrapToroidalCoordinate,
  rotate90,
  rotate180,
  rotate270,
  reflectHorizontal,
  reflectVertical,
  reflectDiagonal,
  reflectAntiDiagonal,
  transformIsolatedWord,
  letterCodeToHebrew,
  cipherWordToHebrew,
  filterValidWordGroup,
} as const;

export type CoreSdkMethods = typeof coreSdkMethods;
