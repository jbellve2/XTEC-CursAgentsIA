# Function Calling Project (server version)

This is the version where a Node.js server calls the model through an OpenAI-compatible endpoint (the course proxy or Ollama). The version where the model runs inside the browser is in `projectePaint`.

Node.js and Express server with a web UI on port 3000. The app converts natural-language drawing requests into OpenAI-compatible function calls.

Write the requests in English: small local models handle them more reliably, and the web UI says so. Colors are CSS color names in English or hexadecimal values. When a request gives no position or size, the model leaves those arguments out and the server chooses valid random values.

## Development

```bash
cd projectePaintOld
cp server/settings.env.example server/settings.env   # Windows: Copy-Item server\settings.env.example server\settings.env
npm install
npm run dev
```

`server/settings.env` holds your API key and is in `.gitignore`: never commit it.

Open `http://localhost:3000`.

## Production With PM2

```bash
npm run pm2start
npm run pm2logs
npm run pm2restart
npm run pm2stop
```

## Configuration

Edit `server/settings.env`:

```env
PORT=3000
OPENAI_TIMEOUT_MS=900000
MAX_TOKENS=2500
TEMPERATURE=0
REASONING_EFFORT="low"

# IETI agents (course proxy)
# OPENAI_BASE_URL="https://agents.ieti.site/v1/chat/completions"
# OPENAI_MODEL="active-model"
# OPENAI_API_KEY="your-api-key-here"

# Local Ollama
OPENAI_BASE_URL="http://127.0.0.1:11434/v1/chat/completions"
OPENAI_MODEL="lfm3:1.7b-q4_K_M"
OPENAI_API_KEY=""
```

The settings follow the same structure as the command-line tool of session 04 (`app/`): `OPENAI_BASE_URL` points to the chat completions endpoint and `OPENAI_MODEL` selects the model. `OPENAI_API_KEY` is optional; leave it empty for local providers such as Ollama.

`REASONING_EFFORT="low"` keeps the reasoning of thinking models on; it is also the default when the line is missing. Use `"none"` to turn it off. `"medium"` and `"high"` are rejected by the course proxy.

With local Ollama the reasoning makes a request take up to a minute. Use `REASONING_EFFORT="none"` for fast answers.

A request stops after 8 model calls and returns what was drawn so far.

The server draws only what the model asks for through function calls: it does not read the request itself. If the model calls no function, nothing is drawn and the conversation shows the model's answer.

The request uses `tool_choice: "auto"`, so the model decides whether to call a function. Forcing a call with `"required"` made one model send a first call with few arguments and then the complete one, and the shape was drawn twice.

## Test Prompts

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

If a request omits coordinates, sizes, or stroke widths, the model leaves those arguments out and the server fills them with random valid numbers inside the canvas range.

The function definitions in `server/tools.js` are short on purpose: all of them are sent to the model on every request. The rules shared by every parameter (omit unknown numbers, CSS colors in English) are written once, in the system message of `server/app.js`.
