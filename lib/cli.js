"use strict";

const readline = require("readline");

const pinyin = require("../index");
const { version } = require("../package.json");

const HELP = `Usage: chinese_pinyin [options] [text...]

Converts Chinese text to Pinyin. Without text, converts standard input line by line.

Options:
  -t, --tone <tone>       how to write tones: none, mark or number (default: none)
  -s, --separator <text>  text to put after a syllable (default: a space)
      --tidy              no separators before punctuation, but around words and numbers
  -c, --capitalize        start every syllable with a capital letter
      --slug              print a URL slug
      --first-letters     print the first letter of every syllable
  -h, --help              print this help
  -v, --version           print the version
`;

const FLAGS = new Map([
  ["-t", "tone"],
  ["--tone", "tone"],
  ["-s", "separator"],
  ["--separator", "separator"],
  ["--tidy", "tidy"],
  ["-c", "capitalize"],
  ["--capitalize", "capitalize"],
  ["--slug", "slug"],
  ["--first-letters", "firstLetters"],
  ["-h", "help"],
  ["--help", "help"],
  ["-v", "version"],
  ["--version", "version"],
]);

const FLAGS_WITH_VALUE = new Set(["tone", "separator"]);

class UsageError extends Error {}

/**
 * Runs the command line tool and resolves to its exit code.
 */
async function run(argv, { stdin, stdout, stderr }) {
  try {
    const { options, words } = parseArguments(argv);

    if (options.version) {
      stdout.write(`${version}\n`);
    } else if (options.help || (words.length === 0 && stdin.isTTY)) {
      stdout.write(HELP);
    } else {
      const lines =
        words.length > 0
          ? [words.join(" ")]
          : readline.createInterface({ input: stdin, crlfDelay: Infinity });
      for await (const line of lines) {
        stdout.write(`${convert(line, options)}\n`);
      }
    }
    return 0;
  } catch (error) {
    if (error instanceof UsageError || error instanceof RangeError) {
      stderr.write(
        `chinese_pinyin: ${error.message}\nTry 'chinese_pinyin --help'.\n`,
      );
      return 1;
    }
    throw error;
  }
}

function convert(text, options) {
  if (options.slug) {
    return pinyin.slugify(text);
  }
  if (options.firstLetters) {
    return pinyin.firstLetters(text);
  }
  return pinyin(text, options);
}

// Written by hand because util.parseArgs is missing from the oldest supported Node.js versions.
function parseArguments(argv) {
  const options = {};
  const words = [];
  const rest = [...argv];

  while (rest.length > 0) {
    const argument = rest.shift();
    const [, flag, inlineValue] = /^(--[^=]+)=(.*)$/s.exec(argument) || [
      null,
      argument,
    ];
    const name = FLAGS.get(flag);

    if (argument === "--") {
      words.push(...rest.splice(0));
    } else if (FLAGS_WITH_VALUE.has(name)) {
      const value = inlineValue === undefined ? rest.shift() : inlineValue;
      if (value === undefined) {
        throw new UsageError(`${flag} needs a value`);
      }
      options[name] = value;
    } else if (name !== undefined && inlineValue === undefined) {
      options[name] = true;
    } else if (/^-./.test(argument)) {
      throw new UsageError(`Unknown option ${argument}`);
    } else {
      words.push(argument);
    }
  }

  return { options, words };
}

module.exports = { run };
