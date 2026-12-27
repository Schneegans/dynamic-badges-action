// SPDX-FileCopyrightText: Simon Schneegans <code@simonschneegans.de>
// SPDX-License-Identifier: MIT

// A tiny stand-in for the gist API. It keeps the files in memory and records all requests.

import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

export async function startMockGist({ files = {}, getStatus = 200, patchStatus = 200, port = 0 } = {}) {
  const requests = [];

  const server = createServer(async (request, response) => {
    let body = "";
    for await (const chunk of request.setEncoding("utf8")) {
      body += chunk;
    }

    const { method, url, headers } = request;

    // The request log is not part of the gist API. It is used by the CI workflow.
    if (url === "/requests") {
      response.end(JSON.stringify(requests));
      return;
    }

    requests.push({ method, url, headers, body });

    const status = method === "PATCH" ? patchStatus : getStatus;
    if (method === "PATCH" && status === 200) {
      Object.assign(files, JSON.parse(body).files);
    }

    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ files }));
  });

  await new Promise((resolve) => server.listen(port, "127.0.0.1", resolve));

  return {
    host: `http://127.0.0.1:${server.address().port}/gists/`,
    requests,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

// Run as a standalone server with "node test/mock-gist.js <port>".
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const mock = await startMockGist({ port: Number(process.argv[2]) });
  console.log(`Listening on ${mock.host}`);
}
