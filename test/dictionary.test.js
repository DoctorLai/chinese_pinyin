import { expect, test } from "vitest";
import source from "../data/pinyin.js";

const lines = source.split("\n").filter((line) => line !== "");

test("every line holds a character and its readings", () => {
  const invalid = lines.filter(
    (line) => !/^\P{ASCII}[a-z]+[1-5](,[a-z]+[1-5])*$/u.test(line),
  );
  expect(invalid).toEqual([]);
});

test("no character appears twice", () => {
  const characters = lines.map(([character]) => character);
  const repeated = characters.filter(
    (character, index) => characters.indexOf(character) !== index,
  );
  expect(repeated).toEqual([]);
});
