import { describe, it, expect } from "bun:test";
import { CipherSDK, cyphersdk } from "./sdk.ts";
import { Phrase } from "./core/phrase/phrase.ts";
import { WordGroup } from "./core/word-group/word-group.ts";
import { CipherWord } from "./core/cipher-word/cipher-word.ts";
import { BranchingHistoryEngine } from "./temporal/branching-history/branching-history.ts";
import type { DecipheringRecipe } from "./recipes/index.ts";

describe("TB-133: Master CipherSDK Class & cyphersdk Singleton BDD Suite", () => {
  it("Scenario 1: Singleton Pre-Instantiation Scenario", () => {
    expect(cyphersdk).toBeDefined();
    expect(cyphersdk instanceof CipherSDK).toBe(true);
    expect(cyphersdk.version).toBe("1.0.0");
    expect(cyphersdk.config).toEqual({
      defaultModulus: 22,
      defaultStorageDir: "./data/ciphers",
    });
    expect(Object.isFrozen(cyphersdk.config)).toBe(true);
  });

  it("Scenario 2: Text Ingestion & Phrase Construction Scenario", () => {
    const rawText = "בראשית ברא";
    const phrase = cyphersdk.newPhrase(rawText);

    expect(phrase instanceof Phrase).toBe(true);
    expect(phrase.wordCount).toBe(2);
    expect(phrase.letterCount).toBe(9);
    expect(phrase.matrix[0]).toEqual([2, 20, 1, 21, 10, 22]);
    expect(phrase.matrix[1]).toEqual([2, 20, 1]);

    const words = [...phrase];
    expect(words.length).toBe(2);
    expect(words[0] instanceof CipherWord).toBe(true);
    expect(words[1] instanceof CipherWord).toBe(true);

    const firstWordGematria = phrase.matrix[0]?.reduce((sum, val) => sum + val, 0);
    const secondWordGematria = phrase.matrix[1]?.reduce((sum, val) => sum + val, 0);
    expect(firstWordGematria).toBe(76);
    expect(secondWordGematria).toBe(23);
  });

  it("Scenario 3: WordGroup & CipherWord Construction Scenario", () => {
    const raw2D = [
      [1, 2, 3],
      [4, 5, 6],
    ];
    const wordGroup = cyphersdk.newWordGroup(raw2D);
    expect(wordGroup instanceof WordGroup).toBe(true);
    expect(wordGroup.wordCount).toBe(2);
    expect(wordGroup.dimensions.isRectangular).toBe(true);
    expect(Object.isFrozen(wordGroup.words)).toBe(true);
    expect(wordGroup.toMatrix()).toEqual(raw2D);

    const raw1D = [10, 20, 30];
    const cipherWord = cyphersdk.newCipherWord(raw1D);
    expect(cipherWord instanceof CipherWord).toBe(true);
    expect(cipherWord.length).toBe(3);
    expect(Object.isFrozen(cipherWord.values)).toBe(true);
    expect(cipherWord.toArray()).toEqual(raw1D);
  });

  it("Scenario 4: Branching Tree Factory Scenario", () => {
    const cipherId = "qumran-scroll-01";
    const tree = cyphersdk.newBranchingTree(cipherId);

    expect(tree instanceof BranchingHistoryEngine).toBe(true);
    expect(tree.cipherId).toBe(cipherId);
    expect(tree.currentBranch).toBe("main");
    const names = tree.listBranches().map((b) => b.name);
    expect(names).toEqual(["main"]);

    tree.fork("hypothesis-atbash");
    const updatedNames = tree.listBranches().map((b) => b.name);
    expect(updatedNames).toContain("hypothesis-atbash");
  });

  it("Scenario 5: Session Provisioning Factory Scenario", async () => {
    const session = await cyphersdk.openSession({
      cipherId: "session-test-01",
      inMemory: true,
    });

    expect(session.cipherId).toBe("session-test-01");
    expect(session.isInMemory).toBe(true);
    expect(session.client).toBeDefined();

    const result = await session.client.execute(
      "SELECT count(*) as count FROM transformation_events"
    );
    expect(result.rows.length).toBe(1);
    expect(Number(result.rows[0]?.count ?? 0)).toBe(0);

    await session.close();
  });

  it("Scenario 6: Recipe Pipeline Runner Scenario", async () => {
    const recipe: DecipheringRecipe = {
      schemaVersion: "1.0.0",
      id: "recipe-caesar-shift-01",
      name: "Single Step Caesar Shift",
      steps: [
        {
          stepNumber: 1,
          operation: "caesarShift",
          parameters: { shift: 3 },
        },
      ],
    };

    const inputMatrix = [
      [0, 1, 2],
      [19, 20, 21],
    ];

    const result = await cyphersdk.runRecipe(recipe, inputMatrix);

    expect(result.recipeId).toBe("recipe-caesar-shift-01");
    expect(result.recipeName).toBe("Single Step Caesar Shift");
    expect(result.stepRecords.length).toBe(1);
    expect(result.finalMatrix).toEqual([
      [3, 4, 5],
      [0, 1, 2],
    ]);
    expect(result.assertionsPassed).toBe(true);
  });

  it("Scenario 7: Custom Instance Configuration Scenario", () => {
    const customConfig = {
      defaultModulus: 27,
      defaultStorageDir: "./custom/storage/dir",
    };

    const customSdk = new CipherSDK(customConfig);

    expect(customSdk.version).toBe("1.0.0");
    expect(customSdk.config.defaultModulus).toBe(27);
    expect(customSdk.config.defaultStorageDir).toBe("./custom/storage/dir");
    expect(Object.isFrozen(customSdk.config)).toBe(true);

    const defaultSdk = new CipherSDK();
    expect(defaultSdk.config.defaultModulus).toBe(22);
    expect(defaultSdk.config.defaultStorageDir).toBe("./data/ciphers");
  });

  it("Scenario 8: DevEx Inspection Methods Scenario", () => {
    const diagnostic = cyphersdk.toString();
    expect(diagnostic).toContain("CipherSDK");
    expect(diagnostic).toContain("1.0.0");
    expect(diagnostic).toContain("22");
    expect(diagnostic).toContain("./data/ciphers");
  });
});
