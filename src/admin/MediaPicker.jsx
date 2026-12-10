import { useEffect, useState } from "react";
import { Search, X, ImagePlus, LoaderCircle } from "lucide-react";
import { API, adminRequest } from "./adminApi";

export default function MediaPicker({ open, onClose, onSelect }) {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true); setError("");
    adminRequest(`/api/media?limit=60&q=${encodeURIComponent(query)}`)
      .then((data) => { if (active) setItems(data.items || []); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [open, query]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-slate-950/60 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="Choose an image">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b p-5">
          <div><h2 className="text-lg font-bold text-slate-900">Choose from Media Library</h2><p className="text-sm text-slate-500">Select an image to use in your content.</p></div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 hover:bg-slate-100" aria-label="Close"><X size={20} /></button>
        </div>
        <div className="border-b p-4"><label className="flex items-center gap-2 rounded-xl border px-3"><Search size={17} className="text-slate-400" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search images by filename" className="w-full py-3 text-sm outline-none" /></label></div>
        <div className="min-h-64 flex-1 overflow-y-auto p-4">
          {loading ? <div className="flex justify-center py-16 text-slate-500"><LoaderCircle className="animate-spin" /></div> : error ? <p className="py-12 text-center text-sm text-red-600">{error}</p> : items.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">{items.map((item) => <button type="button" key={item.id} onClick={() => { onSelect(item); onClose(); }} className="group overflow-hidden rounded-xl border text-left hover:border-sky-500 hover:ring-2 hover:ring-sky-100"><img src={`${API}${item.file_path}`} alt={item.alt_text || item.original_name} className="aspect-square w-full bg-slate-100 object-cover" /><span className="block truncate px-2 py-2 text-xs text-slate-600">{item.original_name}</span></button>)}</div> : <div className="py-16 text-center text-sm text-slate-500"><ImagePlus className="mx-auto mb-2" />No images found. Upload images in Media Library first.</div>}
        </div>
        <div className="flex justify-end border-t p-4"><button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm font-semibold">Cancel</button></div>
      </div>
    </div>
  );
}
