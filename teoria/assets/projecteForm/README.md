# Function Calling Form

Node.js and Express server with a web UI on port 3001. The teacher writes what happened in free text and the model fills an incident form with OpenAI-compatible function calls.

It shows a use of function calling that the other examples do not cover: **extracting structured data from text**. The model never writes the form. It asks for `fill_incident_form` with five arguments, and the server validates every one before accepting them.

The form also works the traditional way, without the model: choose the student, the date, the type and the severity, write the description and press **Add to list**. Use it first to show what the application does, and then let the model fill the same form from a sentence.

## Development

```bash
cd projecteForm
cp server/settings.env.example server/settings.env   # Windows: Copy-Item server\settings.env.example server\settings.env
npm install
npm run dev
```

`server/settings.env` may hold your API key and is in `.gitignore`: never commit it.

Open `http://localhost:3001` and write the requests in English.

## Configuration

Edit `server/settings.env`. To change between the course proxy and local Ollama, comment the three lines of one block and uncomment the three lines of the other:

```env
PORT=3001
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

`OPENAI_BASE_URL` is the complete endpoint: it must end with `/v1/chat/completions`.

`REASONING_EFFORT="low"` keeps the reasoning of thinking models on; it is also the default when the line is missing. Use `"none"` to turn it off. `"medium"` and `"high"` are rejected by the course proxy.

With local Ollama the reasoning makes a request take up to two minutes. Use `REASONING_EFFORT="none"` for fast answers.

## Functions

| Function | What it does |
|---|---|
| `get_student_by_name({ name })` | Returns the student. Accents and capital letters do not matter |
| `fill_incident_form({ studentId, date, type, severity, description })` | Fills the whole form if every field is valid |
| `update_form_field({ field, value })` | Changes one field of a form that is already filled |
| `clear_form()` | Empties the form |
| `add_to_list()` | Saves the filled form in the list, like the **Add to list** button |

Validation rules, all in `server/tools.js`:

- `studentId`: the integer id of a student in `server/data/students.json`.
- `date`: `YYYY-MM-DD`, a real calendar date, never in the future.
- `type`: `late`, `absence`, `behaviour`, `missing_material` or `other`.
- `severity`: `low`, `medium` or `high`.
- `description`: a non-empty string of at most 200 characters.

The functions never throw. An invalid call returns `{ error, invalidFields, nextStep }` and goes back to the model as a `tool` message. `nextStep` tells the model whether it can fix the call itself or has to ask the teacher.

## Saved incidents

When the five fields are filled, by hand or by the model, the **Add to list** button saves the form and empties it for the next incident. The list is shown under the form, newest first, and **Clear list** deletes it.

- The list is stored in `data/incidents.json`, so it is still there after the server restarts. The file is in `.gitignore`.
- It is outside `server/` on purpose: `npm run dev` restarts the server when a file in `server/` changes.
- The button and the `add_to_list` function do the same thing. The server validates the form again before it saves it, with the same rules, because it arrives from the browser.
- The model can fill and save in one request ("... Add it to the list."): it calls `get_student_by_name`, `fill_incident_form` and `add_to_list` one after the other.
- Whether to save is the model's decision: the system message and the result of `fill_incident_form` tell it to call `add_to_list` only when the teacher asks. With `REASONING_EFFORT="none"` the small local model ignores this and saves every incident it fills; with reasoning on it does not.

## Stopping a request

While a request is running, the **Send** button becomes **Stop**. The page closes the connection, and the server then stops its loop and its request to the model. A function that had already run is not undone.

## What to look at

- **The page**: each function call appears in the conversation with its arguments and `Accepted` or `Rejected`. Rejected fields are marked in the form with the reason.
- **The terminal**: the same loop as the command-line tool of session 04 (`REQUEST SENT TO MODEL`, `TOOL CALL DETECTED`, `FUNCTION EXECUTED`, `TOOL RESULT SENT BACK TO MODEL`, `FINAL MODEL RESPONSE`).
- **Today's date**: the system message is built on every request with the current date, so the model can turn "yesterday" or "last Friday" into a real date.
- **The form is not server state**: the browser keeps the form and sends it back with each request, with the changes made by hand. Only the saved list lives in the server.
- **The same validation for both**: a form filled by hand is checked by the server when it is added to the list, with the rules the model has to pass. Try a date in the future.

## Test prompts

See [testPrompts.md](testPrompts.md).
