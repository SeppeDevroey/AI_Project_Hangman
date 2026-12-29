import { addGuess, countMistakes, isWon, maskWord, MAX_MISTAKES } from "./rules.js";
import { DEFAULT_WORDS, pickRandomWord } from "./words.js";

const correctlyGuessedWords = [];

// Picks an unsolved word different from the current one when possible.
function pickNextWord(currentWord) {
  const remainingWords = DEFAULT_WORDS.filter(
    (candidate) => candidate !== currentWord && !correctlyGuessedWords.includes(candidate),
  );
  const otherWords = DEFAULT_WORDS.filter((candidate) => candidate !== currentWord);
  return pickRandomWord(remainingWords.length ? remainingWords : otherWords.length ? otherWords : DEFAULT_WORDS);
}

let word = pickRandomWord(DEFAULT_WORDS);

let guesses = [];
let pendingGuess = "";
let wrongWordGuesses = 0;
let gameStarted = false;

const maskedWord = document.querySelector("#masked-word");
const mistakes = document.querySelector("#mistakes");
const letters = document.querySelector("#letters");
const letterInput = document.querySelector("#letter-input");
const pendingLetterDisplay = document.querySelector("#pending-letter");
const startButton = document.querySelector("#start-game");
const correctlyGuessedList = document.querySelector("#correctly-guessed-words");
const availableWordsList = document.querySelector("#available-words");
const availableWordSection = document.querySelector("#available-word-section");
const letterInputLabel = document.querySelector('label[for="letter-input"]');

// Refreshes the word, mistake count, pending guess, and disabled controls.
function render() {
  startButton.hidden = gameStarted;
  maskedWord.hidden = !gameStarted;
  mistakes.hidden = !gameStarted;
  letterInputLabel.hidden = !gameStarted;
  letterInput.hidden = !gameStarted;
  pendingLetterDisplay.hidden = !gameStarted;
  letters.hidden = !gameStarted;
  availableWordSection.hidden = gameStarted;

  // Show the full word after the player reaches the mistake limit.
  if (hasLost()) {
    revealWord();
  } else {
    maskedWord.textContent = maskWord(word, guesses);
  }

  mistakes.textContent = `wrong guesses: ${countMistakes(word, guesses) + wrongWordGuesses} of ${MAX_MISTAKES}`;
  pendingLetterDisplay.textContent = pendingGuess
    ? `Selected: ${pendingGuess}. Press Enter to guess.`
    : "Type a letter or word, then press Enter to guess.";

  // Disable each letter button after it is guessed or when the round ends.
  for (const button of letters.children) {
    button.disabled = !gameStarted || guesses.includes(button.textContent) || isRoundOver();
  }
  letterInput.disabled = !gameStarted || isRoundOver();
}

// Checks whether the player has used all allowed mistakes.
function hasLost() {
  return countMistakes(word, guesses) + wrongWordGuesses >= MAX_MISTAKES;
}

// Reveals every letter of the current word.
function revealWord() {
  maskedWord.textContent = [...word.toUpperCase()].join(" ");
}

// Checks whether the player has won or used all allowed mistakes.
function isRoundOver() {
  return isWon(word, guesses) || hasLost();
}

// Saves a typed guess and displays it without submitting it yet.
function updatePendingGuess(guess) {
  pendingGuess = guess;
  letterInput.value = guess;
  render();
}

// Adds a solved word to the page and resets the game for another word.
function startNextRound() {
  // Keep each solved word in the list only once.
  if (!correctlyGuessedWords.includes(word)) {
    correctlyGuessedWords.push(word);
    const listItem = document.createElement("li");
    listItem.textContent = word;
    correctlyGuessedList.append(listItem);
  }

  word = pickNextWord(word);
  guesses = [];
  pendingGuess = "";
  wrongWordGuesses = 0;
  letterInput.value = "";
  render();
}

// Submits a letter chosen with one of the on-screen buttons.
function guessLetter(letter) {
  // Do not accept guesses after the game is over.
  if (!gameStarted || isRoundOver()) {
    return;
  }

  guesses = addGuess(word, guesses, letter);
  pendingGuess = "";
  letterInput.value = "";
  // Start another round immediately after a correct letter completes the word.
  if (isWon(word, guesses)) {
    startNextRound();
  } else {
    render();
  }
}

// Submits the staged letter or full-word guess when Enter is pressed.
function submitPendingGuess() {
  // Ignore Enter when there is no staged guess or the round has ended.
  if (!gameStarted || !pendingGuess || isRoundOver()) {
    return;
  }

  const guess = pendingGuess;
  pendingGuess = "";
  letterInput.value = "";

  // Submit one character as a letter guess.
  if (guess.length === 1) {
    guesses = addGuess(word, guesses, guess);
  // Reveal the word when the full-word guess is correct.
  } else if (guess === word.toUpperCase()) {
    guesses = [...new Set([...guesses, ...word.toUpperCase()])];
  // Count an incorrect full-word guess as one mistake.
  } else {
    wrongWordGuesses += 1;
  }

  // Start another round immediately after either kind of correct guess.
  if (isWon(word, guesses)) {
    startNextRound();
  } else {
    render();
  }
}

// Handles desktop keys and Enter/Backspace for staged guesses.
document.addEventListener("keydown", (event) => {
  // Ignore shortcuts and keyboard input once the round has ended.
  if (event.altKey || event.ctrlKey || event.metaKey || !gameStarted || isRoundOver()) {
    return;
  }

  // Submit the staged guess when Enter is pressed.
  if (event.key === "Enter") {
    // Only prevent Enter's default action when there is a guess to submit.
    if (pendingGuess) {
      event.preventDefault();
      submitPendingGuess();
    }
    return;
  }

  // Let the text field handle typing through its input event.
  if (event.target === letterInput) {
    return;
  }

  // Remove the last staged character when Backspace is pressed.
  if (event.key === "Backspace") {
    // Prevent browser navigation only when there is text to remove.
    if (pendingGuess) {
      event.preventDefault();
      updatePendingGuess(pendingGuess.slice(0, -1));
    }
    return;
  }

  // Add typed letters to the staged guess.
  if (/^[a-z]$/i.test(event.key)) {
    updatePendingGuess(pendingGuess + event.key.toUpperCase());
  }
});

// Stages text typed or pasted into the input field.
letterInput.addEventListener("input", () => {
  updatePendingGuess(letterInput.value.toUpperCase().replace(/[^A-Z]/g, ""));
});

// Creates one clickable button for each letter of the alphabet.
for (const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = letter;
  // Submit the button's letter when it is clicked.
  button.addEventListener("click", () => {
    guessLetter(letter);
  });
  letters.append(button);
}

// Displays every word from the source list in the Words section.
for (const availableWord of DEFAULT_WORDS) {
  const listItem = document.createElement("li");
  listItem.textContent = availableWord;
  availableWordsList.append(listItem);
}

// Starts the round and hides the list of possible answers.
startButton.addEventListener("click", () => {
  gameStarted = true;
  render();
});

render();