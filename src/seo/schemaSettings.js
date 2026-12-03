export function parseJsonLd(value) {
  if (value == null || value === "") return null;
  if (typeof value === "object" && !Array.isArray(value)) return value;
  if (typeof value !== "string") return null;
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function formatJsonLdForEditor(value) {
  const parsed = parseJsonLd(value);
  if (parsed) return JSON.stringify(parsed, null, 2);
  return typeof value === "string" ? value : "";
}

export function validateJsonLd(value) {
  if (!String(value ?? "").trim()) {
    return { valid: false, message: "Add JSON-LD before saving in manual mode." };
  }
  if (typeof TextEncoder !== "undefined" && new TextEncoder().encode(value).length > 100 * 1024) {
    return { valid: false, message: "Custom JSON-LD must be 100 KB or smaller." };
  }

  let parsed;
  try {
    parsed = JSON.parse(value);
  } catch {
    return { valid: false, message: "Invalid JSON. Check commas, quotes and brackets." };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { valid: false, message: "The JSON-LD root must be an object." };
  }
  if (!Object.prototype.hasOwnProperty.call(parsed, "@context") || parsed["@context"] == null || parsed["@context"] === "") {
    return { valid: false, message: 'Include an "@context" property.' };
  }
  const hasType =
    (typeof parsed["@type"] === "string" && parsed["@type"].trim().length > 0) ||
    (Array.isArray(parsed["@type"]) && parsed["@type"].length > 0);
  if (!hasType && !(Array.isArray(parsed["@graph"]) && parsed["@graph"].length > 0)) {
    return { valid: false, message: 'Include an "@type" or an "@graph" array.' };
  }
  return { valid: true, message: "JSON structure is valid.", data: parsed };
}

export function resolveContentSchema(content, generatedSchema) {
  if (content?.schema_enabled === false || content?.schema_enabled === 0 || content?.schema_enabled === "0") {
    return null;
  }
  if (content?.schema_mode === "custom") {
    return parseJsonLd(content.schema_custom_json);
  }
  return generatedSchema;
}

export function renderStructuredData(schema) {
  if (typeof document === "undefined") return;
  const id = "masterintech-structured-data";
  let element = document.getElementById(id);

  if (!schema) {
    element?.remove();
    return;
  }

  if (!element) {
    element = document.createElement("script");
    element.id = id;
    element.type = "application/ld+json";
    document.head.appendChild(element);
  }
  element.textContent = JSON.stringify(schema).replace(/</g, "\\u003c");
}
