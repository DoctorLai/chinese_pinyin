// Turns GitHub's language statistics, for example {"JavaScript": 9000, "CSS": 1000}, from
// standard input into a badge. See https://shields.io/badges/endpoint-badge.
import { json } from "node:stream/consumers";
import { fileURLToPath } from "node:url";

export function createBadge(languages) {
  const total = Object.values(languages).reduce((sum, size) => sum + size, 0);
  if (total === 0) {
    throw new Error("GitHub has no language statistics for this repository");
  }

  const share = (100 * (languages.JavaScript ?? 0)) / total;
  return {
    schemaVersion: 1,
    label: "JavaScript",
    message: `${share.toFixed(1)}%`,
    color: "f1e05a",
    namedLogo: "javascript",
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(JSON.stringify(createBadge(await json(process.stdin)), null, 2));
}
