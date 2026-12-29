"use strict";

const dictionary = require("./lib/dictionary");
const formatSyllable = require("./lib/format-syllable");

const TONES = ["none", "mark", "number"];

// Tidy mode separates a syllable only from neighbours that can begin or end a word.
const BEGINS_WORD = /[\p{L}\p{M}\p{N}\p{S}([{@#]/u;
const ENDS_WORD = /[\p{L}\p{M}\p{N}\p{S})\]}%]/u;

/**
 * Converts the Chinese characters in a text to Pinyin and keeps everything else.
 */
function pinyin(text, options) {
  const {
    tone = "none",
    separator = " ",
    tidy = false,
    capitalize = false,
    readings,
  } = options || {};

  if (!TONES.includes(tone)) {
    throw new RangeError(
      `Unknown tone "${tone}", expected one of: ${TONES.join(", ")}`,
    );
  }
  if (typeof separator !== "string") {
    throw new TypeError("The separator must be a string");
  }

  let result = "";
  let previous = null;

  for (const token of tokenize(text, readings)) {
    if (previous !== null && needsSeparator(previous, token, tidy)) {
      result += separator;
    }
    if (token.isSyllable) {
      const syllable = formatSyllable(token.value, tone);
      result += capitalize
        ? syllable.charAt(0).toUpperCase() + syllable.slice(1)
        : syllable;
    } else {
      result += token.value;
    }
    previous = token;
  }

  return result.trim();
}

/**
 * Converts a text to a URL slug made of lowercase ASCII letters, digits and hyphens.
 */
function slugify(text, options) {
  const { readings } = options || {};

  return pinyin(text, { readings, tidy: true })
    .normalize("NFKD")
    .replace(/[\u0300-\u036F'’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Replaces every Chinese character with the first letter of its Pinyin.
 */
function firstLetters(text, options) {
  const { readings } = options || {};

  return tokenize(text, readings)
    .map(({ value, isSyllable }) => (isSyllable ? value.charAt(0) : value))
    .join("")
    .trim();
}

// Splits a text into syllables such as "ni3" and characters that are kept as they are.
function tokenize(text, readings) {
  const phrases = parseReadings(readings);
  const characters = Array.from(text);
  const tokens = [];
  let index = 0;

  while (index < characters.length) {
    const character = characters[index];
    const phrase = findPhrase(phrases, characters, index);

    if (phrase !== undefined) {
      for (const syllable of phrase.syllables) {
        tokens.push({ value: syllable, isSyllable: true });
      }
      index += phrase.characters.length;
      continue;
    }

    if (dictionary.has(character)) {
      tokens.push({ value: dictionary.get(character), isSyllable: true });
    } else {
      tokens.push({ value: character, isSyllable: false });
    }
    index += 1;
  }

  return tokens;
}

function findPhrase(phrases, characters, start) {
  for (const phrase of phrases) {
    const isMatch = phrase.characters.every(
      (character, offset) => character === characters[start + offset],
    );
    if (isMatch) {
      return phrase;
    }
  }
  return undefined;
}

// Longer phrases come first, so that "重要性" wins over "重要".
function parseReadings(readings) {
  return Object.entries(readings || {})
    .map(([phrase, reading]) => ({
      characters: Array.from(phrase),
      syllables: reading.split(/\s+/).filter(Boolean),
    }))
    .filter(({ characters }) => characters.length > 0)
    .sort((a, b) => b.characters.length - a.characters.length);
}

function needsSeparator(previous, next, tidy) {
  if (!tidy) {
    return previous.isSyllable;
  }
  if (previous.isSyllable) {
    return next.isSyllable || BEGINS_WORD.test(next.value);
  }
  return next.isSyllable && ENDS_WORD.test(previous.value);
}

module.exports = pinyin;
module.exports.slugify = slugify;
module.exports.firstLetters = firstLetters;
