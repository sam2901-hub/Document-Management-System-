// components/DocumentsClient.tsx
"use client";

import { useState, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import DocTable from "@/components/DocTable";
import type { DocumentWithRelations, CategoryWithCount } from "@/types/documents";

// ── Types ────────────────────────────────────────────────────
interface SearchParams {
  search?:   string;
  category?: string;
  sort?:     string;
  page?:     string;
}

interface DocumentsData {
  documents:  DocumentWithRelations[];
  categories: CategoryWithCount[];
  total:      number;
  page:       number;
  totalPages: number;
}
interface DocumentsClientProps {
  data:          DocumentsData;
  searchParams:  SearchParams;
  emptyMessage?: string;        // ← add
  emptyIcon?:    string;        // ← add
}

// ── Helpers ──────────────────────────────────────────────────
const categoryColors: Record<string, string> = {
  Contracts: "#C084FC",
  Invoices:  "#34D399",
  Reports:   "#60A5FA",
  "HR Docs": "#F87171",
};

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k     = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i     = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function timeAgo(date: Date | string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60)     return "Just now";
  if (seconds < 3600)   return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400)  return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(date).toLocaleDateString();
}

const sortOptions = [
  { value: "newest", label: "Newest first"  },
  { value: "oldest", label: "Oldest first"  },
  { value: "name",   label: "Name A–Z"      },
  { value: "size",   label: "Largest first" },
];

const fileTypes = ["All", "PDF", "DOCX", "XLSX", "PPTX"];

// ── Documents Client ─────────────────────────────────────────
export default function DocumentsClient({
  data,
  searchParams,
   emptyMessage = "No documents found",   // ← add with default
  emptyIcon    = "📂",                   // ← add with default
}: DocumentsClientProps) {
  const { documents, categories, total, page, totalPages } = data;

  const router               = useRouter();
  const pathname             = usePathname();
  const [isPending, startTransition] = useTransition();

  const [view, setView]       = useState<"list" | "grid">("list");
  const [starred, setStarred] = useState<Record<number, boolean>>(
    Object.fromEntries(documents.map((d) => [d.id, d.isStarred]))
  );

  // ── update URL params ──
  const updateParams = (updates: Record<string, string | undefined>) => {
    const params = new URLSearchParams();

    // keep existing params
    if (searchParams.search)   params.set("search",   searchParams.search);
    if (searchParams.category) params.set("category", searchParams.category);
    if (searchParams.sort)     params.set("sort",     searchParams.sort);
    if (searchParams.page)     params.set("page",     searchParams.page);

    // apply updates
    Object.entries(updates).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else       params.delete(key);
    });

    // reset to page 1 on filter change
    if (!updates.page) params.set("page", "1");

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  // ── star toggle ──
  const toggleStar = async (id: number) => {
    const newVal = !starred[id];
    setStarred((prev) => ({ ...prev, [id]: newVal }));
    await fetch(`/api/documents/${id}`, {
      method:  "PUT",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ isStarred: newVal }),
    });
  };

  // ── trash document ──
  const trashDocument = async (id: number) => {
    await fetch(`/api/documents/${id}`, {
      method:  "PUT",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ isTrashed: true }),
    });
    startTransition(() => router.refresh());
  };

  const activeCategory = searchParams.category ?? "All";
  const activeSort     = searchParams.sort     ?? "newest";

  return (
    <div className="px-6 py-6 space-y-4">

      {/* ── Filter Bar ── */}
      <div className="flex items-center gap-3 flex-wrap">

        {/* Category filter */}
        <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-xl p-1">
          <button
            onClick={() => updateParams({ category: undefined })}
            className={`px-3 py-1.5 rounded-lg text-xs transition ${
              activeCategory === "All"
                ? "bg-violet-500/20 text-violet-300"
                : "text-gray-500 hover:text-white/70"
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => updateParams({ category: c.document_category })}
              className={`px-3 py-1.5 rounded-lg text-xs transition flex items-center gap-1.5 ${
                activeCategory === c.document_category
                  ? "bg-violet-500/20 text-violet-300"
                  : "text-gray-500 hover:text-white/700"
              }`}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{
                  background: categoryColors[c.document_category] ?? "#888",
                }}
              />
              {c.document_category}
              <span className="text-gray-300">
                {c._count.documents}
              </span>
            </button>
          ))}
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-2 ml-auto">

          {/* Sort */}
          <select
            value={activeSort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="bg-white border border-gray-200 rounded-xl text-xs text-gray-500 px-3 py-2 outline-none cursor-pointer hover:border-white/20 transition"
          >
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>

          {/* View toggle */}
          <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1">
            {(["list", "grid"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`p-1.5 rounded-lg transition ${
                  view === v ? "bg-white/10" : "hover:bg-white/5"
                }`}
              >
                {v === "list" ? (
                  <svg className="w-4 h-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zm0 8a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zm6-8a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2h-2zm0 8a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2h-2z" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Results count + loading ── */}
      <div className="flex items-center gap-2">
        <p className="text-xs text-gray-400">
          {isPending ? "Loading…" : `${total} document${total !== 1 ? "s" : ""}`}
        </p>
        {isPending && (
          <svg className="w-3 h-3 text-violet-400 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
        )}
      </div>

      {/* ── Documents Table ── */}
      <div className={`bg-white border border-gray-200 rounded-2xl overflow-hidden transition-opacity ${isPending ? "opacity-50" : "opacity-100"}`}>
        <DocTable
          docs={documents}
          view={view}
          starred={starred}
          onToggleStar={toggleStar}
          onTrash={trashDocument}
          formatBytes={formatBytes}
          timeAgo={timeAgo}
          categoryColors={categoryColors}
           emptyMessage={emptyMessage}    // ← add
  emptyIcon={emptyIcon}    
        />
      </div>

      {/* ── Pagination ── */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-gray-400">
            Page {page} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => updateParams({ page: String(page - 1) })}
              className="px-3 py-1.5 rounded-lg text-xs bg-white border border-gray-200 text-gray-500 hover:text-gray-900 hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              ← Prev
            </button>

            {/* page numbers */}
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .reduce<(number | "...")[]>((acc, p, i, arr) => {
                if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push("...");
                acc.push(p);
                return acc;
              }, [])
              .map((p, i) =>
                p === "..." ? (
                  <span key={`dot-${i}`} className="text-gray-300 text-xs px-1">
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    onClick={() => updateParams({ page: String(p) })}
                    className={`w-8 h-8 rounded-lg text-xs transition ${
                      page === p
                        ? "bg-violet-500/20 text-violet-300 border border-violet-500/30"
                        : "bg-white border border-gray-200 text-gray-500 hover:text-gray-900 hover:border-white/20"
                    }`}
                  >
                    {p}
                  </button>
                )
              )}

            <button
              disabled={page >= totalPages}
              onClick={() => updateParams({ page: String(page + 1) })}
              className="px-3 py-1.5 rounded-lg text-xs bg-white border border-gray-200 text-white/50 hover:text-white hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}