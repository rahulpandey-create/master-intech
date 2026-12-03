const MAX_SCHEMA_BYTES = 100 * 1024;

function parseSchemaValue(value) {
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

function validateSchemaSettings(body = {}) {
  const disabledValues = [false, 0, "0", "false", "off"];
  const schema_enabled = disabledValues.includes(body.schema_enabled) ? 0 : 1;
  const schema_mode = body.schema_mode === "custom" ? "custom" : "auto";
  let schema_custom_json = null;

  if (schema_mode === "custom" && schema_enabled) {
    const raw = body.schema_custom_json;
    if (raw == null || raw === "") {
      return { error: "Add your custom JSON-LD or switch schema mode back to Automatic." };
    }

    const rawText = typeof raw === "string" ? raw : JSON.stringify(raw);
    if (Buffer.byteLength(rawText, "utf8") > MAX_SCHEMA_BYTES) {
      return { error: "Custom JSON-LD must be 100 KB or smaller." };
    }

    try {
      schema_custom_json = typeof raw === "string" ? JSON.parse(raw) : raw;
    } catch {
      return { error: "Custom JSON-LD is not valid JSON. Check commas, quotes and brackets." };
    }

    if (!schema_custom_json || typeof schema_custom_json !== "object" || Array.isArray(schema_custom_json)) {
      return { error: "Custom JSON-LD must be a JSON object." };
    }

    if (
      !Object.prototype.hasOwnProperty.call(schema_custom_json, "@context") ||
      schema_custom_json["@context"] == null ||
      schema_custom_json["@context"] === ""
    ) {
      return { error: 'Custom JSON-LD must include an "@context" property.' };
    }

    const hasType =
      (typeof schema_custom_json["@type"] === "string" && schema_custom_json["@type"].trim().length > 0) ||
      (Array.isArray(schema_custom_json["@type"]) && schema_custom_json["@type"].length > 0);
    const hasGraph = Array.isArray(schema_custom_json["@graph"]) && schema_custom_json["@graph"].length > 0;
    if (!hasType && !hasGraph) {
      return { error: 'Custom JSON-LD must include an "@type" or an "@graph" array.' };
    }
  }

  return {
    data: {
      schema_enabled,
      schema_mode,
      schema_custom_json: schema_mode === "custom" && schema_enabled ? schema_custom_json : null,
    },
  };
}

module.exports = { parseSchemaValue, validateSchemaSettings };
