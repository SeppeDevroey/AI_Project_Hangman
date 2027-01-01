// Game rules only: nothing in this file touches the page or localStorage.

export const MAX_MISTAKES = 6;
export const POINTS_PER_LETTER = 10;
export const FLAWLESS_BONUS = 50;

// Returns a new list of guessed letters. Repeated guesses are ignored,
// and so are guesses after the game has ended.
export function addGuess(word, guesses, letter, wrongWordGuesses = 0) {
  const upper = letter.toUpperCase();
  const isLetter = /^[A-Z]$/.test(upper);
  if (!isLetter || guesses.includes(upper) || isGameOver(word, guesses, wrongWordGuesses)) {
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
export function isLost(word, guesses, wrongWordGuesses = 0) {
  return countMistakes(word, guesses) + wrongWordGuesses >= MAX_MISTAKES;
}

// Checks whether the game has been won or lost.
export function isGameOver(word, guesses, wrongWordGuesses = 0) {
  return isWon(word, guesses) || isLost(word, guesses, wrongWordGuesses);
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

export const MIN_WORD_LENGTH = 3;
export const MAX_WORD_LENGTH = 12;

// Returns { word } when the input may be added, otherwise { error }.
// When editing, pass the old word so it does not count as a duplicate.
export function validateWord(input, words, oldWord = "") {
  const word = input.trim().toUpperCase();
  if (!word) return { error: "Please type a word." };
  if (!/^[A-Z]+$/.test(word)) return { error: "Use only the letters A-Z." };
  if (word.length < MIN_WORD_LENGTH || word.length > MAX_WORD_LENGTH) {
    return { error: `A word needs ${MIN_WORD_LENGTH} to ${MAX_WORD_LENGTH} letters.` };
  }
  if (word !== oldWord && words.includes(word)) {
    return { error: "That word is already in the list." };
  }
  return { word };
}

// A correct word reveals all its letters; a wrong word costs one life.
export function guessWord(word, guesses, wrongWordGuesses, guess) {
  if (isGameOver(word, guesses, wrongWordGuesses)) {
    return { guesses, wrongWordGuesses };
  }
  const upperWord = word.toUpperCase();
  if (guess.toUpperCase() === upperWord) {
    return { guesses: [...new Set([...guesses, ...upperWord])], wrongWordGuesses };
  }
  return { guesses, wrongWordGuesses: wrongWordGuesses + 1 };
}
