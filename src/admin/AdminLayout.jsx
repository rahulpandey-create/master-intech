import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { BookOpen, LogOut, Images } from "lucide-react";
import { adminRequest } from "./adminApi";
import "./blogEditor.css";

const navClass = ({ isActive }) =>
  `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
    isActive
      ? "bg-sky-50 text-sky-700"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
  }`;

export default function AdminLayout() {
  const navigate = useNavigate();

  async function logout() {
    try {
      await adminRequest("/api/admin/logout", { method: "POST" });
    } finally {
      navigate("/admin/login", { replace: true });
    }
  }

  return (
    <div className="admin-root min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div>
            <div className="font-bold text-slate-900">Master Intech Admin</div>
            <div className="text-xs text-slate-500">Content & Media Management</div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <nav aria-label="Admin sections" className="flex flex-wrap items-center gap-1">
              <NavLink to="/admin/blogs" className={navClass}>
                <BookOpen size={16} /> Blogs
              </NavLink>
              <NavLink to="/admin/media" className={navClass}>
                <Images size={16} /> Media Library
              </NavLink>
            </nav>
            <button
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-8">
        <Outlet />
      </main>
    </div>
  );
}
