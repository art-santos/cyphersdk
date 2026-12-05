/**
 * Formats the canonical 27-word cryptographic synthesis across Greek, Hebrew Directional,
 * Hebrew Serpent Ribbon, and Hebrew Triangle words. Preserved for 100% backwards compatibility.
 */
export function formatCanonical27Synthesis(): string {
  const lines: string[] = [];

  lines.push("======================================================================");
  lines.push("CANONICAL 27-WORD CRYPTOGRAPHIC SYNTHESIS");
  lines.push("======================================================================\n");

  lines.push("PART 1: THE 11 GREEK WORDS (Found in Plaintext Matrix)");
  lines.push("----------------------------------------------------------------------");
  lines.push("  1. ΜΕΤΑ (Meta)   [Sequence: Μ:40 + Ε:5 + Τ:300 + Α:1 = 346]   | Row 0 (LTR →)           | 'With' / 'Beyond'");
  lines.push("  2. ΤΩΝ (Ton)     [Sequence: Τ:300 + Ω:800 + Ν:50 = 1150]      | Row 1 (LTR →)           | 'Of the' (Genitive Article)");
  lines.push("  3. ΑΜΗΝ (Amen)   [Sequence: Α:1 + Μ:40 + Η:8 + Ν:50 = 99]      | Row 3 (LTR →)           | 'Truly' / 'So be it'");
  lines.push("  4. ΝΗΜΑ (Nema)   [Sequence: Ν:50 + Η:8 + Μ:40 + Α:1 = 99]      | Row 3 (RTL ←)           | 'Thread' / 'Spun Yarn'");
  lines.push("  5. ΓΙΩΝ (Gion)   [Sequence: Γ:3 + Ι:10 + Ω:800 + Ν:50 = 863]   | Row 2 (LTR →)           | 'Gihon' (River of Eden, Gen 2:13)");
  lines.push("  6. ΑΝΩ (Ano)     [Sequence: Α:1 + Ν:50 + Ω:800 = 851]          | Row 1 (RTL ←)           | 'Upward' / 'Above' (Col 3:2)");
  lines.push("  7. ΑΝΙΑ (Ania)   [Sequence: Α:1 + Ν:50 + Ι:10 + Α:1 = 62]      | Anti-Diagonal (↙)       | 'Sorrow' / 'Distress' / 'Grief'");
  lines.push("  8. ΑΙΝΑ (Aina)   [Sequence: Α:1 + Ι:10 + Ν:50 + Α:1 = 62]      | Anti-Diagonal (↗)       | 'Dreadful / Terrible Things'");
  lines.push("  9. ΜΩΩΝ (Mon)    [Sequence: Μ:40 + Ω:800 + Ω:800 + Ν:50 = 1690]| Main Diagonal (↘)       | 'Can it be?' / 'Surely not?'");
  lines.push(" 10. ΑΓΙΩΝ (Agion) [Sequence: Α:1 + Γ:3 + Ι:10 + Ω:800 + Ν:50 = 864]| Row-Wrap (Row 1 to 2) | 'Of the Saints / Holy Ones'");
  lines.push(" 11. ΙΩΝΑ (Iona)   [Sequence: Ι:10 + Ω:800 + Ν:50 + Α:1 = 861]   | Corner Loop (Row 2 to 1)| 'Jonah' (The Prophetic Sign)\n");

  lines.push("PART 2: THE 12 HEBREW DIRECTIONAL WORDS (Found via Alpha-Omega Atbash & Straight Lines)");
  lines.push("----------------------------------------------------------------------");
  lines.push("  1. מרנ (Maran)   [Sequence: מ:40 + ר:200 + נ:50 = 290]        | Row 3 (RTL ←)           | 'Our Lord' (Aramaic Maran, 1 Cor 16:22)");
  lines.push("  2. פתר (Patar)   [Sequence: פ:80 + ת:400 + ר:200 = 680]       | Triangular Ray (2,1->0,1->3,2)| 'To solve' / 'To interpret'");
  lines.push("  3. רמז / ראמז (Remez)   [Sequence: ר:200 + א:1 + מ:40 + ז:7 = 248]   | Col 2 Bottom-to-Top (↑) | 'Hint' / 'Hidden cipher' / 'Clue'");
  lines.push("  4. מפת (Mofet)   [Sequence: מ:40 + פ:80 + ת:400 = 520]        | Angle Ray (1,2->2,1->0,1) | 'Sign' / 'Wonder' / 'Miracle'");
  lines.push("  5. נאם (Ne'um)   [Sequence: נ:50 + א:1 + א:1 + מ:40 = 92]     | Main Diagonal (↘)       | 'Oracle' / 'Prophetic utterance'");
  lines.push("  6. פמ (Pum)      [Sequence: פ:80 + ם:600 = 680]               | Row 2 (RTL ←)           | 'Mouth' (Aramaic Pum, Dan 7:5)");
  lines.push("  7. מאז (Me'az)   [Sequence: מ:40 + א:1 + ז:7 = 48]            | Row 1 (RTL ←)           | 'From of old' / 'Since then'");
  lines.push("  8. מאן (Me'en)   [Sequence: מ:40 + א:1 + א:1 + נ:50 = 92]     | Main Diagonal (↖)       | 'To refuse' / 'To reject'");
  lines.push("  9. פאת (Pe'at)   [Sequence: פ:80 + א:1 + ת:400 = 481]         | Col 1 Bottom-to-Top (↑) | 'Edge' / 'Corner' / 'Side' (Lev 19:9)");
  lines.push(" 10. נזם (Nezem)   [Sequence: נ:50 + ז:7 + ם:600 = 657]         | Col 0 Top-to-Bottom (↓) | 'Golden seal ring' / 'Ornament'");
  lines.push(" 11. זמר (Zemer)   [Sequence: ז:7 + מ:40 + א:1 + ר:200 = 248]   | Col 2 Top-to-Bottom (↓) | 'Song' / 'To prune' (Inverse of Remez)");
  lines.push(" 12. נתז (Nitaz)   [Sequence: נ:50 + ת:400 + ז:7 = 457]         | Row 0 (LTR →)           | 'Sprinkled' / 'Splattered' (Lev 6:20)\n");

  lines.push("PART 3: THE 4 HEBREW SNAKE PATH WORDS (Found via Continuous Boustrophedon Serpent Ribbon)");
  lines.push("----------------------------------------------------------------------");
  lines.push("  1. תת (Tet)      [Sequence: ת:400 + ת:400 = 800]              | Apex Terminal Loop (0,1)| 'To give' / 'Gives' (Infinitive of Natan)");
  lines.push("  2. תרפא (Tirpa)  [Sequence: ת:400 + ר:200 + פ:80 + א:1 = 681] | Serpent Base U-Turn     | 'Healing' / 'Will heal' (Rev 22:2)");
  lines.push("  3. מתת (Mattat)  [Sequence: מ:40 + ת:400 + ת:400 = 840]       | Serpent Upper Loop      | 'Gift' / 'Reward of God' (Eccl 3:13)");
  lines.push("  4. תת (Tav-Tav)  [Sequence: ת:400 + ת:400 = 800]              | Double Cell Reflector   | 'Double Seal' / 'Mark' (Ezek 9:4)\n");

  lines.push("PART 4: THE HEBREW TRIANGLE WORDS (Right-Angled Chevrons, Knight's Leaps & Discrete Triangles)");
  lines.push("----------------------------------------------------------------------");
  lines.push("  1. מפת (Mofet)   [Sequence: מ:40 + פ:80 + ת:400 = 520]        | Right-Angled Chevron 90° (0,1)ת -> (1,2)מ [Apex] -> (2,1)פ | 'Sign' / 'Wonder' / 'Miracle' [H4159]");
  lines.push("  2. פתר (Patar)   [Sequence: פ:80 + ת:400 + ר:200 = 680]       | Knight's Leap Triangle (3,2)ר -> (0,1)ת [Apex] -> (2,1)פ | 'To solve' / 'To interpret' [H6622]");
  lines.push("  3. רפא (Rafa)    [Sequence: ר:200 + א:1 + פ:80 = 281]         | Knight's Leap Triangle (3,2)ר -> (1,1)א [Apex] -> (2,1)פ | 'To heal' / 'Healer' [H7495]");
  lines.push("  4. נתן (Natan)   [Sequence: נ:50 + ת:400 + נ:50 = 500]        | Triangle (0,0)נ -> (0,1)ת [Apex] -> (3,1)נ | 'To give' / 'To grant' [H5414]");
  lines.push("  5. נזר (Nazar)   [Sequence: נ:50 + ז:7 + ר:200 = 257]         | Triangle (0,0)נ -> (0,2)ז [Apex] -> (3,2)ר | 'Crown' / 'Consecration' (Nazarite) [H5144]");
  lines.push("  6. רזן (Razan)   [Sequence: ר:200 + ז:7 + נ:50 = 257]         | Triangle (3,2)ר -> (0,2)ז [Apex] -> (0,0)נ | 'Prince' / 'Ruler' [H7336]");
  lines.push("  7. אמן (Aman)    [Sequence: א:1 + מ:40 + נ:50 = 91]           | Triangle (1,1)א -> (1,2)מ [Apex] -> (0,0)נ | 'Faithful' / 'Amen' [H539]");
  lines.push("  8. תפר (Tafar)   [Sequence: ת:400 + פ:80 + ר:200 = 680]       | Triangle (0,1)ת -> (1,0)ז [Apex] -> (2,1)פ | 'To sew' / 'To stitch' [H8609]");
  lines.push("  9. זאת (Zot)     [Sequence: ז:7 + א:1 + ת:400 = 408]          | Triangle (0,2)ז -> (1,1)א [Apex] -> (0,1)ת | 'This' / 'This very sign' [H2063]");
  lines.push(" 10. אתן (Etan)    [Sequence: א:1 + ת:400 + נ:50 = 451]         | Triangle (1,1)א -> (0,1)ת [Apex] -> (0,0)נ | 'Mighty' / 'Enduring stream' [H386]");
  lines.push(" 11. מתן (Mattan)  [Sequence: מ:40 + ת:400 + נ:50 = 490]        | Triangle (1,2)מ -> (0,1)ת [Apex] -> (0,0)נ | 'Gift' / 'Offering' [H4976]");
  lines.push(" 12. מנת (Menat)   [Sequence: מ:40 + נ:50 + ת:400 = 490]        | Triangle (1,2)מ -> (0,0)נ [Apex] -> (0,1)ת | 'Sacred portion' / 'Allotment' [H4521]");
  lines.push(" 13. תמר (Tamar)   [Sequence: ת:400 + מ:40 + ר:200 = 640]       | Triangle (0,1)ת -> (2,3)מ [Apex] -> (3,2)ר | 'Palm tree' / 'Upright column' [H8558]");
  lines.push(" 14. רפת (Refet)   [Sequence: ר:200 + פ:80 + ת:400 = 680]       | Triangle (3,2)ר -> (2,1)פ [Apex] -> (0,1)ת | 'Cattle stall' / 'Fold' [H7517]");
  lines.push(" 15. פתם (Pithom)  [Sequence: פ:80 + ת:400 + מ:40 = 520]        | Triangle (2,1)פ -> (0,1)ת [Apex] -> (1,2)מ | 'Treasure city' / 'Storehouse' [H6619]");
  lines.push(" 16. נתר (Natar)   [Sequence: נ:50 + ת:400 + ר:200 = 650]       | Triangle (0,0)נ -> (0,1)ת [Apex] -> (3,2)ר | 'To untie' / 'To set free' [H5425]\n");

  return lines.join("\n");
}
