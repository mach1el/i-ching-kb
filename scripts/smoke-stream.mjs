/**
 * Streaming transport through the frontend proxy, using a stand-in backend (no
 * model credentials needed).
 *
 *   node smoke-stream.mjs serve           # the stand-in, on :8000
 *   node smoke-stream.mjs check <base>    # the client, through the frontend
 *
 * The stand-in prints "client-aborted" if the proxy propagates a cancellation.
 */
import { createServer, request } from "node:http";

const [mode, base] = process.argv.slice(2);

if (mode === "serve") {
  createServer((req, res) => {
    req.resume();
    res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
    res.write("first\n".padEnd(2048, "."));
    const timer = setTimeout(() => res.end("last\n"), 6_000);
    res.on("close", () => {
      clearTimeout(timer);
      if (!res.writableFinished) console.log("client-aborted");
    });
  }).listen(8000, "0.0.0.0", () => console.log("stand-in listening"));
} else {
  const started = Date.now();
  const call = request(new URL("/api/interpret", base), { method: "POST", headers: { "content-type": "application/json", "accept-encoding": "gzip" } }, (response) => {
    if (response.statusCode !== 200) fail(`status ${response.statusCode}`);
    if (response.headers["content-encoding"]) fail("stream was compressed");
    response.once("data", (chunk) => {
      const waited = Date.now() - started;
      if (!chunk.toString().startsWith("first")) fail("unexpected first chunk");
      if (waited > 4_000) fail(`first chunk took ${waited} ms: the proxy buffered the response`);
      console.log(`OK first chunk after ${waited} ms; cancelling`);
      call.destroy();
      setTimeout(() => process.exit(0), 500);
    });
  });
  call.on("error", (error) => fail(error.message));
  call.end("{}");
}

function fail(reason) {
  console.error(`FAILED streaming check: ${reason}`);
  process.exit(1);
}
