# Function Calling Canvas (model in the browser)

A web page that converts natural-language drawing requests into function calls. The model runs **inside the browser** with WebGPU: there is no model server, no Ollama, no API key and no `settings.env`.

The version where a Node.js server calls a remote or Ollama model is in `projectePaintOld`.

## Run

```bash
cd projectePaint
npm run dev
```

Open `http://localhost:3000` in a browser with WebGPU (a recent Chrome or Edge) and press **Load model**.

- `npm install` is not needed: `server.js` is a static file server with no dependencies.
- The first time, the browser downloads the model weights (about 1.1 GB) and shows a progress bar. Then it loads them into memory (step 2 of 2), and the panel shows **Model available** when everything is ready. After that they stay in the browser cache. **Delete model** asks for confirmation and frees that space; the next load downloads them again.
- The page must be served over `http://localhost` or HTTPS; opening `index.html` as a file does not work.

Write the requests in English: small models handle them more reliably. Colors are CSS color names in English or hexadecimal values. When a request gives no position or size, the page chooses valid random values.

## Files

| File | What it does |
| --- | --- |
| `public/llm.js` | `loadModel` downloads and starts the model, `deleteModel` removes it; `callModel` receives `messages` and returns the assistant message, with `tool_calls` |
| `public/tools.js` | `TOOL_DEFINITIONS`, what the model sees of the functions, and `executeTool`, which validates the arguments |
| `public/app.js` | The system message, `runConversation` (the function calling loop) and the drawing code |
| `server.js` | Sends the files of `public/`. It never talks to the model |

`callModel` has the same contract as a chat completions request, so the loop in `app.js` is the same loop a server would run. The model writes each call as text (`<tool_call><function=...>`), and `llm.js` converts it to the `tool_calls` format.

Each step is logged in the browser console: `REQUEST SENT TO MODEL`, `MODEL TEXT`, `MODEL RESPONSE` and `FUNCTION EXECUTED`.

A request stops after 8 model calls and keeps what was drawn so far.

## Model and library

- Library: [Transformers.js](https://huggingface.co/docs/transformers.js) 4.3.2 (Apache-2.0), loaded from a CDN by `public/llm.js`.
- Model: [`onnx-community/LFM3-1.7B-ONNX`](https://huggingface.co/onnx-community/LFM3-1.7B-ONNX), 4-bit weights (`q4f16`), by Liquid AI under the [LFM Open License v1.0](https://huggingface.co/onnx-community/LFM3-1.7B-ONNX/blob/main/LICENSE). The weights are not in this repository: the browser downloads them from Hugging Face.

To use another model, change `MODEL_ID` and `MODEL_DTYPE` in `public/llm.js`. A different model family writes its calls in a different text format, so `parseModelText` must be adapted too.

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
