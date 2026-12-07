export const CANVAS_WIDTH = 700;
export const CANVAS_HEIGHT = 400;

export function normalizeToolCall(toolCall) {
  const name = toolCall?.function?.name;
  const rawArgs = toolCall?.function?.arguments || "{}";
  let args;

  try {
    args = typeof rawArgs === "string" ? JSON.parse(rawArgs) : rawArgs;
  } catch {
    return null;
  }

  if (!name || typeof args !== "object" || args === null) {
    return null;
  }

  if (name === "draw_line") {
    return {
      type: "line",
      x1: numberOr(args.x1, randomInt(20, CANVAS_WIDTH - 20)),
      y1: numberOr(args.y1, randomInt(20, CANVAS_HEIGHT - 20)),
      x2: numberOr(args.x2, randomInt(20, CANVAS_WIDTH - 20)),
      y2: numberOr(args.y2, randomInt(20, CANVAS_HEIGHT - 20)),
      color: cssColor(args.color, "black"),
      width: numberOr(args.width, randomInt(2, 8)),
    };
  }

  if (name === "draw_circle") {
    const radius = numberOr(args.radius, randomInt(35, 105));
    return {
      type: "circle",
      x: numberOr(args.x, randomInt(radius + 10, CANVAS_WIDTH - radius - 10)),
      y: numberOr(args.y, randomInt(radius + 10, CANVAS_HEIGHT - radius - 10)),
      radius,
      ...normalizeShapeStyle(args),
    };
  }

  if (name === "draw_rectangle") {
    const width = numberOr(args.width, randomInt(90, 240));
    const height = numberOr(args.height, randomInt(60, 180));
    return {
      type: "rectangle",
      x: numberOr(args.x, randomInt(10, CANVAS_WIDTH - width - 10)),
      y: numberOr(args.y, randomInt(10, CANVAS_HEIGHT - height - 10)),
      width,
      height,
      ...normalizeShapeStyle(args),
    };
  }

  if (name === "draw_square") {
    const size = numberOr(args.size, randomInt(70, 180));
    return {
      type: "square",
      x: numberOr(args.x, randomInt(10, CANVAS_WIDTH - size - 10)),
      y: numberOr(args.y, randomInt(10, CANVAS_HEIGHT - size - 10)),
      size,
      ...normalizeShapeStyle(args),
    };
  }

  if (name === "draw_oval") {
    const radiusX = numberOr(args.radiusX, randomInt(55, 150));
    const radiusY = numberOr(args.radiusY, randomInt(35, 100));
    return {
      type: "oval",
      x: numberOr(args.x, randomInt(radiusX + 10, CANVAS_WIDTH - radiusX - 10)),
      y: numberOr(args.y, randomInt(radiusY + 10, CANVAS_HEIGHT - radiusY - 10)),
      radiusX,
      radiusY,
      ...normalizeShapeStyle(args),
    };
  }

  if (name === "draw_triangle") {
    const size = numberOr(args.size, randomInt(80, 190));
    const margin = Math.ceil(size / 2) + 10;
    return {
      type: "triangle",
      x: numberOr(args.x, randomInt(margin, CANVAS_WIDTH - margin)),
      y: numberOr(args.y, randomInt(margin, CANVAS_HEIGHT - margin)),
      size,
      rotation: numberOr(args.rotation, randomInt(0, 359)),
      ...normalizeShapeStyle(args),
    };
  }

  if (name === "draw_star") {
    const outerRadius = numberOr(args.outerRadius, randomInt(45, 115));
    return {
      type: "star",
      x: numberOr(args.x, randomInt(outerRadius + 10, CANVAS_WIDTH - outerRadius - 10)),
      y: numberOr(args.y, randomInt(outerRadius + 10, CANVAS_HEIGHT - outerRadius - 10)),
      outerRadius,
      innerRadius: numberOr(args.innerRadius, randomInt(Math.round(outerRadius * 0.35), Math.round(outerRadius * 0.55))),
      points: clamp(Math.round(numberOr(args.points, randomInt(5, 8))), 4, 12),
      rotation: numberOr(args.rotation, randomInt(0, 359)),
      ...normalizeShapeStyle(args),
    };
  }

  if (name === "set_canvas_background") {
    return {
      type: "background",
      color: cssColor(args.color, "white"),
    };
  }

  if (name === "clear_canvas") {
    return { type: "clear" };
  }

  return null;
}

export function executeTool(toolCall) {
  const command = normalizeToolCall(toolCall);
  if (!command) {
    return { error: `Unknown or invalid tool: ${toolCall?.function?.name || "unknown"}` };
  }

  return { command };
}

export function formatModelToolCall(toolCall) {
  const name = toolCall?.function?.name;
  const rawArgs = toolCall?.function?.arguments || "{}";

  if (!name) {
    return null;
  }

  return {
    name,
    arguments: parseToolArguments(rawArgs),
  };
}

export function buildDrawingReply(commands) {
  const names = commands.map((command) => {
    if (command.type === "line") return "line";
    if (command.type === "circle") return "circle";
    if (command.type === "rectangle") return "rectangle";
    if (command.type === "square") return "square";
    if (command.type === "oval") return "oval";
    if (command.type === "triangle") return "triangle";
    if (command.type === "star") return "star";
    if (command.type === "background") return "background";
    if (command.type === "clear") return "clear";
    return "shape";
  });

  return `Done: ${names.join(", ")}.`;
}

function parseToolArguments(rawArgs) {
  if (typeof rawArgs !== "string") {
    return rawArgs;
  }

  try {
    return JSON.parse(rawArgs);
  } catch {
    return rawArgs;
  }
}

function normalizeShapeStyle(args) {
  return {
    fillColor: cssColor(args.fillColor, randomColor(["#f97316", "#22c55e", "#38bdf8", "#facc15", "#f472b6", "#a78bfa"])),
    strokeColor: cssColor(args.strokeColor, randomColor(["#111827", "#7c3aed", "#0f766e", "#b91c1c", "#1d4ed8"])),
    strokeWidth: numberOr(args.strokeWidth, randomInt(1, 8)),
  };
}

function numberOr(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function randomInt(min, max) {
  const safeMin = Math.ceil(Math.min(min, max));
  const safeMax = Math.floor(Math.max(min, max));
  return Math.floor(Math.random() * (safeMax - safeMin + 1)) + safeMin;
}

function randomColor(colors) {
  return colors[randomInt(0, colors.length - 1)];
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function cssColor(value, fallback) {
  if (typeof value !== "string" || !value.trim()) {
    return fallback;
  }

  return value.trim().toLowerCase();
}

function tool(name, description, properties) {
  return {
    type: "function",
    function: {
      name,
      description,
      parameters: {
        type: "object",
        additionalProperties: false,
        properties,
        required: [],
      },
    },
  };
}

// Short descriptions on purpose: every word here is sent to the model on each request.
// The rules shared by all parameters (omit unknown numbers, CSS colors) are in the system message.
function centerXProperty() {
  return numberProperty("Horizontal position of the center, in pixels.");
}

function centerYProperty() {
  return numberProperty("Vertical position of the center, in pixels.");
}

function topLeftXProperty() {
  return numberProperty("Horizontal position of the left side, in pixels.");
}

function topLeftYProperty() {
  return numberProperty("Vertical position of the top side, in pixels.");
}

function shapeStyleProperties() {
  return {
    fillColor: colorProperty("Fill color."),
    strokeColor: colorProperty("Outline color."),
    strokeWidth: numberProperty("Outline width in pixels."),
  };
}

function numberProperty(description) {
  return { type: "number", description };
}

function colorProperty(description) {
  return { type: "string", description };
}

export const TOOL_DEFINITIONS = [
  tool("draw_line", "Draws a straight line on the canvas.", {
    x1: numberProperty("Horizontal position of the start, in pixels."),
    y1: numberProperty("Vertical position of the start, in pixels."),
    x2: numberProperty("Horizontal position of the end, in pixels."),
    y2: numberProperty("Vertical position of the end, in pixels."),
    color: colorProperty("Line color."),
    width: numberProperty("Line width in pixels."),
  }),
  tool("draw_circle", "Draws a circle on the canvas.", {
    x: centerXProperty(),
    y: centerYProperty(),
    radius: numberProperty("Radius in pixels."),
    ...shapeStyleProperties(),
  }),
  tool("draw_rectangle", "Draws a rectangle on the canvas.", {
    x: topLeftXProperty(),
    y: topLeftYProperty(),
    width: numberProperty("Width in pixels."),
    height: numberProperty("Height in pixels."),
    ...shapeStyleProperties(),
  }),
  tool("draw_square", "Draws a square on the canvas.", {
    x: topLeftXProperty(),
    y: topLeftYProperty(),
    size: numberProperty("Side length in pixels."),
    ...shapeStyleProperties(),
  }),
  tool("draw_oval", "Draws an oval or ellipse on the canvas.", {
    x: centerXProperty(),
    y: centerYProperty(),
    radiusX: numberProperty("Horizontal radius in pixels."),
    radiusY: numberProperty("Vertical radius in pixels."),
    ...shapeStyleProperties(),
  }),
  tool("draw_triangle", "Draws a triangle on the canvas.", {
    x: centerXProperty(),
    y: centerYProperty(),
    size: numberProperty("Size in pixels."),
    rotation: numberProperty("Rotation in degrees."),
    ...shapeStyleProperties(),
  }),
  tool("draw_star", "Draws a star on the canvas.", {
    x: centerXProperty(),
    y: centerYProperty(),
    outerRadius: numberProperty("Outer radius in pixels."),
    innerRadius: numberProperty("Inner radius in pixels."),
    points: numberProperty("Number of points, normally 5."),
    rotation: numberProperty("Rotation in degrees."),
    ...shapeStyleProperties(),
  }),
  tool("set_canvas_background", "Changes the canvas background color.", {
    color: colorProperty("Canvas background color."),
  }),
  tool("clear_canvas", "Clears the canvas.", {}),
];
