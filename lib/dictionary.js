"use strict";

const source = require("../data/pinyin");

// Maps a character to its first reading, for example "你" to "ni3".
const dictionary = new Map();

for (const line of source.split("\n")) {
  if (line !== "") {
    // Rare characters take up two places in a string, so line[0] would cut them in half.
    const [character] = line;
    dictionary.set(character, line.slice(character.length).split(",")[0]);
  }
}

module.exports = dictionary;
