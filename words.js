// Sample words. Only the letters A-Z: no spaces, hyphens or accents.
export const DEFAULT_WORDS = [
  "APPLE", "BRIDGE", "CASTLE", "DOLPHIN", "ELEPHANT",
  "FOREST", "GUITAR", "HARBOR", "ISLAND", "JUNGLE",
  "KITCHEN", "LANTERN", "MOUNTAIN", "NOTEBOOK", "ORANGE",
  "PENGUIN", "ROCKET", "SCHOOL", "TRAIN", "WINDOW","YACHT", "ZEBRA"
];

export function pickRandomWord(words) {
  return words[Math.floor(Math.random() * words.length)];
}