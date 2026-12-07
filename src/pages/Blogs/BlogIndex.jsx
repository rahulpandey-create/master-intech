import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Search, BookOpen, Clock3, CalendarDays } from "lucide-react";
import { API } from "../../admin/adminApi";
import "./blogs.css";

const formatDate = (value) => {
  if (!value) return "Recently published";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Recently published"
    : new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
};

const imageUrl = (path) =>
  !path ? "/og-image.jpg" : path.startsWith("http") ? path : `${API}${path}`;

export default function BlogIndex() {
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), limit: "9" });
    if (category) params.set("category", category);
    if (search) params.set("q", search);
    setLoading(true);
    fetch(`${API}/api/blogs?${params.toString()}`)
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || "Unable to load articles.");
        return result;
      })
      .then((result) => {
        if (!active) return;
        setBlogs(result.blogs || []);
        setCategories(result.categories || []);
        setPagination(result.pagination || { total: 0, totalPages: 1 });
        setError("");
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, category, search]);

  function submitSearch(event) {
    event.preventDefault();
    setPage(1);
    setSearch(query.trim());
  }

  return (
    <main className="blog-index-page">
      <section className="portfolio-project-hero">
        <div className="portfolio-project-hero-content">
          {/* <div className="mb-3 text-lg font-light text-sky-300">Master Intech Journal</div> */}
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Insights, Engineering &amp; AI
          </h1>
          <div
            className="mx-auto mt-5 max-w-xl text-base font-light leading-relaxed text-white/85"
            style={{ fontFamily: "'Intel One Mono', monospace" }}
          >
            Practical guides on web development, custom portals, AI automation and digital growth.
          </div>
          <div className="services-glow services-glow-1"></div>
          <div className="services-glow services-glow-2"></div>
        </div>

      </section>

      <section className="bg-[#161616]">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
          <div className="text-center gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div>

              <h2
                className="mt-1 text-3xl font-semibold text-[#fff] sm:text-4xl uppercase"
                style={{ fontFamily: "'Boldonse', sans-serif" }}
              >
                Latest articles &amp; guides
              </h2>
              <div className="mt-5 mb-8 text-white/85" style={{ fontFamily: "'Intel One Mono', monospace" }}>
                Explore engineering notes, product strategies and technical deep dives from our team.
              </div>
            </div>
            <form
              onSubmit={submitSearch}
              className="flex w-full max-w-md gap-2  border-b border-[#08b0fd] bg-transparent p-2 shadow-sm m-auto"
            >
              <label className="flex min-w-0 flex-1 items-center gap-2 pl-2">
                
                <span className="sr-only">Search blog articles</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search articles…"
                  className="w-full border-0 bg-transparent py-2 text-sm text-[#fff] outline-none"
                />
              </label>
              <button className=" px-4 py-2 text-sm font-semibold text-white transition cursor-pointer hover:text-[#fff]" type="submit">
                <Search size={24} className="shrink-0 text-[#08b0fd] hover:text-[#fff] duration-150" />
              </button>
            </form>
          </div>

          {categories.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setCategory("");
                  setPage(1);
                }}
                className={`rounded-[8px] px-4 py-2 text-sm font-semibold transition ${!category
                    ? "bg-[#00B2FF] text-[#161616]"
                    : "bg-transparent text-[#fff] hover:bg-slate-200 border border-[#464646]"
                  }`}
              >
                All articles
              </button>
              
              {categories.map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    setCategory(item);
                    setPage(1);
                  }}
                  className={`rounded-[8px] px-4 py-2 text-sm font-semibold transition ${category === item
                      ?"bg-[#00B2FF] text-[#161616]"
                      : "bg-transparent text-[#fff] hover:bg-slate-200 border border-[#464646]"
                    }`}
                >
                  {item}
                </button>
              ))}
            </div>
          )}

          {error && (
            <div role="alert" className="mt-8 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}
          {loading ? (
            <div className="grid gap-7 pt-10 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="h-[390px] animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : blogs.length === 0 ? (
            <div className="mt-10 rounded-3xl bg-slate-50 px-6 py-16 text-center">
              <BookOpen size={34} className="mx-auto text-slate-300" />
              <h3 className="mt-4 text-xl font-semibold text-slate-900">No articles found</h3>
              <div className="mt-2 text-sm text-slate-500">
                Try another search or check back soon for new articles.
              </div>
            </div>
          ) : (
            <>
              <div className="mt-10 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
                {blogs.map((blog) => (
                  <article
                    key={blog.id}
                    className="blog-card group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 p-[16px] bg-[#161616] shadow-[0_12px_40px_rgba(15,23,42,.07)]"
                  >
                    <Link
                      to={`/journal/${blog.slug}`}
                      className="relative block aspect-[1.55] overflow-hidden bg-slate-100 rounded-[15px]"
                    >
                      <img
                        src={imageUrl(blog.featured_image)}
                        alt={blog.featured_image_alt || blog.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105 rounded-[15px]"
                      />
                      <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-900">
                        {blog.category || "Tech & AI"}
                      </span>
                    </Link>
                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <div className="flex items-center gap-3 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={18} className="text-[#00B2FF]" />
                          {formatDate(blog.published_at || blog.created_at)}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock3 size={18} className="text-[#00B2FF]" />
                          {blog.read_time || 1} min read
                        </span>
                      </div>
                      <h3 className="mt-4 text-xl font-semibold leading-snug text-white transition group-hover:[#00B2FF]">
                        <Link to={`/journal/${blog.slug}`}>{blog.title}</Link>
                      </h3>
                      <div className="mt-3 line-clamp-3 flex-1 text-sm leading-7 text-[#F9F9F9]">
                        {blog.excerpt}
                      </div>
                      <Link
                        to={`/journal/${blog.slug}`}
                        className="mt-6 inline-flex items-center text-white gap-2 text-sm font-bold text-[00BBFF] transition group-hover:gap-3 group-hover:text-sky-600"
                      >
                        Read article <ArrowRight size={17} className="text-white" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
              {pagination.totalPages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-3">
                  <button
                    disabled={page <= 1}
                    onClick={() => {
                      setPage((current) => current - 1);
                      window.scrollTo({ top: 400, behavior: "smooth" });
                    }}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-slate-500">
                    Page {page} of {pagination.totalPages}
                  </span>
                  <button
                    disabled={page >= pagination.totalPages}
                    onClick={() => {
                      setPage((current) => current + 1);
                      window.scrollTo({ top: 400, behavior: "smooth" });
                    }}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

    </main>
  );
}
