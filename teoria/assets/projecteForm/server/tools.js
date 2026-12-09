import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DATA_PATH = fileURLToPath(new URL("./data/students.json", import.meta.url));
// Outside server/ on purpose: "npm run dev" restarts the server when a file in server/ changes.
const INCIDENTS_PATH = fileURLToPath(new URL("../data/incidents.json", import.meta.url));

export const INCIDENT_TYPES = ["late", "absence", "behaviour", "missing_material", "other"];
export const SEVERITIES = ["low", "medium", "high"];
export const FORM_FIELDS = ["studentId", "date", "type", "severity", "description"];
const MAX_DESCRIPTION_LENGTH = 200;

// The students the model can find, from server/data/students.json.
export function loadStudents() {
  return JSON.parse(readFileSync(DATA_PATH, "utf-8")).students;
}

// "Júlia", "julia" and " JULIA " must all match the same student.
function normalizeName(name) {
  return name.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

export function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// Each validator returns an error message, or null when the value is valid.
const VALIDATORS = {
  studentId(value) {
    if (!Number.isInteger(value)) return "studentId must be an integer obtained with get_student_by_name";
    if (!loadStudents().some((student) => student.id === value)) return `no student has id ${value}`;
    return null;
  },
  date(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "date must have the format YYYY-MM-DD";
    const parsed = new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) return "date is not a real calendar date";
    if (value > todayIso()) return `date cannot be in the future (today is ${todayIso()})`;
    return null;
  },
  type(value) {
    return INCIDENT_TYPES.includes(value) ? null : `type must be one of: ${INCIDENT_TYPES.join(", ")}`;
  },
  severity(value) {
    return SEVERITIES.includes(value) ? null : `severity must be one of: ${SEVERITIES.join(", ")}`;
  },
  description(value) {
    if (typeof value !== "string" || value.trim() === "") return "description must be a non-empty string";
    if (value.length > MAX_DESCRIPTION_LENGTH) return `description must have at most ${MAX_DESCRIPTION_LENGTH} characters`;
    return null;
  },
};

// Validates the five fields and returns the list of invalid ones.
function validateFields(values) {
  const invalidFields = [];
  for (const field of FORM_FIELDS) {
    const message = VALIDATORS[field](values[field]);
    if (message) invalidFields.push({ field, message });
  }
  return invalidFields;
}

// Adds the student's name and group to the form, to show them.
function withStudent(form) {
  const student = loadStudents().find((item) => item.id === form.studentId);
  return { ...form, studentName: student?.name ?? "", group: student?.group ?? "" };
}

// The saved list. It lives in a file, so it survives a server restart.
export function loadIncidents() {
  if (!existsSync(INCIDENTS_PATH)) return [];
  try {
    const incidents = JSON.parse(readFileSync(INCIDENTS_PATH, "utf-8")).incidents;
    return Array.isArray(incidents) ? incidents : [];
  } catch {
    return [];
  }
}

function saveIncidents(incidents) {
  mkdirSync(path.dirname(INCIDENTS_PATH), { recursive: true });
  writeFileSync(INCIDENTS_PATH, `${JSON.stringify({ incidents }, null, 2)}\n`);
}

// The form comes from the browser, so it is validated again before it is saved.
export function addIncident(values = {}) {
  const invalidFields = validateFields(values);
  if (invalidFields.length > 0) return { error: "invalid form", invalidFields };

  const incidents = loadIncidents();
  const incident = {
    id: incidents.reduce((highest, item) => Math.max(highest, item.id), 0) + 1,
    ...withStudent({
      studentId: values.studentId,
      date: values.date,
      type: values.type,
      severity: values.severity,
      description: values.description.trim(),
    }),
    savedAt: new Date().toISOString(),
  };
  incidents.push(incident);
  saveIncidents(incidents);
  return { incident, incidents };
}

export function clearIncidents() {
  saveIncidents([]);
  return { incidents: [] };
}

// Small models follow a tool result better when it also says what to do next.
const ASK_TEACHER = "Do not call more functions. Tell the teacher in one sentence what is wrong and ask for the right value.";
const FIX_AND_RETRY = "Fix these fields and call the function again.";
const TEACHER_ONLY_FIELDS = ["studentId", "date"];
const AFTER_FILL = "The form is filled but NOT saved. Call add_to_list only if the teacher's message asks to add or save it; otherwise answer now.";

// Picks the advice for the model: fix the call or ask the teacher.
function nextStepFor(invalidFields) {
  return invalidFields.some((item) => TEACHER_ONLY_FIELDS.includes(item.field)) ? ASK_TEACHER : FIX_AND_RETRY;
}

// The functions never throw: an invalid call returns { error } so the model can fix it.
// "state" is the form of the current request: { form, invalidFields, rejectedValues, listChanged }.

export function get_student_by_name({ name } = {}) {
  if (typeof name !== "string" || name.trim() === "") {
    return { error: "name must be a non-empty string" };
  }
  const students = loadStudents();
  const student = students.find((item) => normalizeName(item.name) === normalizeName(name));
  return student || { error: `student "${name.trim()}" not found`, knownStudents: students.map((item) => item.name), nextStep: ASK_TEACHER };
}

// Fills the whole form when the five fields pass validation.
export function fill_incident_form(args = {}, state) {
  const invalidFields = validateFields(args);
  if (invalidFields.length > 0) {
    state.invalidFields = invalidFields;
    state.rejectedValues = args;
    return { error: "invalid form", invalidFields, nextStep: nextStepFor(invalidFields) };
  }
  state.form = withStudent({
    studentId: args.studentId,
    date: args.date,
    type: args.type,
    severity: args.severity,
    description: args.description.trim(),
  });
  state.invalidFields = [];
  return { ok: true, form: state.form, nextStep: AFTER_FILL };
}

// Changes a single field of a form that is already filled.
export function update_form_field({ field, value } = {}, state) {
  if (!state.form) return { error: "the form is empty: use fill_incident_form first" };
  if (!FORM_FIELDS.includes(field)) return { error: `field must be one of: ${FORM_FIELDS.join(", ")}` };
  const message = VALIDATORS[field](value);
  if (message) {
    state.invalidFields = [{ field, message }];
    state.rejectedValues = { ...state.form, [field]: value };
    return { error: "invalid value", invalidFields: state.invalidFields, nextStep: nextStepFor(state.invalidFields) };
  }
  state.form = withStudent({ ...state.form, [field]: typeof value === "string" ? value.trim() : value });
  state.invalidFields = [];
  return { ok: true, form: state.form };
}

export function clear_form(_args, state) {
  state.form = null;
  state.invalidFields = [];
  return { ok: true };
}

// Same effect as the "Add to list" button: saves the form and empties it for the next incident.
export function add_to_list(_args, state) {
  if (!state.form) return { error: "the form is empty: call fill_incident_form first, then add_to_list" };
  const result = addIncident(state.form);
  if (result.error) return result;
  state.form = null;
  state.invalidFields = [];
  state.listChanged = true;
  return { ok: true, saved: result.incident, incidentsInList: result.incidents.length };
}

// Each function name and the code that runs it.
export const TOOLS = { get_student_by_name, fill_incident_form, update_form_field, clear_form, add_to_list };

// All the model sees of the functions: name, description and parameters.
export const TOOL_DEFINITIONS = [
  {
    type: "function",
    function: {
      name: "get_student_by_name",
      description: "Find a student by first name. Call it first: the other functions need the studentId it returns.",
      parameters: {
        type: "object",
        additionalProperties: false,
        properties: { name: { type: "string", description: "Student first name" } },
        required: ["name"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "fill_incident_form",
      description: "Fill the whole incident form with the data found in the user's text. All fields are required. Call it once: one text is one incident.",
      parameters: {
        type: "object",
        additionalProperties: false,
        properties: {
          studentId: { type: "integer", description: "Student id returned by get_student_by_name" },
          date: { type: "string", description: "Day of the incident, format YYYY-MM-DD. Never in the future." },
          type: { type: "string", enum: INCIDENT_TYPES, description: "Kind of incident" },
          severity: { type: "string", enum: SEVERITIES, description: "How serious it is. Use low when the text does not say." },
          description: { type: "string", description: "One short sentence in English describing what happened" },
        },
        required: FORM_FIELDS,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "update_form_field",
      description: "Change a single field of the form that is already filled. Use it when the user corrects one value.",
      parameters: {
        type: "object",
        additionalProperties: false,
        properties: {
          field: { type: "string", enum: FORM_FIELDS, description: "Field to change" },
          value: { description: "New value, with the same rules as fill_incident_form" },
        },
        required: ["field", "value"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "clear_form",
      description: "Empty the form. Use it only when the user asks to clear or reset it.",
      parameters: { type: "object", additionalProperties: false, properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "add_to_list",
      description: "Save the filled form in the list of incidents and empty the form. Use it only when the user asks to add or save it. The form must be filled first.",
      parameters: { type: "object", additionalProperties: false, properties: {}, required: [] },
    },
  },
];
