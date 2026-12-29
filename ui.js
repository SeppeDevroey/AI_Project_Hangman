import { addGuess, countMistakes, isGameOver, maskWord, MAX_MISTAKES } from "./rules.js";

// Temporary word, until storage.js provides the word list.
const word = "HANGMAN";
let guesses = [];
let pendingLetter = "";

const maskedWord = document.querySelector("#masked-word");
const mistakes = document.querySelector("#mistakes");
const letters = document.querySelector("#letters");
const letterInput = document.querySelector("#letter-input");
const pendingLetterDisplay = document.querySelector("#pending-letter");

function render() {
  maskedWord.textContent = maskWord(word, guesses);
  mistakes.textContent = `Fouten: ${countMistakes(word, guesses)} van ${MAX_MISTAKES}`;
  pendingLetterDisplay.textContent = pendingLetter
    ? `Selected: ${pendingLetter}. Press Enter to guess.`
    : "Type a letter, then press Enter to guess.";

  for (const button of letters.children) {
    button.disabled = guesses.includes(button.textContent) || isGameOver(word, guesses);
  }
  letterInput.disabled = isGameOver(word, guesses);
}

function guessLetter(letter) {
  pendingLetter = "";
  letterInput.value = "";
  guesses = addGuess(word, guesses, letter);
  render();
}

document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) {
    return;
  }

  if (event.key === "Enter") {
    if (pendingLetter) {
      event.preventDefault();
      guessLetter(pendingLetter);
    }
    return;
  }

  if (event.target === letterInput) {
    return;
  }

  if (/^[a-z]$/i.test(event.key)) {
    pendingLetter = event.key.toUpperCase();
    letterInput.value = pendingLetter;
    render();
  }
});

letterInput.addEventListener("input", () => {
  const typedLetters = letterInput.value.toUpperCase().match(/[A-Z]/g);
  pendingLetter = typedLetters ? typedLetters[typedLetters.length - 1] : "";
  letterInput.value = pendingLetter;
  render();
});

for (const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = letter;
  button.addEventListener("click", () => {
    guessLetter(letter);
  });
  letters.append(button);
}

render();