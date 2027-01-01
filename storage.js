export const MAX_HIGHSCORES = 9;
export const HIGHSCORE_STORAGE_KEY = "hangman-highscores";
export const WORDS_STORAGE_KEY = "hangman-words";
export const SOLVED_STORAGE_KEY = "hangman-solved-words";
export const SAMPLE_HIGHSCORES = [
  { name: "ANN", score: 210 },
  { name: "BOB", score: 140 },
  { name: "SAM", score: 70 },
];

function isHighscore(entry) {
  return (
    entry &&
    /^[A-Z]{3}$/.test(entry.name) &&
    Number.isSafeInteger(entry.score) &&
    entry.score >= 0
  );
}

export function sortHighscores(scores) {
  if (!scores.every(isHighscore)) {
    throw new TypeError("Highscores must have a three-letter name and a non-negative integer score.");
  }
  return [...scores].sort((a, b) => b.score - a.score).slice(0, MAX_HIGHSCORES);
}

// Returns the stored list, or null when it is missing or damaged.
function readList(storage, key) {
  try {
    const list = JSON.parse(storage.getItem(key));
    return Array.isArray(list) ? list : null;
  } catch {
    return null;
  }
}

export function getHighscores(storage) {
  const scores = readList(storage, HIGHSCORE_STORAGE_KEY) ?? SAMPLE_HIGHSCORES;
  return sortHighscores(scores.filter(isHighscore));
}

// Sample words are used on a first visit. An emptied list stays empty.
export function getWords(storage, defaults) {
  const words = readList(storage, WORDS_STORAGE_KEY) ?? defaults;
  return words.filter((word) => typeof word === "string" && /^[A-Z]+$/.test(word));
}

export function saveWords(words, storage) {
  storage.setItem(WORDS_STORAGE_KEY, JSON.stringify(words));
}

export function addHighscore(name, score, storage) {
  const entry = { name, score };
  if (!isHighscore(entry)) {
    throw new TypeError("A highscore requires a three-letter name and a non-negative integer score.");
  }

  const highscores = sortHighscores([...getHighscores(storage), entry]);
  storage.setItem(HIGHSCORE_STORAGE_KEY, JSON.stringify(highscores));
  return highscores;
}
export function getSolvedWords(storage) {
  const words = readList(storage, SOLVED_STORAGE_KEY) ?? [];
  return words.filter((word) => typeof word === "string" && /^[A-Z]+$/.test(word));
}

export function saveSolvedWords(words, storage) {
  storage.setItem(SOLVED_STORAGE_KEY, JSON.stringify(words));
}
