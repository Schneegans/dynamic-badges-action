// SPDX-FileCopyrightText: Simon Schneegans <code@simonschneegans.de>
// SPDX-License-Identifier: MIT

// These tests run index.js just like a GitHub runner would do: inputs are passed as
// INPUT_* environment variables. The gist API is replaced by a local mock server.

import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { startMockGist } from "./mock-gist.js";

const action = fileURLToPath(new URL("../index.js", import.meta.url));

async function runAction(t, inputs = {}, mockOptions = {}, extraEnv = {}) {
  const mock = await startMockGist(mockOptions);
  t.after(mock.close);

  const allInputs = {
    auth: "secret-token",
    gistID: "1234",
    filename: "test.json",
    label: "Hello",
    message: "World",
    host: mock.host,
    forceUpdate: "false",
    ...inputs,
  };

  const env = { ...extraEnv };
  for (const [name, value] of Object.entries(allInputs)) {
    env[`INPUT_${name.toUpperCase()}`] = String(value);
  }

  const { code, stdout } = await new Promise((resolve) => {
    execFile(process.execPath, [action], { env, timeout: 10000 }, (error, stdout) => {
      resolve({ code: error ? error.code : 0, stdout });
    });
  });

  const patch = mock.requests.find((request) => request.method === "PATCH");
  const content = patch && JSON.parse(patch.body).files[allInputs.filename].content;

  return { code, stdout, content, requests: mock.requests };
}

const methods = (result) => result.requests.map((request) => request.method);

test("creates a new file in the gist", async (t) => {
  const result = await runAction(t);

  assert.equal(result.code, 0, result.stdout);
  assert.deepEqual(methods(result), ["GET", "PATCH"]);
  assert.deepEqual(JSON.parse(result.content), { schemaVersion: 1, label: "Hello", message: "World" });

  for (const request of result.requests) {
    assert.equal(request.url, "/gists/1234");
    assert.equal(request.headers.authorization, "Bearer secret-token");
    assert.equal(request.headers["x-github-api-version"], "2026-03-10");
  }
});

test("passes all shields.io parameters to the JSON file", async (t) => {
  const parameters = {
    color: "orange",
    labelColor: "blue",
    isError: "true",
    namedLogo: "github",
    logoSvg: "<svg/>",
    logoColor: "white",
    logoSize: "auto",
    style: "social",
  };
  const result = await runAction(t, { ...parameters, message: "Wörld 🚀", cacheSeconds: "600" });

  assert.equal(result.code, 0, result.stdout);
  assert.deepEqual(JSON.parse(result.content), {
    schemaVersion: 1,
    label: "Hello",
    message: "Wörld 🚀",
    ...parameters,
    cacheSeconds: 600,
  });
});

test("computes the color from the color range", async (t) => {
  const range = { minColorRange: 50, maxColorRange: 90, color: "red" };
  const cases = [
    [{ valColorRange: 0 }, "hsl(0, 100%, 40%)"],
    [{ valColorRange: 70 }, "hsl(60, 100%, 40%)"],
    [{ valColorRange: 100 }, "hsl(120, 100%, 40%)"],
    [{ valColorRange: 90, invertColorRange: "true" }, "hsl(0, 100%, 40%)"],
    [{ valColorRange: 90, colorRangeSaturation: 50, colorRangeLightness: 60 }, "hsl(120, 50%, 60%)"],
  ];

  for (const [inputs, color] of cases) {
    const result = await runAction(t, { ...range, ...inputs });
    assert.equal(result.code, 0, result.stdout);
    assert.equal(JSON.parse(result.content).color, color, JSON.stringify(inputs));
  }
});

// The SVG assertions are deliberately loose, as the exact markup changes between
// versions of badge-maker.
test("renders an SVG badge in SVG mode", async (t) => {
  const result = await runAction(t, {
    filename: "test.svg",
    color: "#bf155b",
    labelColor: "#123456",
    namedLogo: "github",
  });

  assert.equal(result.code, 0, result.stdout);
  assert.match(result.content, /^<svg [^]*<\/svg>$/);
  assert.match(result.content, />Hello</);
  assert.match(result.content, />World</);
  assert.match(result.content, /fill="#bf155b"/);
  assert.match(result.content, /fill="#123456"/);
});

test("supports color ranges and styles in SVG mode", async (t) => {
  const result = await runAction(t, {
    filename: "test.svg",
    style: "for-the-badge",
    valColorRange: 100,
    minColorRange: 0,
    maxColorRange: 100,
  });

  assert.equal(result.code, 0, result.stdout);
  assert.match(result.content, />WORLD</);
  assert.match(result.content, /fill="hsl\(120, 100%, 40%\)"/);
});

test("only updates the gist if the content changed", async (t) => {
  const content = JSON.stringify({ label: "Hello", message: "World", schemaVersion: 1 });
  const mockOptions = () => ({ files: { "test.json": { content } } });

  const unchanged = await runAction(t, {}, mockOptions());
  assert.equal(unchanged.code, 0, unchanged.stdout);
  assert.deepEqual(methods(unchanged), ["GET"]);

  const changed = await runAction(t, { message: "Moon" }, mockOptions());
  assert.equal(changed.code, 0, changed.stdout);
  assert.deepEqual(methods(changed), ["GET", "PATCH"]);
});

test("does not read the gist if forceUpdate is set", async (t) => {
  const result = await runAction(t, { forceUpdate: "true" });

  assert.equal(result.code, 0, result.stdout);
  assert.deepEqual(methods(result), ["PATCH"]);
});

test("logs inputs and requests if ACTIONS_RUNNER_DEBUG is set", async (t) => {
  const result = await runAction(t, { message: "World\n::error::injected" }, {}, { ACTIONS_RUNNER_DEBUG: "True" });

  assert.equal(result.code, 0, result.stdout);
  assert.match(result.stdout, /^\[debug\] Input auth: \*\*\*$/m);
  assert.match(result.stdout, /^\[debug\] Input message: "World\\n::error::injected"$/m);
  assert.match(result.stdout, /^\[debug\] Request: GET http:.*\/gists\/1234$/m);
  assert.match(result.stdout, /^\[debug\] Request: PATCH http:.*\/gists\/1234$/m);
  assert.match(result.stdout, /^\[debug\] Request headers: .*"authorization":"\*\*\*"/m);
  assert.match(result.stdout, /^\[debug\] Request body: \{"files":/m);
  assert.doesNotMatch(result.stdout, /^::error::/m);
  assert.doesNotMatch(result.stdout, /secret-token/);
});

test("only emits debug commands if ACTIONS_RUNNER_DEBUG is not set", async (t) => {
  const result = await runAction(t);

  assert.equal(result.code, 0, result.stdout);
  assert.match(result.stdout, /^::debug::Input message: "World"$/m);
  assert.match(result.stdout, /^::debug::Request: PATCH /m);
  assert.doesNotMatch(result.stdout, /^\[debug\]/m);
  assert.doesNotMatch(result.stdout, /secret-token/);
});

test("fails without an auth token", async (t) => {
  const result = await runAction(t, { auth: "" });

  assert.equal(result.code, 1);
  assert.match(result.stdout, /::error::Missing auth secret/);
  assert.deepEqual(result.requests, []);
});

test("fails if the gist cannot be read or written", async (t) => {
  const read = await runAction(t, {}, { getStatus: 404 });
  assert.equal(read.code, 1);
  assert.match(read.stdout, /::error::Failed to get gist: 404/);
  assert.deepEqual(methods(read), ["GET"]);

  const write = await runAction(t, {}, { patchStatus: 500 });
  assert.equal(write.code, 1);
  assert.match(write.stdout, /::error::Failed to update gist, response status code: 500/);
});
