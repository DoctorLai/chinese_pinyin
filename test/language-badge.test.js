import { expect, test } from "vitest";
import { createBadge } from "../scripts/language-badge.mjs";

test("shows the share of JavaScript", () => {
  expect(createBadge({ JavaScript: 2, CSS: 1 })).toMatchObject({
    schemaVersion: 1,
    label: "JavaScript",
    message: "66.7%",
  });
  expect(createBadge({ CSS: 1 }).message).toBe("0.0%");
});

test("fails without statistics instead of showing a wrong number", () => {
  expect(() => createBadge({})).toThrow("no language statistics");
});
