# Function Calling Canvas

A web page that converts natural-language drawing requests into function calls. The function calling loop and the drawing functions run **in the browser**. You choose where the model is:

- **In this browser**: the model runs inside the page with WebGPU. No model server, no Ollama, no API key.
- **Through the server**: the page sends `messages` and `tools` to `server.js`, which relays the request to a remote model (the course proxy or Ollama) and adds the key.

## Run

```bash
cd projectePaint
npm run dev
```

Open `http://localhost:3000` in a recent Chrome or Edge. `npm install` is not needed: `server.js` has no dependencies.

### In this browser

Press **Load model**.

- The first time, the browser downloads the model weights (about 1.1 GB) and shows a progress bar. Then it loads them into memory (step 2 of 2), and the panel shows **Model available** when everything is ready.
- The weights stay in the browser cache. **Delete model** asks for confirmation and frees that space; the next load downloads them again.
- The browser needs WebGPU, and the page must be served over `http://localhost` or HTTPS.

### Through the server

```bash
cp settings.env.example settings.env
```

On Windows: `Copy-Item settings.env.example settings.env`. Write your key in `OPENAI_API_KEY`, or switch to the Ollama block, and start `npm run dev` again. `settings.env` is ignored by git.

The server is only a relay: it fixes the provider's URL, the model name and the key, and returns the provider's answer as it comes. It never runs a function.

## Use

Write the requests in English: small models handle them more reliably. Colors are CSS color names in English or hexadecimal values. When a request gives no position or size, the page chooses valid random values.

While a request is running, the **Send** button becomes **Stop**. What was already drawn stays on the canvas.

You can change the model in the middle of a conversation, to compare how a small model and a large one answer the same request.

## Files

| File | What it does |
| --- | --- |
| `public/llm.js` | `callModel` receives `messages` and returns the assistant message, with `tool_calls`. It has one path for each model source. Also `loadModel`, `deleteModel` and `stopModel` |
| `public/tools.js` | `TOOL_DEFINITIONS`, what the model sees of the functions, and `executeTool`, which validates the arguments |
| `public/app.js` | The system message, `runConversation` (the function calling loop) and the drawing code |
| `server.js` | Sends the files of `public/` and relays `/api/chat` to the remote model |

The loop in `app.js` does not know where the model is: both paths of `callModel` have the contract of a chat completions request. The model inside the browser writes each call as text (`<tool_call><function=...>`), and `llm.js` converts it to the `tool_calls` format.

Each step is logged in the browser console: `REQUEST SENT TO MODEL`, `MODEL TEXT` (browser model only), `MODEL RESPONSE` and `FUNCTION EXECUTED`.

A request stops after 8 model calls and keeps what was drawn so far.

## Model and library

- Library: [Transformers.js](https://huggingface.co/docs/transformers.js) 4.3.2 (Apache-2.0), loaded from a CDN by `public/llm.js`.
- Model in the browser: [`onnx-community/LFM3-1.7B-ONNX`](https://huggingface.co/onnx-community/LFM3-1.7B-ONNX), 4-bit weights (`q4f16`), by Liquid AI under the [LFM Open License v1.0](https://huggingface.co/onnx-community/LFM3-1.7B-ONNX/blob/main/LICENSE). The weights are not in this repository: the browser downloads them from Hugging Face.

To use another model in the browser, change `MODEL_ID` and `MODEL_DTYPE` in `public/llm.js`. A different model family writes its calls in a different text format, so `parseModelText` must be adapted too.

## Test prompts

```text
draw a green line from 50,75 to 200,300
draw a circle at the center of the drawing with orange fill and purple stroke of 2.5 pixels
draw a rectangle with blue fill and yellow stroke of 6 pixels
draw a red square
draw an oval with pink fill and black outline
draw a star with yellow fill and purple outline
change the canvas background to gray
clear the canvas
```
