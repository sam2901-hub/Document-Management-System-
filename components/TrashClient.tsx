// components/TrashClient.tsx
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { DocumentWithRelations } from "@/types/documents";

// ── Helpers ──────────────────────────────────────────────────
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

function getIcon(mimeType: string): string {
  if (mimeType.includes("pdf"))              return "📄";
  if (mimeType.includes("word") ||
      mimeType.includes("docx"))             return "📝";
  if (mimeType.includes("sheet") ||
      mimeType.includes("xlsx"))             return "📊";
  if (mimeType.includes("presentation") ||
      mimeType.includes("pptx"))             return "🖼";
  return "📁";
}

const categoryColors: Record<string, string> = {
  Contracts: "#C084FC",
  Invoices:  "#34D399",
  Reports:   "#60A5FA",
  "HR Docs": "#F87171",
};

interface TrashClientProps {
  documents: DocumentWithRelations[];
}

// ── TrashClient ──────────────────────────────────────────────
export default function TrashClient({ documents }: TrashClientProps) {
  const router                       = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selected, setSelected]      = useState<number[]>([]);
  const [confirming, setConfirming]  = useState<number | null>(null);

  // ── restore single document ──
  const restoreDocument = async (id: number) => {
    await fetch(`/api/documents/${id}`, {
      method:  "PUT",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ isTrashed: false }),
    });
    startTransition(() => router.refresh());
  };

  // ── permanently delete single ──
  const deleteDocument = async (id: number) => {
    await fetch(`/api/documents/${id}`, { method: "DELETE" });
    setConfirming(null);
    startTransition(() => router.refresh());
  };

  // ── restore all selected ──
  const restoreSelected = async () => {
    await Promise.all(
      selected.map((id) =>
        fetch(`/api/documents/${id}`, {
          method:  "PUT",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({ isTrashed: false }),
        })
      )
    );
    setSelected([]);
    startTransition(() => router.refresh());
  };

  // ── delete all selected ──
  const deleteSelected = async () => {
    await Promise.all(
      selected.map((id) =>
        fetch(`/api/documents/${id}`, { method: "DELETE" })
      )
    );
    setSelected([]);
    startTransition(() => router.refresh());
  };

  // ── toggle select ──
  const toggleSelect = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    setSelected(
      selected.length === documents.length
        ? []
        : documents.map((d) => d.id)
    );
  };

  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-300 gap-3 py-32">
        <span className="text-5xl">🗑</span>
        <p className="text-sm">Trash is empty</p>
      </div>
    );
  }

  return (
    <div className="px-6 py-6 space-y-4">

      {/* ── Header actions ── */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-400">
          {documents.length} item{documents.length !== 1 ? "s" : ""} in trash
        </p>

        {selected.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/40">
              {selected.length} selected
            </span>
            <button
              onClick={restoreSelected}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M3 12a9 9 0 109 9" strokeWidth="2" strokeLinecap="round" />
                <path d="M3 12V6h6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Restore
            </button>
            <button
              onClick={deleteSelected}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-red-500/10 text-red-400 hover:bg-red-500/20 transition"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <polyline points="3 6 5 6 21 6" strokeWidth="2" strokeLinecap="round" />
                <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" strokeWidth="2" />
              </svg>
              Delete permanently
            </button>
          </div>
        )}
      </div>

      {/* ── Table ── */}
      <div className={`bg-[#16161A] border border-gray-200 rounded-2xl overflow-hidden transition-opacity ${isPending ? "opacity-50" : "opacity-100"}`}>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-white/25 text-xs border-b border-gray-200">
              <th className="px-4 py-3 w-10">
                <input
                  type="checkbox"
                  checked={selected.length === documents.length}
                  onChange={toggleSelectAll}
                  className="accent-violet-500 cursor-pointer"
                />
              </th>
              <th className="text-left px-4 py-3 font-normal">Name</th>
              <th className="text-left px-4 py-3 font-normal">Category</th>
              <th className="text-left px-4 py-3 font-normal">Size</th>
              <th className="text-left px-4 py-3 font-normal">Deleted</th>
              <th className="px-4 py-3 font-normal">Actions</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((doc) => {
              const color =
                categoryColors[doc.category.document_category] ?? "#888";
              return (
                <tr
                  key={doc.id}
                  className="border-b border-gray-200 last:border-0 hover:bg-white/[0.03] transition"
                >
                  {/* Checkbox */}
                  <td className="px-4 py-3 w-10">
                    <input
                      type="checkbox"
                      checked={selected.includes(doc.id)}
                      onChange={() => toggleSelect(doc.id)}
                      className="accent-violet-500 cursor-pointer"
                    />
                  </td>

                  {/* Name */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-base flex-shrink-0 opacity-50"
                        style={{ background: color + "22" }}
                      >
                        {getIcon(doc.mimeType)}
                      </div>
                      <span className="truncate max-w-[200px] text-gray-500">
                        {doc.title}
                      </span>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="px-4 py-3">
                    <span
                      className="text-[11px] font-medium px-2 py-0.5 rounded opacity-60"
                      style={{ background: color + "22", color }}
                    >
                      {doc.category.document_category}
                    </span>
                  </td>

                  {/* Size */}
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {formatBytes(doc.fileSize)}
                  </td>

                  {/* Deleted time */}
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {timeAgo(doc.updatedAt)}
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-center">

                      {/* Restore */}
                      <button
                        onClick={() => restoreDocument(doc.id)}
                        className="p-1.5 rounded-lg text-white/25 hover:text-emerald-400 hover:bg-emerald-500/10 transition"
                        title="Restore"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path d="M3 12a9 9 0 109 9" strokeWidth="2" strokeLinecap="round" />
                          <path d="M3 12V6h6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>

                      {/* Delete permanently */}
                      {confirming === doc.id ? (
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-red-400">Sure?</span>
                          <button
                            onClick={() => deleteDocument(doc.id)}
                            className="text-[10px] text-red-400 hover:text-red-300 px-1.5 py-0.5 rounded bg-red-500/10 transition"
                          >
                            Yes
                          </button>
                          <button
                            onClick={() => setConfirming(null)}
                            className="text-[10px] text-gray-400 hover:text-gray-500 px-1.5 py-0.5 rounded bg-white/5 transition"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirming(doc.id)}
                          className="p-1.5 rounded-lg text-white/25 hover:text-red-400 hover:bg-red-500/10 transition"
                          title="Delete permanently"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <polyline points="3 6 5 6 21 6" strokeWidth="2" strokeLinecap="round" />
                            <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" strokeWidth="2" />
                            <path d="M10 11v6M14 11v6" strokeWidth="2" strokeLinecap="round" />
                          </svg>
                        </button>
                      )}

                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

    </div>
  );
}