import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { callModel, getMissingEnvVars, getModelSettings, loadEnvSettings } from "./llm.js";
import { buildDrawingReply, executeTool, formatModelToolCall } from "./tools.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

loadEnvSettings();

const settings = getModelSettings();
const app = express();

// System message: the model's role and the rules shared by all functions.
const SYSTEM_MESSAGE = `You are a drawing assistant. Draw on the canvas by calling the functions.
The canvas is 700x400 pixels. The origin (0,0) is the top-left corner and the center is x=350, y=200.
Numeric arguments are numbers. Omit every argument the user does not give: the server picks a random valid value.
Colors are CSS color names in English or hexadecimal values.
"Border", "outline" and "stroke" of N pixels mean strokeWidth=N.
If the request is not about drawing, answer briefly without calling functions.`;

// Text sent with the result of every drawing function (see runConversation).
const AFTER_DRAW = "This shape is on the canvas now. Do not call the function again for it. If the request asks for more shapes, draw them; otherwise answer with one short sentence.";

const MAX_HISTORY = 20;
// A model that keeps adding shapes must not keep the request open forever.
const MAX_MODEL_CALLS = 8;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

// Settings the page shows in its header.
app.get("/api/settings", (_req, res) => {
  const missing = getMissingEnvVars();

  res.json({
    model: settings.model,
    baseUrl: settings.baseUrl,
    configured: missing.length === 0,
    missing,
  });
});

// One chat request: builds messages, runs the loop and returns the drawing commands.
app.post("/api/chat", async (req, res, next) => {
  try {
    const userMessage = String(req.body?.message || "").trim();
    const history = Array.isArray(req.body?.history) ? req.body.history : [];

    if (!userMessage) {
      return res.status(400).json({ error: "The message cannot be empty." });
    }

    const messages = [
      { role: "system", content: SYSTEM_MESSAGE },
      ...history
        .filter((message) => ["user", "assistant"].includes(message?.role) && typeof message.content === "string")
        .slice(-MAX_HISTORY),
      { role: "user", content: userMessage },
    ];

    const { message, commands, modelToolCalls } = await runConversation(messages);
    // Used only when the model ends without any text.
    const fallbackReply = commands.length > 0 ? buildDrawingReply(commands) : "The model did not call any drawing function.";

    res.json({ reply: message.content || fallbackReply, commands, modelToolCalls });
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);

  if (error.message?.startsWith("Missing required environment variables:")) {
    return res.status(503).json({ error: error.message });
  }

  if (error.message?.startsWith("API error:")) {
    return res.status(502).json({ error: error.message });
  }

  res.status(500).json({ error: error.message || "Internal server error." });
});

app.listen(settings.port, () => {
  console.log(`Server available at http://localhost:${settings.port}`);
  console.log(`Configured model: ${settings.model} (${settings.baseUrl})`);
});

// The function calling loop: while the model asks for functions, run them and call it again.
async function runConversation(messages) {
  let conversationMessages = limitMessages(messages);
  const commands = [];
  const modelToolCalls = [];

  for (let call = 1; call <= MAX_MODEL_CALLS; call += 1) {
    const message = await callModel(conversationMessages);

    console.log("\nMODEL RESPONSE");
    console.log(message?.content || "(tool calls)", "\n");

    if (message?.tool_calls && message.tool_calls.length > 0) {
      console.log("TOOL CALL DETECTED\n");

      conversationMessages.push(message);

      // One tool message per call, with the matching tool_call_id.
      for (const toolCall of message.tool_calls) {
        const executed = executeTool(toolCall);
        modelToolCalls.push(formatModelToolCall(toolCall));
        let result = executed;

        if (executed.command) {
          commands.push(executed.command);
          // Tell the model the work is done; a bare result makes some models call again.
          result = { ok: true, drawn: executed.command, nextStep: AFTER_DRAW };
        }

        console.log("FUNCTION EXECUTED");
        console.log(`  Tool: ${toolCall.function.name}\n`);

        conversationMessages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(result),
        });
      }

      console.log("TOOL RESULT SENT BACK TO MODEL\n");
      conversationMessages = limitMessages(conversationMessages);
      continue;
    }

    console.log("FINAL MODEL RESPONSE");
    console.log(message?.content || "");
    return {
      message: message || {},
      commands,
      modelToolCalls: modelToolCalls.filter(Boolean),
    };
  }

  console.log(`STOPPED: reached the limit of ${MAX_MODEL_CALLS} model calls\n`);
  return {
    message: { content: `Stopped after ${MAX_MODEL_CALLS} model calls. This is what was drawn so far.` },
    commands,
    modelToolCalls: modelToolCalls.filter(Boolean),
  };
}

// Keeps the system message and the last MAX_HISTORY messages.
function limitMessages(messages) {
  const systemMessage = messages[0];
  const history = messages.slice(1);

  if (history.length > MAX_HISTORY) {
    return [systemMessage, ...history.slice(history.length - MAX_HISTORY)];
  }

  return messages;
}
