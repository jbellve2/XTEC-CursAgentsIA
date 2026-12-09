// The only place that talks to the model. Here the model is not behind a URL:
// Transformers.js downloads it once and runs it in this page with WebGPU.
import { env, pipeline } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2";
import { TOOL_DEFINITIONS } from "./tools.js";

export const MODEL_ID = "onnx-community/LFM3-1.7B-ONNX";
// 4-bit weights: about 1.1 GB, downloaded the first time and kept in the browser cache.
const MODEL_DTYPE = "q4f16";
const MAX_NEW_TOKENS = 1024;
const MIN_WEIGHTS_BYTES = 100 * 1024 * 1024;

let generator = null;

export function isWebGpuAvailable() {
  return "gpu" in navigator;
}

// Downloads (or reads from the cache) and starts the model.
// onProgress receives { loaded, total } in bytes, added up over all the files, and
// isDownloaded: true when the files are here and the model is being loaded into memory.
export async function loadModel(onProgress) {
  const files = new Map();

  generator = await pipeline("text-generation", MODEL_ID, {
    dtype: MODEL_DTYPE,
    device: "webgpu",
    progress_callback: (event) => {
      if (event.status !== "progress" || !event.total) return;
      files.set(event.file, { loaded: event.loaded, total: event.total });

      let loaded = 0;
      let total = 0;
      for (const file of files.values()) {
        loaded += file.loaded;
        total += file.total;
      }
      // The small files finish before the weights file is announced: wait for the big one.
      const isDownloaded = loaded >= total && total > MIN_WEIGHTS_BYTES;
      onProgress({ loaded, total, isDownloaded });
    },
  });
}

// True when the browser cache holds files of this model.
export async function isModelStored() {
  if (!(await caches.has(env.cacheKey))) return false;
  const cache = await caches.open(env.cacheKey);
  const requests = await cache.keys();
  return requests.some((request) => request.url.includes(MODEL_ID));
}

// Frees the GPU memory and removes the downloaded files from the browser cache.
export async function deleteModel() {
  await generator?.dispose();
  generator = null;
  await caches.delete(env.cacheKey);
}

// Same contract as a chat completions request: receives messages, returns the assistant
// message, with tool_calls when the model asks for functions.
export async function callModel(messages) {
  if (!generator) {
    throw new Error("The model is not loaded.");
  }

  console.log("REQUEST SENT TO MODEL", messages);

  // The chat template writes messages and tools as the text this model was trained on.
  const prompt = generator.tokenizer.apply_chat_template(messages.map(toTemplateMessage), {
    tools: TOOL_DEFINITIONS,
    tokenize: false,
    add_generation_prompt: true,
    enable_thinking: false,
  });

  const output = await generator(prompt, {
    max_new_tokens: MAX_NEW_TOKENS,
    do_sample: false,
    return_full_text: false,
  });

  // The model answers with plain text; parseModelText finds the calls written in it.
  console.log("MODEL TEXT", output[0].generated_text);
  const message = parseModelText(output[0].generated_text);
  console.log("MODEL RESPONSE", message);
  return message;
}

// The template wants the arguments as an object; our messages keep them as a JSON string.
function toTemplateMessage(message) {
  if (!message.tool_calls) return message;

  return {
    ...message,
    tool_calls: message.tool_calls.map((toolCall) => ({
      ...toolCall,
      function: { name: toolCall.function.name, arguments: JSON.parse(toolCall.function.arguments) },
    })),
  };
}

// The model writes each call as text:
//   <tool_call><function=draw_circle><parameter=radius>40</parameter></function></tool_call>
// This turns it into the tool_calls format of the chat completions API.
function parseModelText(text) {
  const toolCalls = [];

  for (const [, name, body] of text.matchAll(/<function=([\w-]+)>([\s\S]*?)<\/function>/g)) {
    const args = {};
    for (const [, key, value] of body.matchAll(/<parameter=([\w-]+)>([\s\S]*?)<\/parameter>/g)) {
      args[key] = value.trim();
    }

    toolCalls.push({
      id: `call_${Date.now()}_${toolCalls.length}`,
      type: "function",
      function: { name, arguments: JSON.stringify(args) },
    });
  }

  // Anything before </think> is a draft the model wrote for itself, not the answer.
  const draftEnd = text.lastIndexOf("</think>");
  const answer = draftEnd === -1 ? text : text.slice(draftEnd + "</think>".length);
  const content = answer.replace(/<tool_call>[\s\S]*?(<\/tool_call>|$)/g, "").trim();

  const message = { role: "assistant", content };
  if (toolCalls.length > 0) message.tool_calls = toolCalls;
  return message;
}
