import { describe, it, expect } from "vitest";
import {
  addGuess,
  countMistakes,
  isWon,
  isLost,
  maskWord,
  calculateScore,
  validateWord,
  guessWord,
} from "./rules.js";

const fiveWrong = ["B", "D", "E", "F", "G"];
const sixWrong = [...fiveWrong, "H"];

// Losing requires reaching the maximum of 6 incorrect guesses.
describe("losing", () => {
  it("is not lost after 5 mistakes", () => {
    expect(isLost("CAT", fiveWrong)).toBe(false);
  });

  it("is lost after 6 mistakes", () => {
    expect(isLost("CAT", sixWrong)).toBe(true);
  });
});

// Winning requires guessing every letter in the word.
describe("winning", () => {
  it("is won when every letter is guessed", () => {
    expect(isWon("cat", ["C", "A", "T"])).toBe(true);
  });

  it("is not won while a letter is missing", () => {
    expect(isWon("CAT", ["C", "A"])).toBe(false);
  });
});

// Scores reward each letter on a win and add a flawless-win bonus.
describe("score", () => {
  it("gives 10 points per letter", () => {
    expect(calculateScore("CAT", ["B", "C", "A", "T"])).toBe(30);
  });

  it("adds 50 points for a win without mistakes", () => {
    expect(calculateScore("CAT", ["C", "A", "T"])).toBe(80);
  });

  it("gives 0 points for a lost or unfinished game", () => {
    expect(calculateScore("CAT", sixWrong)).toBe(0);
    expect(calculateScore("CAT", ["C"])).toBe(0);
  });

  it("does not award the flawless bonus after an incorrect word guess", () => {
    expect(calculateScore("CAT", ["C", "A", "T"], 1)).toBe(30);
  });
});

// Guesses must be valid, unique, and made before the game ends; only guessed letters are shown.
describe("guessing", () => {
  it("counts a repeated letter only once", () => {
    const guesses = addGuess("CAT", addGuess("CAT", [], "b"), "B");
    expect(countMistakes("CAT", guesses)).toBe(1);
  });

  it("ignores input that is not one letter", () => {
    expect(addGuess("CAT", [], "1")).toEqual([]);
    expect(addGuess("CAT", [], "AB")).toEqual([]);
  });

  it("ignores guesses after the game has ended", () => {
    expect(addGuess("CAT", sixWrong, "C")).toEqual(sixWrong);
  });

  it("shows only the guessed letters", () => {
    expect(maskWord("CAT", ["A"])).toBe("_ A _");
  });
});

describe("word validation", () => {
  it("accepts a valid word in capitals", () => {
    expect(validateWord(" cat ", [])).toEqual({ word: "CAT" });
  });

  it("rejects empty, non-letter, short, long and duplicate words", () => {
    for (const input of ["", "C4T", "AB", "ABCDEFGHIJKLM", "dog"]) {
      expect(validateWord(input, ["DOG"]).error).toBeTruthy();
    }
  });

  it("allows saving an edited word unchanged", () => {
    expect(validateWord("DOG", ["DOG"], "DOG")).toEqual({ word: "DOG" });
  });
});

describe("guessing a whole word", () => {
  it("wins with the correct word", () => {
    const result = guessWord("CAT", [], 0, "cat");
    expect(isWon("CAT", result.guesses)).toBe(true);
  });

  it("costs one life when wrong", () => {
    expect(guessWord("CAT", [], 0, "DOG").wrongWordGuesses).toBe(1);
    expect(isLost("CAT", fiveWrong, 1)).toBe(true);
  });
});
