export const MAX_HIGHSCORES = 9;
export const HIGHSCORE_STORAGE_KEY = "hangman-highscores";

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

export function getHighscores(storage) {
  const storedScores = storage.getItem(HIGHSCORE_STORAGE_KEY);
  if (storedScores === null) {
    return [];
  }

  const scores = JSON.parse(storedScores);
  if (!Array.isArray(scores)) {
    throw new TypeError("Stored highscores must be a list.");
  }
  return sortHighscores(scores);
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