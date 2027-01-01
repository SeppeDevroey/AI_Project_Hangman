import { addGuess, calculateScore, countMistakes, isWon, maskWord, MAX_MISTAKES, validateWord, guessWord, isLost } from "./rules.js";
import { DEFAULT_WORDS, pickRandomWord } from "./words.js";
import { addHighscore, getHighscores, getWords, saveWords, getSolvedWords, saveSolvedWords } from "./storage.js";

const correctlyGuessedWords = getSolvedWords(window.localStorage);
let inputMessage = "";
const LETTER_BOUNCE_DURATION_MS = 700;

let words = getWords(window.localStorage, DEFAULT_WORDS);
let editingWord = "";

// Picks an unsolved word different from the current one when possible.
function pickNextWord(currentWord) {
  const remainingWords = words.filter(
    (candidate) => candidate !== currentWord && !correctlyGuessedWords.includes(candidate),
  );
  const otherWords = words.filter((candidate) => candidate !== currentWord);
  return pickRandomWord(remainingWords.length ? remainingWords : otherWords.length ? otherWords : words);
}

let word = pickRandomWord(words) ?? "";
let snowDepths = Array.from({ length: word.length }, () => 0);

let guesses = [];
let pendingGuess = "";
let wrongWordGuesses = 0;
let gameStarted = false;
let score = 0;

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
const currentScore = document.querySelector("#current-score");
const scoreDialog = document.querySelector("#score-dialog");
const scoreDialogValue = document.querySelector("#score-dialog-value");
const playerInitials = document.querySelector("#player-initials");
const scoreForm = document.querySelector("#score-form");
const scoreList = document.querySelector("#score-list");
const scoreError = document.querySelector("#score-error");
const recordScoreValue = document.querySelector("#record-score-value");

// Replaces the masked text with one bordered box for each letter.
function renderLetterBoxes(maskedText, animatedLetter = "", shakeHiddenLetters = false) {
  maskedWord.replaceChildren();
  maskedWord.setAttribute("aria-label", maskedText.replaceAll("_", "blank").replaceAll(" ", ""));

  const characters = [...maskedText.replaceAll(" ", "")];
  for (let index = 0; index < characters.length; index += 1) {
    const character = characters[index];
    const box = document.createElement("span");
    box.className = "letter-box";
    box.style.setProperty("--snow-depth", String(snowDepths[index] ?? 0));
    if (character === animatedLetter) {
      box.classList.add("letter-box--bounce");
    }
    if (shakeHiddenLetters && character === "_") {
      box.classList.add("letter-box--wrong");
    }
    box.textContent = character;
    maskedWord.append(box);
  }
}

// Refreshes the word, mistake count, pending guess, and disabled controls.
function render(animatedLetter = "", shakeHiddenLetters = false) {
  startButton.hidden = gameStarted;
  startButton.disabled = words.length === 0;
  currentScore.hidden = !gameStarted;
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
    renderLetterBoxes(maskWord(word, guesses), animatedLetter, shakeHiddenLetters);
  }

  mistakes.textContent = `wrong guesses: ${countMistakes(word, guesses) + wrongWordGuesses} of ${MAX_MISTAKES}`;
  currentScore.textContent = `Score: ${score}`;
  pendingLetterDisplay.textContent = inputMessage ? inputMessage : pendingGuess
    ? `Selected: ${pendingGuess}. Press Enter to guess.`
    : "Type a letter or word, then press Enter to guess.";

  // Disable each letter button after it is guessed or when the round ends.
  for (const button of letters.children) {
    button.disabled = !gameStarted || guesses.includes(button.textContent) || isRoundOver();
  }
  letterInput.disabled = !gameStarted || isRoundOver();
}

function clearSnowFromBox(target) {
  if (!(target instanceof Element)) {
    return;
  }

  const box = target.closest(".letter-box");
  if (!box || !maskedWord.contains(box)) {
    return;
  }

  const index = [...maskedWord.children].indexOf(box);
  if (index < 0) {
    return;
  }

  snowDepths[index] = 0;
  box.classList.add("letter-box--swept");
  box.style.setProperty("--snow-depth", "0");
}

let isSweepingSnow = false;
maskedWord.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "mouse" || event.button !== 0) {
    return;
  }

  isSweepingSnow = true;
  clearSnowFromBox(event.target);
});

document.addEventListener("pointermove", (event) => {
  if (isSweepingSnow) {
    clearSnowFromBox(document.elementFromPoint(event.clientX, event.clientY));
  }
});

document.addEventListener("pointerup", () => {
  isSweepingSnow = false;
});

document.addEventListener("pointercancel", () => {
  isSweepingSnow = false;
});

window.setInterval(() => {
  if (!gameStarted || isRoundOver()) {
    return;
  }

  for (let index = 0; index < snowDepths.length; index += 1) {
    snowDepths[index] = Math.min(1, snowDepths[index] + 0.06);
    const box = maskedWord.children[index];
    if (box) {
      if (snowDepths[index] > 0) {
        box.classList.remove("letter-box--swept");
      }
      box.style.setProperty("--snow-depth", String(snowDepths[index]));
    }
  }
}, 1000);

function renderHighscores() {
  scoreList.replaceChildren();
  const highscores = getHighscores(window.localStorage);
  for (const entry of highscores) {
    const listItem = document.createElement("li");
    listItem.textContent = `${entry.name} - ${entry.score}`;
    scoreList.append(listItem);
  }

  const highestScore = highscores[0];
  recordScoreValue.textContent = highestScore
    ? `${highestScore.name} — ${highestScore.score} points`
    : "No scores recorded yet.";
}

// Checks whether the player has used all allowed mistakes.
function hasLost() {
  return isLost(word, guesses, wrongWordGuesses);
}

// Reveals every letter of the current word.
function revealWord() {
  renderLetterBoxes([...word.toUpperCase()].join(" "));
}

// Checks whether the player has won or used all allowed mistakes.
function isRoundOver() {
  return isWon(word, guesses) || hasLost();
}

// Saves a typed guess and displays it without submitting it yet.
function updatePendingGuess(guess, message = "") {
  inputMessage = message;
  pendingGuess = guess;
  letterInput.value = guess;
  render();
}

// Adds a solved word to the page and resets the game for another word.
function startNextRound() {
  score += calculateScore(word, guesses, wrongWordGuesses);

  // Keep each solved word in the list only once.
  if (!correctlyGuessedWords.includes(word)) {
    correctlyGuessedWords.push(word);
    const listItem = document.createElement("li");
    listItem.textContent = word;
    correctlyGuessedList.append(listItem);
    try {
      saveSolvedWords(correctlyGuessedWords, window.localStorage);
    } catch (error) {
      console.error("Could not save the solved words.", error);
    }
  }

  word = pickNextWord(word);
  snowDepths = Array.from({ length: word.length }, () => 0);
  guesses = [];
  pendingGuess = "";
  wrongWordGuesses = 0;
  letterInput.value = "";
  render();
}

function finishLostGame() {
  render();
  scoreDialogValue.textContent = String(score);
  scoreError.textContent = "";
  playerInitials.value = "";
  scoreDialog.showModal();
  playerInitials.focus();
}

function finishGuess(guessedLetter = "", isWrongWordGuess = false) {
  if (isWon(word, guesses)) {
    if (guessedLetter) {
      render(guessedLetter);
      window.setTimeout(startNextRound, LETTER_BOUNCE_DURATION_MS);
      return;
    }

    startNextRound();
  } else if (hasLost()) {
    finishLostGame();
  } else {
    const isWrongLetterGuess = guessedLetter && !word.toUpperCase().includes(guessedLetter);
    render(guessedLetter, isWrongLetterGuess || isWrongWordGuess);
  }
}

// Submits a letter chosen with one of the on-screen buttons.
function guessLetter(letter) {
  inputMessage = "";
  // Do not accept guesses after the game is over.
  if (!gameStarted || isRoundOver()) {
    return;
  }

  guesses = addGuess(word, guesses, letter);
  pendingGuess = "";
  letterInput.value = "";
  finishGuess(letter.toUpperCase());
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

  if (guess.length === 1) {
    guesses = addGuess(word, guesses, guess, wrongWordGuesses);
  } else {
    ({ guesses, wrongWordGuesses } = guessWord(word, guesses, wrongWordGuesses, guess));
  }

  finishGuess(guess.length === 1 ? guess : "", guess.length > 1 && guess !== word.toUpperCase());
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
    } else if (event.target === letterInput) {
      updatePendingGuess("", "Type a letter or word first.");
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
  } else if (event.key.length === 1 && event.key !== " ") {
    updatePendingGuess(pendingGuess, "Use only the letters A-Z.");
  }
});

// Stages text typed or pasted into the input field.
letterInput.addEventListener("input", () => {
  const typed = letterInput.value.toUpperCase();
  const clean = typed.replace(/[^A-Z]/g, "");
  updatePendingGuess(clean, clean === typed ? "" : "Use only the letters A-Z.");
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

const wordForm = document.querySelector("#word-form");
const wordInput = document.querySelector("#word-input");
const wordSubmit = document.querySelector("#word-submit");
const wordCancel = document.querySelector("#word-cancel");
const wordMessage = document.querySelector("#word-message");

function createButton(label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

// Shows every word with an edit and a delete button.
function renderWords() {
  availableWordsList.replaceChildren();
  for (const item of words) {
    const listItem = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = item;
    listItem.append(
      text,
      createButton("Edit", () => {
        editingWord = item;
        wordInput.value = item;
        wordSubmit.textContent = "Save";
        wordCancel.hidden = false;
        wordInput.focus();
      }),
      createButton("Delete", () => {
        if (window.confirm(`Delete ${item}?`)) {
          updateWords(words.filter((other) => other !== item));
        }
      }),
    );
    availableWordsList.append(listItem);
  }
}

function resetWordForm() {
  editingWord = "";
  wordForm.reset();
  wordSubmit.textContent = "Add";
  wordCancel.hidden = true;
}

// Saves the new list and refreshes the page.
function updateWords(nextWords) {
  words = nextWords;
  wordMessage.textContent = words.length ? "" : "Add a word to start a game.";
  try {
    saveWords(words, window.localStorage);
  } catch {
    wordMessage.textContent = "Your words could not be saved in this browser.";
  }
  resetWordForm();
  renderWords();
  render();
}

wordForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const result = validateWord(wordInput.value, words, editingWord);
  if (result.error) {
    wordMessage.textContent = result.error;
    return;
  }
  updateWords(
    editingWord
      ? words.map((item) => (item === editingWord ? result.word : item))
      : [...words, result.word],
  );
});

wordCancel.addEventListener("click", () => {
  resetWordForm();
  wordMessage.textContent = "";
});

// Starts the round and hides the list of possible answers.
startButton.addEventListener("click", () => {
  if (!words.length) return;
  resetWordForm();
  word = pickNextWord(word);
  snowDepths = Array.from({ length: word.length }, () => 0);
  score = 0;
  gameStarted = true;
  render();
});

scoreForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = playerInitials.value.toUpperCase();
  if (!/^[A-Z]{3}$/.test(name)) {
    playerInitials.setCustomValidity("Enter exactly three letters from A to Z.");
    playerInitials.reportValidity();
    return;
  }

  playerInitials.setCustomValidity("");
  try {
    addHighscore(name, score, window.localStorage);
  } catch (error) {
    scoreError.textContent = "Could not save your score. Please try again.";
    console.error("Could not save highscore.", error);
    return;
  }
  renderHighscores();

  scoreDialog.close();
  gameStarted = false;
  word = pickNextWord(word);
  snowDepths = Array.from({ length: word.length }, () => 0);
  guesses = [];
  wrongWordGuesses = 0;
  pendingGuess = "";
  letterInput.value = "";
  score = 0;
  render();
});

scoreDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
});

playerInitials.addEventListener("input", () => {
  playerInitials.value = playerInitials.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 3);
  playerInitials.setCustomValidity("");
});

// Reopen the score window if the browser closes it before the score is saved.
scoreDialog.addEventListener("close", () => {
  if (gameStarted && hasLost()) scoreDialog.showModal();
});

for (const solvedWord of correctlyGuessedWords) {
  const listItem = document.createElement("li");
  listItem.textContent = solvedWord;
  correctlyGuessedList.append(listItem);
}

renderHighscores();
renderWords();
render();