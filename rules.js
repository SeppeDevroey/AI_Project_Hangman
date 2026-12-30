// Game rules only: nothing in this file touches the page or localStorage.

export const MAX_MISTAKES = 6;
export const POINTS_PER_LETTER = 10;
export const FLAWLESS_BONUS = 50;

// Returns a new list of guessed letters. Repeated guesses are ignored,
// and so are guesses after the game has ended.
export function addGuess(word, guesses, letter) {
  const upper = letter.toUpperCase();
  const isLetter = /^[A-Z]$/.test(upper);
  if (!isLetter || guesses.includes(upper) || isGameOver(word, guesses)) {
    return guesses;
  }
  return [...guesses, upper];
}

// Counts guessed letters that do not appear in the word.
export function countMistakes(word, guesses) {
  const upperWord = word.toUpperCase();
  return guesses.filter((letter) => !upperWord.includes(letter)).length;
}

// Checks whether every letter in the word has been guessed.
export function isWon(word, guesses) {
  return [...word.toUpperCase()].every((letter) => guesses.includes(letter));
}

// Checks whether the number of incorrect guesses has reached the limit.
export function isLost(word, guesses) {
  return countMistakes(word, guesses) >= MAX_MISTAKES;
}

// Checks whether the game has been won or lost.
export function isGameOver(word, guesses) {
  return isWon(word, guesses) || isLost(word, guesses);
}

// Example: "CAT" with only "A" guessed gives "_ A _".
export function maskWord(word, guesses) {
  return [...word.toUpperCase()]
    .map((letter) => (guesses.includes(letter) ? letter : "_"))
    .join(" ");
}

// Calculates points for a win, including a bonus for a mistake-free game.
export function calculateScore(word, guesses, additionalMistakes = 0) {
  if (
    !isWon(word, guesses) ||
    countMistakes(word, guesses) + additionalMistakes >= MAX_MISTAKES
  ) {
    return 0;
  }
  const bonus = countMistakes(word, guesses) + additionalMistakes === 0 ? FLAWLESS_BONUS : 0;
  return word.length * POINTS_PER_LETTER + bonus;
}