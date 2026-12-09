import { useCallback, useEffect, useRef, useState } from "react";
import { ImagePlus, Search, Copy, Trash2, UploadCloud, LoaderCircle, Check } from "lucide-react";
import { API, adminRequest } from "./adminApi";

const formatSize = (bytes) => bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export default function MediaLibrary() {
  const inputRef = useRef(null);
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const data = await adminRequest(`/api/media?limit=60&q=${encodeURIComponent(query)}`); setItems(data.items || []); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [query]);
  useEffect(() => { load(); }, [load]);

  async function uploadFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const form = new FormData();
    files.forEach((file) => form.append("images", file));
    setUploading(true); setError(""); setMessage("");
    try {
      const result = await adminRequest("/api/media/upload", { method: "POST", body: form });
      setMessage(`${result.items.length} image(s) uploaded successfully.`);
      await load();
    } catch (err) { setError(err.message); }
    finally { setUploading(false); if (inputRef.current) inputRef.current.value = ""; }
  }

  async function copyUrl(item) {
    const url = `${API}${item.file_path}`;
    try { await navigator.clipboard.writeText(url); setCopied(item.id); setTimeout(() => setCopied(null), 1800); }
    catch { setError("Clipboard access was blocked. Copy this URL: " + url); }
  }

  async function editAltText(item) {
    const value = window.prompt("Enter descriptive alt text for this image:", item.alt_text || "");
    if (value === null) return;
    try {
      await adminRequest(`/api/media/${item.id}`, { method: "PATCH", body: JSON.stringify({ alt_text: value }) });
      setMessage("Alt text updated.");
      await load();
    } catch (err) { setError(err.message); }
  }

  async function remove(item) {
    if (!window.confirm(`Delete ${item.original_name}?`)) return;
    try { await adminRequest(`/api/media/${item.id}`, { method: "DELETE" }); setMessage("Image deleted."); await load(); }
    catch (err) { setError(err.message); }
  }

  return <section className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-bold text-slate-900">Media Library</h1><p className="mt-1 text-sm text-slate-500">Upload, search and reuse images across your website.</p></div><button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50"><ImagePlus size={17} />{uploading ? "Uploading…" : "Upload images"}</button></div>
    <input ref={inputRef} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => uploadFiles(e.target.files)} />
    <div onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false); }} onDrop={(e) => { e.preventDefault(); setDragging(false); uploadFiles(e.dataTransfer.files); }} onClick={() => inputRef.current?.click()} className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition ${dragging ? "border-sky-500 bg-sky-50" : "border-slate-300 bg-white hover:border-sky-400"}`}><UploadCloud className="mx-auto mb-3 text-slate-500" size={32} /><p className="font-semibold text-slate-800">Drag and drop images here</p><p className="mt-1 text-sm text-slate-500">or click to browse · JPG, PNG, WEBP, AVIF · up to 1 MB each · 20 files at a time</p>{uploading && <div className="mt-3 inline-flex items-center gap-2 text-sm text-sky-700"><LoaderCircle className="animate-spin" size={16} />Uploading images…</div>}</div>
    {message && <p className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">{message}</p>}{error && <p className="break-words rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
    <label className="flex max-w-md items-center gap-2 rounded-xl border bg-white px-3"><Search size={17} className="text-slate-400" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by filename" className="w-full py-3 text-sm outline-none" /></label>
    {loading ? <div className="py-16 text-center text-slate-500">Loading media…</div> : items.length ? <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{items.map((item) => <article key={item.id} className="overflow-hidden rounded-xl border bg-white"><img src={`${API}${item.file_path}`} alt={item.alt_text || item.original_name} loading="lazy" className="aspect-square w-full bg-slate-100 object-cover" /><div className="space-y-2 p-3"><p className="truncate text-sm font-semibold text-slate-800" title={item.original_name}>{item.original_name}</p><p className="text-xs text-slate-500">{formatSize(item.file_size)}</p><div className="flex gap-2"><button type="button" onClick={() => copyUrl(item)} className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-2 text-xs font-semibold hover:bg-slate-50">{copied === item.id ? <Check size={14} /> : <Copy size={14} />} {copied === item.id ? "Copied" : "Copy URL"}</button><button type="button" onClick={() => editAltText(item)} title="Edit alt text" className="rounded-lg border px-2 py-2 text-slate-600 hover:bg-slate-50"><span className="text-xs font-bold">ALT</span></button><button type="button" onClick={() => remove(item)} title="Delete image" className="rounded-lg border px-2 py-2 text-red-600 hover:bg-red-50"><Trash2 size={14} /></button></div></div></article>)}</div> : <div className="rounded-2xl border bg-white py-16 text-center text-sm text-slate-500">No images in your library yet. Upload your first images above.</div>}
  </section>;
}
