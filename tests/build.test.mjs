import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

// HOME and the data folder point at a throwaway directory, so a build can never touch real progress.
function build(flag) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "jee-build-"));
  execFileSync(process.execPath, ["build.mjs", flag], { cwd: ROOT, env: { ...process.env, HOME: home, JEE_SPRINT_HOME: home }, stdio: "pipe" });
  const left = fs.readdirSync(home);
  fs.rmSync(home, { recursive: true, force: true });
  return left;
}

test("the demo build is a single page that needs no data folder", () => {
  assert.deepEqual(build("--demo"), [], "a demo build must not create a config or data file");
  const html = read("dist/demo/index.html");
  assert.match(html, /"platform":"demo"/);
  assert.match(html, /"token":""/);
  assert.match(html, /function demoState\(/);
  new Function(html.slice(html.indexOf("<script>") + 8, html.lastIndexOf("</script>"))); // syntax check
});

test("sample data is only shipped in the demo", () => {
  build("--friend");
  assert.doesNotMatch(read("dist/friend/mac-web/index.html"), /function demoState\(/);
});

test("the page carries no personal study advice", () => {
  const page = read("src/page.html");
  for (const gone of [/Life rules/i, /id="materials"/, /href="#life"/, /href="#materials"/, /Instagram/, /your parents this timetable/i, /starting from close to zero/i]) {
    assert.doesNotMatch(page, gone);
  }
});
