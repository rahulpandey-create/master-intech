import { useEffect, useState } from "react";
import { ArrowUpRight, FileText, Globe, Search, X } from "lucide-react";
import { adminRequest } from "./adminApi";

export default function InternalLinkPicker({ editor, onClose }) {
  const [tab, setTab] = useState("internal");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [externalUrl, setExternalUrl] = useState(editor?.getAttributes("link")?.href || "");
  const [newTab, setNewTab] = useState(true);

  useEffect(() => {
    if (tab !== "internal") return undefined;
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set("q", query.trim());
        const result = await adminRequest(`/api/blogs/admin/internal-links?${params.toString()}`);
        if (active) setItems(result.links || []);
      } catch (err) {
        if (active) setError(err.message || "Unable to load internal links.");
      } finally {
        if (active) setLoading(false);
      }
    }, query.trim() ? 300 : 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query, tab]);

  function applyLink(href, title, target = "_self") {
    if (!editor || !href) return;
    const chain = editor.chain().focus();
    if (editor.state.selection.empty) {
      const text = title || href;
      chain.insertContent({
        type: "text",
        text,
        marks: [{ type: "link", attrs: { href, target, rel: target === "_blank" ? "noopener noreferrer" : null } }],
      }).run();
    } else {
      chain.extendMarkRange("link").setLink({
        href,
        target,
        rel: target === "_blank" ? "noopener noreferrer" : null,
      }).run();
    }
    onClose();
  }

  function submitExternal(event) {
    event.preventDefault();
    const value = externalUrl.trim();
    if (!/^(https?:\/\/|mailto:)/i.test(value)) {
      setError("Enter a complete URL beginning with https://, http:// or mailto:.");
      return;
    }
    applyLink(value, value, newTab ? "_blank" : "_self");
  }

  useEffect(() => {
    function onEscape(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [onClose]);

  return (
    <div className="internal-link-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="internal-link-dialog" role="dialog" aria-modal="true" aria-labelledby="internal-link-title">
        <header className="internal-link-header">
          <div>
            <h2 id="internal-link-title">Insert link</h2>
            <p>Link to another page or an external website.</p>
          </div>
          <button type="button" className="internal-link-close" onClick={onClose} aria-label="Close"><X size={19} /></button>
        </header>

        <div className="internal-link-tabs">
          <button type="button" className={tab === "internal" ? "active" : ""} onClick={() => { setTab("internal"); setError(""); }}><FileText size={16} /> Internal link</button>
          <button type="button" className={tab === "external" ? "active" : ""} onClick={() => { setTab("external"); setError(""); }}><Globe size={16} /> External link</button>
        </div>

        {tab === "internal" ? (
          <>
            <label className="internal-link-search">
              <Search size={17} />
              <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search pages and published blogs…" />
            </label>
            <div className="internal-link-results" aria-live="polite">
              {loading && <p className="internal-link-state">Searching…</p>}
              {!loading && error && <p className="internal-link-error">{error}</p>}
              {!loading && !error && items.length === 0 && <p className="internal-link-state">No matching pages found.</p>}
              {!loading && items.map((item) => (
                <button type="button" className="internal-link-result" key={`${item.type}:${item.url}`} onClick={() => applyLink(item.url, item.title, "_self")}>
                  <span className="internal-link-result-icon"><FileText size={17} /></span>
                  <span className="internal-link-result-copy"><strong>{item.title}</strong><small>{item.url}</small></span>
                  <span className="internal-link-type">{item.type === "blog" ? "Blog" : "Page"}</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <form className="internal-link-external" onSubmit={submitExternal}>
            <label htmlFor="external-link-url">Destination URL</label>
            <input id="external-link-url" autoFocus type="text" value={externalUrl} onChange={(event) => setExternalUrl(event.target.value)} placeholder="https://example.com" />
            <label className="internal-link-checkbox"><input type="checkbox" checked={newTab} onChange={(event) => setNewTab(event.target.checked)} /> Open in a new tab</label>
            <button className="internal-link-submit" type="submit">Insert external link <ArrowUpRight size={16} /></button>
          </form>
        )}
        {error && tab === "external" && <p className="internal-link-error internal-link-external-error">{error}</p>}
        <footer className="internal-link-footer">{tab === "internal" ? "Choose a result to insert it into the selected text." : "External links should include the full destination URL."}</footer>
      </section>
    </div>
  );
}
