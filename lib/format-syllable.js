"use strict";

const TONE_MARKS = { 1: "\u0304", 2: "\u0301", 3: "\u030C", 4: "\u0300" };

// The mark goes on "a" or "e", else on the "o" of "ou", else on the last vowel.
const MARKED_VOWEL = /[ae]|o(?=u)|[iouü](?![a-zü]*[aeiouü])/i;

/**
 * Formats a reading such as "lv4" as "lv", "lǜ" or "lv4".
 */
function formatSyllable(reading, tone) {
  if (tone === "number") {
    return reading;
  }

  // Custom readings may leave out the tone.
  const digit = reading.slice(-1);
  const letters = digit >= "1" && digit <= "5" ? reading.slice(0, -1) : reading;
  if (tone === "none") {
    return letters;
  }

  const mark = TONE_MARKS[digit] || "";
  return letters
    .replace(/v/g, "ü")
    .replace(MARKED_VOWEL, (vowel) => vowel + mark)
    .normalize("NFC");
}

module.exports = formatSyllable;
