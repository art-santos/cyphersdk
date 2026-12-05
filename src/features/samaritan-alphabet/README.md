# Samaritan Alphabet & Paleo-Hebrew Script Subsystem

> **Package:** `@geometry/matrix-sdk` / `geometry`  
> **Feature:** `src/features/samaritan-alphabet/`  
> **Mathematical Domain:** Quotient Ring $\mathbb{Z}/22\mathbb{Z}$  
> **Script Standard:** Unicode Samaritan Block `U+0800..U+083F`  

---

## 1. Domain Overview & Paleographic Lineage

The **Samaritan alphabet** is a direct variant of the ancient **Paleo-Hebrew script** (itself derived from the Proto-Canaanite/Phoenician abjad). Preserved by the Samaritan community for the Samaritan Pentateuch (*Shamerim*), this script remained continuous and distinct from the Aramaic "square" script adopted during the Babylonian exile.

In the mathematical cipher architecture of `@geometry/matrix-sdk`, the Samaritan alphabet serves as an isomorphic representation of the 22-letter Hebrew ring:
$$\mathbb{Z}/22\mathbb{Z} \cong \{ \text{Alaf}\ (\text{U+0800}), \dots, \text{Taaf}\ (\text{U+0815}) \}$$

---

## 2. Canonical 22-Letter Isomorphism Table

| Ordinal ($n \pmod{22}$) | Hebrew | Samaritan | Unicode Scalar | Name | Transliteration | Gematria Value |
| :---: | :---: | :---: | :---: | :--- | :---: | :---: |
| **0** | א | **ࠀ** | `U+0800` | Alaf | ʾ | 1 |
| **1** | ב | **ࠁ** | `U+0801` | Bit | b | 2 |
| **2** | ג | **ࠂ** | `U+0802` | Gaman | g | 3 |
| **3** | ד | **ࠃ** | `U+0803` | Dalat | d | 4 |
| **4** | ה | **ࠄ** | `U+0804` | Iy | h | 5 |
| **5** | ו | **ࠅ** | `U+0805` | Baa | w | 6 |
| **6** | ז | **ࠆ** | `U+0806` | Zen | z | 7 |
| **7** | ח | **ࠇ** | `U+0807` | It | ḥ | 8 |
| **8** | ט | **ࠈ** | `U+0808` | Tit | ṭ | 9 |
| **9** | י | **ࠉ** | `U+0809` | Yut | y | 10 |
| **10** | כ / ך | **ࠊ** | `U+080A` | Kaaf | k | 20 |
| **11** | ל | **ࠋ** | `U+080B` | Labat | l | 30 |
| **12** | מ / ם | **ࠌ** | `U+080C` | Mim | m | 40 |
| **13** | נ / ן | **ࠍ** | `U+080D` | Nun | n | 50 |
| **14** | ס | **ࠎ** | `U+080E` | Singaat | s | 60 |
| **15** | ע | **ࠏ** | `U+080F` | In | ʿ | 70 |
| **16** | פ / ף | **ࠐ** | `U+0810` | Fi | p | 80 |
| **17** | צ / ץ | **ࠑ** | `U+0811` | Tsaadiy | ṣ | 90 |
| **18** | ק | **ࠒ** | `U+0812` | Qaf | q | 100 |
| **19** | ר | **ࠓ** | `U+0813` | Rish | r | 200 |
| **20** | ש | **ࠔ** | `U+0814` | Shan | š | 300 |
| **21** | ת | **ࠕ** | `U+0815` | Taaf | t | 400 |

*Note: The Samaritan abjad does not use distinct final (Sofit) letterforms. Hebrew terminal forms (`ך, ם, ן, ף, ץ`) map directly to their corresponding base Samaritan characters.*

---

## 3. Core Functions

```typescript
import {
  hebrewToSamaritan,
  samaritanToHebrew,
  convertHebrewToSamaritanDetailed,
  hebrewMatrixToSamaritanMatrix,
} from "./samaritan.service.ts";

// Word conversion
const samaritanPatar = hebrewToSamaritan("פָּתַר"); // "ࠐࠕࠓ"
const samaritanRemez = hebrewToSamaritan("רֶמֶז"); // "ࠓࠌࠆ"

// 2D Matrix conversion
const samaritanGrid = hebrewMatrixToSamaritanMatrix(hebrew4x4Grid);
```
