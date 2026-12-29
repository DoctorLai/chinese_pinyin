import { spawn } from "node:child_process";
import { once } from "node:events";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import cli from "../lib/cli.js";
import packageJson from "../package.json";

async function run(args, input = []) {
  const written = { stdout: "", stderr: "" };
  const capture = (name) => ({ write: (text) => (written[name] += text) });
  const stdin = Array.isArray(input) ? Readable.from(input) : input;

  const exitCode = await cli.run(args, {
    stdin,
    stdout: capture("stdout"),
    stderr: capture("stderr"),
  });
  return { exitCode, ...written };
}

describe("arguments", () => {
  test.each([
    [["你好", "世界"], "ni hao  shi jie\n"],
    [["-t", "mark", "--tidy", "你好，世界"], "nǐ hǎo，shì jiè\n"],
    [["--tone=number", "-s", "", "-c", "北京"], "Bei3Jing1\n"],
    [["--separator=-", "北京"], "bei-jing\n"],
    [["--slug", "你好，世界！"], "ni-hao-shi-jie\n"],
    [["--first-letters", "中国人"], "zgr\n"],
    [["--", "-t", "你好"], "-t ni hao\n"],
  ])("%j prints %j", async (args, stdout) => {
    expect(await run(args)).toEqual({ exitCode: 0, stdout, stderr: "" });
  });

  test.each([
    [["--loud", "你好"], "Unknown option --loud"],
    [["--tidy=yes", "你好"], "Unknown option --tidy=yes"],
    [["你好", "--tone"], "--tone needs a value"],
    [["--tone", "loud", "你好"], 'Unknown tone "loud"'],
  ])("%j is an error", async (args, message) => {
    const { exitCode, stdout, stderr } = await run(args);
    expect(exitCode).toBe(1);
    expect(stdout).toBe("");
    expect(stderr).toContain(message);
  });
});

describe("standard input", () => {
  test("is converted line by line", async () => {
    const { stdout } = await run(["--slug"], ["你好\r\n\n世", "界\n再见"]);
    expect(stdout).toBe("ni-hao\n\nshi-jie\nzai-jian\n");
  });

  test("prints nothing when it is empty", async () => {
    expect((await run([])).stdout).toBe("");
  });
});

test("prints the version and the help", async () => {
  expect((await run(["--version"])).stdout).toBe(`${packageJson.version}\n`);
  expect((await run(["-h"])).stdout).toMatch(/^Usage: chinese_pinyin/);
  // Without text in a terminal, there is nothing to convert.
  expect((await run([], { isTTY: true })).stdout).toMatch(/^Usage/);
});

test("stops quietly when its output is closed", async () => {
  const child = spawn(process.execPath, [
    fileURLToPath(new URL("../bin/chinese_pinyin.js", import.meta.url)),
  ]);
  let stderr = "";
  child.stderr.on("data", (chunk) => (stderr += chunk));
  // The command can exit before it has read everything.
  child.stdin.on("error", () => {});
  child.stdin.end("你好\n".repeat(200_000));

  await once(child.stdout, "data");
  child.stdout.destroy();
  const [exitCode] = await once(child, "close");

  expect({ exitCode, stderr }).toEqual({ exitCode: 0, stderr: "" });
});
