import { describe, expect, it } from "vitest";
import { addHighscore, getHighscores, HIGHSCORE_STORAGE_KEY } from "./storage.js";

function createStorage(initialValue = null) {
  let value = initialValue;
  return {
    getItem: () => value,
    setItem: (key, nextValue) => {
      expect(key).toBe(HIGHSCORE_STORAGE_KEY);
      value = nextValue;
    },
  };
}

describe("highscores", () => {
  it("stores scores in descending order and keeps only the top nine", () => {
    const storage = createStorage(
      JSON.stringify(
        Array.from({ length: 9 }, (_, index) => ({
          name: `A${String.fromCharCode(66 + index)}A`,
          score: 90 - index * 10,
        })),
      ),
    );

    const highscores = addHighscore("ZZZ", 95, storage);

    expect(highscores).toHaveLength(9);
    expect(highscores[0]).toEqual({ name: "ZZZ", score: 95 });
    expect(highscores.at(-1).score).toBe(20);
    expect(getHighscores(storage)).toEqual(highscores);
  });

  it("rejects names that are not exactly three uppercase letters", () => {
    expect(() => addHighscore("AB", 10, createStorage())).toThrow(TypeError);
  });
});
