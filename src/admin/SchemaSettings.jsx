import { useMemo } from "react";
import { validateJsonLd } from "../seo/schemaSettings";

const controlClass =
  "mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal text-slate-800 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100";

export default function SchemaSettings({
  title = "Structured data / Schema",
  schemaType,
  enabled = true,
  mode = "auto",
  customJson = "",
  generatedSchema,
  onEnabledChange,
  onModeChange,
  onCustomJsonChange,
}) {
  const generatedText = useMemo(
    () => (generatedSchema ? JSON.stringify(generatedSchema, null, 2) : ""),
    [generatedSchema]
  );

  const validation = useMemo(() => validateJsonLd(customJson), [customJson]);

  function selectMode(nextMode) {
    if (nextMode === "custom" && !String(customJson || "").trim() && generatedText) {
      onCustomJsonChange(generatedText);
    }
    onModeChange(nextMode);
  }

  return (
    <section className="box-border w-full min-w-0 max-w-full rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
          <div className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
            Structured data helps search engines interpret this page. The application generates it from the content by default.
          </div>
        </div>

        <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={Boolean(enabled)}
            onChange={(event) => onEnabledChange(event.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-sky-700 focus:ring-sky-600"
          />
          Enable schema
        </label>
      </div>

      {enabled && (
        <div className="mt-5 w-full min-w-0 max-w-full space-y-4">
          <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              aria-pressed={mode === "auto"}
              onClick={() => selectMode("auto")}
              className={`min-w-0 rounded-xl border p-4 text-left transition ${
                mode === "auto"
                  ? "border-sky-600 bg-sky-50"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <span className="block text-sm font-bold text-slate-900">Automatic</span>
              <span className="mt-1 block text-xs leading-5 text-slate-600">
                Keep schema synchronized with this content.
              </span>
            </button>

            <button
              type="button"
              aria-pressed={mode === "custom"}
              onClick={() => selectMode("custom")}
              className={`min-w-0 rounded-xl border p-4 text-left transition ${
                mode === "custom"
                  ? "border-sky-600 bg-sky-50"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <span className="block text-sm font-bold text-slate-900">Manual JSON-LD</span>
              <span className="mt-1 block text-xs leading-5 text-slate-600">
                Edit and take control of the complete page schema.
              </span>
            </button>
          </div>

          {mode === "auto" ? (
            <div className="w-full min-w-0 max-w-full">
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                <label className="text-sm font-semibold text-slate-700">Generated schema preview</label>
                <span className="max-w-full break-words rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                  {schemaType || "Page schema"}
                </span>
              </div>

              {generatedText ? (
                <pre
                  className="mt-2 box-border block w-full min-w-0 max-w-full max-h-80 overflow-x-auto overflow-y-auto whitespace-pre rounded-xl bg-slate-950 p-4 text-xs leading-5 text-slate-100"
                  aria-label="Generated JSON-LD preview"
                >
                  {generatedText}
                </pre>
              ) : (
                <div className="mt-2 w-full min-w-0 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                  Add a title and the required page details to generate a preview.
                </div>
              )}

              <div className="mt-2 text-xs text-slate-500">
                Automatic mode refreshes this schema when the page content changes. The preview is read-only.
              </div>
            </div>
          ) : (
            <div className="w-full min-w-0 max-w-full">
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                <label htmlFor="schema-custom-json" className="text-sm font-semibold text-slate-700">
                  Custom JSON-LD
                </label>
                <span className={`text-xs font-semibold ${validation.valid ? "text-green-700" : "text-amber-700"}`}>
                  {validation.valid ? "Valid JSON structure" : "Needs attention"}
                </span>
              </div>

              <textarea
                id="schema-custom-json"
                value={customJson || ""}
                onChange={(event) => onCustomJsonChange(event.target.value)}
                rows={16}
                spellCheck="false"
                autoCapitalize="off"
                autoCorrect="off"
                className={`${controlClass} box-border block w-full min-w-0 max-w-full min-h-80 resize-y font-mono text-xs leading-5`}
                placeholder={`{\n  "@context": "https://schema.org",\n  "@type": "BlogPosting"\n}`}
              />

              <div
                className={`mt-2 text-xs ${validation.valid ? "text-green-700" : "text-amber-700"}`}
                role="status"
              >
                {validation.message}
              </div>

              <div className="mt-2 text-xs leading-5 text-slate-500">
                Manual mode replaces the generated graph for this page. It will not automatically update when the page content changes. Switch back to Automatic to restore generated schema.
              </div>
            </div>
          )}
        </div>
      )}

      {!enabled && (
        <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
          Schema output is disabled for this page.
        </div>
      )}
    </section>
  );
}
