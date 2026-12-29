import { addGuess, countMistakes, isGameOver, maskWord, MAX_MISTAKES } from "./rules.js";

// Temporary word, until storage.js provides the word list.
const word = "HANGMAN";
let guesses = [];

const maskedWord = document.querySelector("#masked-word");
const mistakes = document.querySelector("#mistakes");
const letters = document.querySelector("#letters");
const letterInput = document.querySelector("#letter-input");

function render() {
  maskedWord.textContent = maskWord(word, guesses);
  mistakes.textContent = `Fouten: ${countMistakes(word, guesses)} van ${MAX_MISTAKES}`;

  for (const button of letters.children) {
    button.disabled = guesses.includes(button.textContent) || isGameOver(word, guesses);
  }
}

function guessLetter(letter) {
  guesses = addGuess(word, guesses, letter);
  render();
}

document.addEventListener("keydown", (event) => {
  if (event.target === letterInput || event.altKey || event.ctrlKey || event.metaKey) {
    return;
  }

  if (/^[a-z]$/i.test(event.key)) {
    guessLetter(event.key);
  }
});

letterInput.addEventListener("input", () => {
  for (const letter of letterInput.value) {
    if (/^[a-z]$/i.test(letter)) {
      guesses = addGuess(word, guesses, letter);
    }
  }

  letterInput.value = "";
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