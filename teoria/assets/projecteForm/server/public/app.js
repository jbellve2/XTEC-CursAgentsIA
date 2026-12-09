const messagesEl = document.querySelector("#messages");
const chatForm = document.querySelector("#chat-form");
const input = document.querySelector("#prompt-input");
const sendButton = document.querySelector("#send-button");
const clearButton = document.querySelector("#clear-button");
const modelStatus = document.querySelector("#model-status");
const formStatus = document.querySelector("#form-status");
const allowedValues = document.querySelector("#allowed-values");
const studentsList = document.querySelector("#students-list");
const addButton = document.querySelector("#add-button");
const clearListButton = document.querySelector("#clear-list-button");
const incidentsList = document.querySelector("#incidents-list");
const incidentsEmpty = document.querySelector("#incidents-empty");
const incidentsCount = document.querySelector("#incidents-count");

const FIELD_INPUTS = {
  studentId: document.querySelector("#field-student"),
  date: document.querySelector("#field-date"),
  type: document.querySelector("#field-type"),
  severity: document.querySelector("#field-severity"),
  description: document.querySelector("#field-description"),
};

const MAX_CHAT_ITEMS = 25;
const MAX_HISTORY_MESSAGES = 10;
const history = [];
let currentForm = null;
let isConfigured = true;
let students = [];

// The traditional way: the teacher fills the fields by hand. Every change updates the
// form that is sent to the server, so the AI and the teacher work on the same data.
for (const fieldInput of Object.values(FIELD_INPUTS)) {
  fieldInput.addEventListener("input", () => {
    currentForm = readForm();
    showFieldErrors([]);
    showFormStatus(currentForm ? "edited" : "empty");
    addButton.disabled = !isComplete(currentForm);
  });
}

loadSettings();
loadIncidents();
addMessage("assistant", "Describe an incident in English and I will fill the form with function calls.");

// Sends the text and the current form to the server, and shows what the model returns.
// True while a request is running: the Send button then works as Stop.
let isBusy = false;
let abortController = null;

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (isBusy) {
    // Closing the connection makes the server stop its loop and its request to the model.
    abortController.abort();
    return;
  }

  const message = input.value.trim();
  if (!message) return;

  input.value = "";
  addMessage("user", message);
  setBusy(true);
  const waitingIndicator = addWaitingIndicator();

  try {
    abortController = new AbortController();
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history: history.slice(-MAX_HISTORY_MESSAGES), form: currentForm }),
      signal: abortController.signal,
    });

    const payload = await readJsonResponse(response);
    waitingIndicator.remove();
    if (!response.ok) {
      throw new Error(payload.error || "The request failed.");
    }

    addToolCallTrace(payload.toolCalls || []);
    renderForm(payload.form, payload.invalidFields || [], payload.rejectedValues);
    if (payload.incidents) {
      renderIncidents(payload.incidents);
    }

    const reply = payload.reply || "Done.";
    addMessage("assistant", reply);
    history.push({ role: "user", content: message }, { role: "assistant", content: reply });
  } catch (error) {
    if (error.name === "AbortError") {
      // The stopped request is not added to the history and the form stays as it was.
      addMessage("assistant", "Stopped.");
    } else {
      addMessage("error", error.message);
    }
  } finally {
    waitingIndicator.remove();
    setBusy(false);
    input.focus();
  }
});

clearButton.addEventListener("click", () => {
  renderForm(null, []);
  history.length = 0;
  addMessage("assistant", "Form cleared.");
});

// Saves the accepted form in the server's list and empties the form for the next incident.
addButton.addEventListener("click", async () => {
  if (!currentForm) return;
  addButton.disabled = true;

  try {
    const response = await fetch("/api/incidents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ form: currentForm }),
    });
    const payload = await readJsonResponse(response);
    if (!response.ok) {
      // The server validates a form filled by hand with the same rules as one filled by the AI.
      if (payload.invalidFields) {
        showFieldErrors(payload.invalidFields, currentForm);
        showFormStatus("rejected");
      }
      throw new Error(payload.error || "The incident could not be saved.");
    }

    renderIncidents(payload.incidents);
    renderForm(null, []);
    history.length = 0;
    addMessage("assistant", `Incident added to the list (${payload.incidents.length} saved).`);
  } catch (error) {
    addMessage("error", error.message);
    addButton.disabled = !isComplete(currentForm);
  }
});

clearListButton.addEventListener("click", async () => {
  if (!window.confirm("Delete all the saved incidents?")) return;

  try {
    const response = await fetch("/api/incidents", { method: "DELETE" });
    const payload = await readJsonResponse(response);
    if (!response.ok) {
      throw new Error(payload.error || "The list could not be cleared.");
    }
    renderIncidents(payload.incidents);
    addMessage("assistant", "List cleared.");
  } catch (error) {
    addMessage("error", error.message);
  }
});

async function loadIncidents() {
  try {
    const response = await fetch("/api/incidents");
    const payload = await readJsonResponse(response);
    renderIncidents(payload.incidents || []);
  } catch {
    addMessage("error", "The saved incidents could not be loaded.");
  }
}

function renderIncidents(incidents) {
  incidentsCount.textContent = String(incidents.length);
  incidentsEmpty.hidden = incidents.length > 0;
  clearListButton.disabled = incidents.length === 0;

  // Newest first, so the incident just added is visible without scrolling.
  incidentsList.replaceChildren(
    ...[...incidents].reverse().map((incident) => {
      const item = document.createElement("li");

      const summary = document.createElement("div");
      summary.className = "incident-summary";
      summary.textContent = `${incident.date} · ${incident.studentName} (${incident.group}) · ${incident.type} · severity ${incident.severity}`;

      const description = document.createElement("div");
      description.className = "incident-description";
      description.textContent = incident.description;

      item.append(summary, description);
      return item;
    })
  );
}

// Asks for the settings and fills the selects with the allowed values.
async function loadSettings() {
  try {
    const response = await fetch("/api/settings");
    const settings = await readJsonResponse(response);

    // The form works by hand even when the model is not configured.
    allowedValues.textContent =
      `Allowed types: ${settings.incidentTypes.join(", ")}. Allowed severities: ${settings.severities.join(", ")}. ` +
      "The date cannot be in the future.";
    students = settings.students || [];
    renderStudents(students);
    fillSelect(FIELD_INPUTS.studentId, students.map((student) => [student.id, `${student.name} (${student.group})`]));
    fillSelect(FIELD_INPUTS.type, settings.incidentTypes.map((type) => [type, type]));
    fillSelect(FIELD_INPUTS.severity, settings.severities.map((severity) => [severity, severity]));

    if (!settings.configured) {
      disableChat("Configuration missing");
      addMessage("error", `Missing configuration: ${settings.missing.join(", ")}. Create or edit server/settings.env.`);
      return;
    }

    modelStatus.textContent = `${settings.model} - ${settings.baseUrl}`;
  } catch {
    disableChat("Configuration unavailable");
    addMessage("error", "Configuration unavailable. The server could not return /api/settings.");
  }
}

function renderStudents(students) {
  studentsList.replaceChildren(
    ...students.map((student) => {
      const item = document.createElement("li");
      item.textContent = `${student.name} (${student.group})`;
      return item;
    })
  );
}

function disableChat(statusText) {
  isConfigured = false;
  input.disabled = true;
  sendButton.disabled = true;
  modelStatus.textContent = statusText;
}

async function readJsonResponse(response) {
  const text = await response.text();
  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    return { error: `Server returned ${response.status}: ${text}` };
  }
}

// Shows the form the server accepted. After a rejection the accepted form stays,
// and each invalid field shows the refused value and the reason.
function renderForm(form, invalidFields, rejectedValues = null) {
  currentForm = form || null;

  FIELD_INPUTS.studentId.value = form?.studentId ?? "";
  FIELD_INPUTS.date.value = form?.date ?? "";
  FIELD_INPUTS.type.value = form?.type ?? "";
  FIELD_INPUTS.severity.value = form?.severity ?? "";
  FIELD_INPUTS.description.value = form?.description ?? "";

  showFieldErrors(invalidFields, rejectedValues);
  addButton.disabled = !isComplete(currentForm) || invalidFields.length > 0;

  if (invalidFields.length > 0) {
    showFormStatus("rejected");
  } else {
    showFormStatus(form ? "accepted" : "empty");
  }
}

// Reads the fields the teacher sees. Returns null when all of them are empty.
function readForm() {
  const student = students.find((item) => String(item.id) === FIELD_INPUTS.studentId.value);
  const form = {
    studentId: student?.id,
    studentName: student?.name,
    group: student?.group,
    date: FIELD_INPUTS.date.value,
    type: FIELD_INPUTS.type.value,
    severity: FIELD_INPUTS.severity.value,
    description: FIELD_INPUTS.description.value,
  };
  const isEmpty = !student && !form.date && !form.type && !form.severity && !form.description.trim();
  return isEmpty ? null : form;
}

// The "Add to list" button is enabled only when the five fields are filled.
function isComplete(form) {
  return Boolean(form && form.studentId && form.date && form.type && form.severity && form.description.trim());
}

// Marks the rejected fields, with the value and the reason.
function showFieldErrors(invalidFields, rejectedValues = null) {
  for (const fieldEl of document.querySelectorAll(".field")) {
    const field = fieldEl.dataset.field;
    const problem = invalidFields.find((item) => item.field === field);
    const errorEl = fieldEl.querySelector(".field-error");
    fieldEl.classList.toggle("invalid", Boolean(problem));
    errorEl.hidden = !problem;
    errorEl.textContent = problem ? `Rejected ${JSON.stringify(rejectedValues?.[field] ?? "")}: ${problem.message}` : "";
  }
}

const FORM_STATUS_TEXT = {
  empty: "Empty. Fill it by hand or describe the incident to the AI.",
  edited: "Edited by hand. The server validates it when you add it to the list.",
  accepted: "Filled by the AI and accepted by the server.",
  rejected: "Rejected by the server. These values did not pass validation and were not saved.",
};

function showFormStatus(status) {
  formStatus.className = "form-status";
  if (status === "accepted" || status === "rejected") {
    formStatus.classList.add(status);
  }
  formStatus.textContent = FORM_STATUS_TEXT[status];
}

// A first empty option, so a field can stay without a value.
function fillSelect(select, options) {
  select.replaceChildren(new Option("", ""), ...options.map(([value, label]) => new Option(label, value)));
}

function addMessage(role, content) {
  const item = document.createElement("div");
  item.className = `message ${role}`;
  item.textContent = content;
  messagesEl.appendChild(item);
  pruneChatItems();
  scrollMessagesToBottom();
}

// Shown while the request is at the model; the caller removes it when the answer arrives.
function addWaitingIndicator() {
  const item = document.createElement("div");
  item.className = "message assistant waiting";
  item.setAttribute("role", "status");

  const label = document.createElement("span");
  label.textContent = "Request sent to the AI. Waiting for the response";

  const dots = document.createElement("span");
  dots.className = "waiting-dots";
  dots.setAttribute("aria-hidden", "true");
  dots.append(document.createElement("i"), document.createElement("i"), document.createElement("i"));

  item.append(label, dots);
  messagesEl.appendChild(item);
  scrollMessagesToBottom();
  return item;
}

// One block per function call: name, arguments and what the server answered.
function addToolCallTrace(toolCalls) {
  if (!toolCalls.length) return;

  const panel = document.createElement("div");
  panel.className = "tool-trace";

  for (const toolCall of toolCalls) {
    const block = document.createElement("div");
    block.className = "tool-trace-block";

    const title = document.createElement("div");
    title.className = "tool-trace-title";
    title.textContent = `Function: ${toolCall.name}`;

    const code = document.createElement("pre");
    code.textContent = JSON.stringify(toolCall.arguments ?? {}, null, 2);

    const failed = Boolean(toolCall.result?.error);
    const outcome = document.createElement("div");
    outcome.className = `tool-trace-result ${failed ? "failed" : "passed"}`;
    outcome.textContent = failed ? `Rejected: ${describeError(toolCall.result)}` : "Accepted";

    block.append(title, code, outcome);
    panel.appendChild(block);
  }

  messagesEl.appendChild(panel);
  pruneChatItems();
  scrollMessagesToBottom();
}

function describeError(result) {
  if (Array.isArray(result.invalidFields) && result.invalidFields.length > 0) {
    return result.invalidFields.map((item) => `${item.field}: ${item.message}`).join("; ");
  }
  return result.error;
}

function pruneChatItems() {
  while (messagesEl.children.length > MAX_CHAT_ITEMS) {
    messagesEl.firstElementChild.remove();
  }
}

function scrollMessagesToBottom() {
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function setBusy(busy) {
  isBusy = busy;
  input.disabled = isBusy || !isConfigured;
  // While busy the button stays enabled: it stops the request.
  sendButton.disabled = !isBusy && !isConfigured;
  sendButton.textContent = isBusy ? "Stop" : "Send";
  sendButton.classList.toggle("stop", isBusy);
}
