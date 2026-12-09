// Sends the page and, when the page asks for it, relays its requests to a remote model.
// The loop and the functions run in the browser: this server never executes a function.
// No dependencies, so "npm install" is not needed.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};
const MAX_BODY_BYTES = 1024 * 1024;

loadEnvSettings();
const PORT = Number(process.env.PORT || 3000);

// Reads settings.env, if it exists, and stores each VARIABLE=value in process.env.
// Without the file the page still works with the model inside the browser.
function loadEnvSettings() {
  const envPath = path.join(ROOT_DIR, "settings.env");
  if (!fs.existsSync(envPath)) return;

  for (const line of fs.readFileSync(envPath, "utf-8").split("\n")) {
    const trimmed = line.trim();
    const equalIndex = trimmed.indexOf("=");
    if (!trimmed || trimmed.startsWith("#") || equalIndex === -1) continue;

    const key = trimmed.slice(0, equalIndex).trim();
    // A PORT given on the command line wins over the file.
    if (key === "PORT" && process.env.PORT) continue;
    process.env[key] = trimmed.slice(equalIndex + 1).trim().replace(/^["']|["']$/g, "");
  }
}

function isRemoteModelConfigured() {
  return Boolean(process.env.OPENAI_BASE_URL && process.env.OPENAI_MODEL);
}

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > MAX_BODY_BYTES) reject(new Error("Request too large"));
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

// The relay: takes messages and tools from the page, adds what must stay on the server
// (the provider's URL, the model name and the key) and returns the provider's answer as it comes.
async function relayChat(req, res) {
  if (!isRemoteModelConfigured()) {
    sendJson(res, 503, { error: "The server has no settings.env: copy settings.env.example and restart it." });
    return;
  }

  let messages;
  let tools;
  try {
    ({ messages, tools } = JSON.parse(await readBody(req)));
  } catch {
    sendJson(res, 400, { error: "Invalid JSON body" });
    return;
  }

  // The request body, in OpenAI chat completions format.
  const body = {
    model: process.env.OPENAI_MODEL,
    messages,
    tools,
    tool_choice: "auto",
    temperature: Number(process.env.TEMPERATURE || 0),
    max_tokens: Number(process.env.MAX_TOKENS || 2500),
  };
  if (process.env.REASONING_EFFORT) body.reasoning_effort = process.env.REASONING_EFFORT;

  const headers = { "Content-Type": "application/json" };
  // The key is sent only when there is one: a local Ollama does not need it.
  if (process.env.OPENAI_API_KEY) headers.Authorization = `Bearer ${process.env.OPENAI_API_KEY}`;

  console.log("REQUEST RELAYED TO", process.env.OPENAI_MODEL);

  // If the page stops the request, the connection closes: stop the remote request too.
  const controller = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) controller.abort();
  });

  try {
    const response = await fetch(process.env.OPENAI_BASE_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const text = await response.text();
    console.log("MODEL ANSWERED", response.status);
    res.writeHead(response.status, { "Content-Type": "application/json; charset=utf-8" });
    res.end(text);
  } catch (error) {
    if (controller.signal.aborted) {
      console.log("REQUEST STOPPED BY THE PAGE");
      return;
    }
    sendJson(res, 502, { error: `The model could not be reached: ${error.message}` });
  }
}

function sendFile(urlPath, res) {
  const filePath = path.join(PUBLIC_DIR, urlPath === "/" ? "index.html" : urlPath);

  // Never serve a file outside public/.
  if (!filePath.startsWith(PUBLIC_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
    return;
  }

  res.writeHead(200, { "Content-Type": CONTENT_TYPES[path.extname(filePath)] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
}

http
  .createServer((req, res) => {
    const urlPath = new URL(req.url, "http://localhost").pathname;

    if (req.method === "POST" && urlPath === "/api/chat") {
      relayChat(req, res);
    } else if (urlPath === "/api/model") {
      // The page asks which remote model there is; the key never leaves the server.
      sendJson(res, 200, { model: isRemoteModelConfigured() ? process.env.OPENAI_MODEL : null });
    } else {
      sendFile(urlPath, res);
    }
  })
  .listen(PORT, () => {
    console.log(`Page available at http://localhost:${PORT}`);
    console.log(isRemoteModelConfigured()
      ? `Remote model for "Through the server": ${process.env.OPENAI_MODEL}`
      : "No settings.env: only the model inside the browser is available.");
  });
