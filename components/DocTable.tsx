"use client";

import Link from "next/link";

// ── Types ────────────────────────────────────────────────────
interface Category {
  id: number;
  document_category: string;
}

interface DocItem {
  href:string;
  id: number;
  title: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  isStarred: boolean;
  createdAt: Date;
  updatedAt: Date;
  category: Category;
  uploadedBy: { name: string };   // ← add this
}

interface DocTableProps {
  docs: DocItem[];
  view: "list" | "grid";
  starred: Record<number, boolean>;
  onToggleStar: (id: number) => void;
  onTrash?: (id: number) => void;
  formatBytes: (bytes: number) => string;
  timeAgo: (date: Date | string) => string;
  categoryColors: Record<string, string>;
  emptyMessage?: string;
  emptyIcon?: string;
}

// ── Helpers ──────────────────────────────────────────────────
function getIcon(mimeType: string): string {
  if (mimeType.includes("pdf")) return "📄";
  if (mimeType.includes("word") ||
    mimeType.includes("docx")) return "📝";
  if (mimeType.includes("sheet") ||
    mimeType.includes("xlsx")) return "📊";
  if (mimeType.includes("presentation") ||
    mimeType.includes("pptx")) return "🖼";
  if (mimeType.includes("image")) return "🖼";
  return "📁";
}

function getTypeLabel(mimeType: string): string {
  if (mimeType.includes("pdf")) return "PDF";
  if (mimeType.includes("word") ||
    mimeType.includes("docx")) return "DOCX";
  if (mimeType.includes("sheet") ||
    mimeType.includes("xlsx")) return "XLSX";
  if (mimeType.includes("presentation") ||
    mimeType.includes("pptx")) return "PPTX";
  return "FILE";
}

// ── DocTable ─────────────────────────────────────────────────
export default function DocTable({
  docs,
  view,
  starred,
  onToggleStar,
  onTrash,
  formatBytes,
  timeAgo,
  categoryColors,
  emptyMessage,
  emptyIcon,
}: DocTableProps) {

  // ── Empty state ──
  if (docs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-300 gap-3">
        <span className="text-4xl">{emptyIcon ?? "📂"}</span>
        <p className="text-sm text-gray-400">
          {emptyMessage ?? "No documents found"}
        </p>
      </div>
    );
  }

  // ── Grid View ──
  if (view === "grid") {
    return (
      <div className="grid grid-cols-4 gap-4 p-5">
        {docs.map((doc) => {
          const color = categoryColors[doc.category.document_category] ?? "#888";
          return (
            <div
              key={doc.id}
              className="bg-gray-50 hover:bg-gray-100 transition rounded-xl p-4 group border border-gray-100 relative"
            >
              {/* ── Edit button — top right, shows on hover ── */}
         
              <Link
             href={doc.href }
                className="absolute top-3 right-3 p-1.5 rounded-lg hover:bg-white transition opacity-100 group-hover:opacity-200"
                title="Edit"
              >
                <svg className="w-3.5 h-3.5 text-gray-400 hover:text-violet-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" strokeWidth="2" strokeLinecap="round" />
                  <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" strokeWidth="2" />
                </svg>
              </Link>

              {/* ── Clickable area → detail page ── */}
              <Link href={doc.href } className="block">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-3"
                  style={{ background: color + "22" }}
                >
                  {getIcon(doc.mimeType)}
                </div>
                <p className="text-sm text-gray-700 truncate group-hover:text-gray-900 transition pr-6">
                  {doc.title}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {timeAgo(doc.updatedAt)}
                </p>
              </Link>

              {/* ── Bottom row ── */}
              <div className="flex items-center justify-between mt-2">
                <span
                  className="text-[10px] font-medium px-1.5 py-0.5 rounded"
                  style={{ background: color + "22", color }}
                >
                  {getTypeLabel(doc.mimeType)}
                </span>

                <div className="flex items-center gap-1.5">
                  {/* Star */}
                  <button
                    onClick={(e) => { e.preventDefault(); onToggleStar(doc.id); }}
                    title="Star"
                  >
                    {starred[doc.id]
                      ? <span style={{ color: "#FBBF24", fontSize: 14 }}>★</span>
                      : <span className="text-gray-300 text-sm hover:text-gray-400">☆</span>}
                  </button>

                  {/* Trash */}
                  {onTrash && (
                    <button
                      onClick={() => onTrash(doc.id)}
                      className="text-gray-300 hover:text-red-400 transition opacity-100 group-hover:opacity-200"
                      title="Move to trash"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <polyline points="3 6 5 6 21 6" strokeWidth="2" strokeLinecap="round" />
                        <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" strokeWidth="2" />
                        <path d="M10 11v6M14 11v6" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // ── List View ──
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-gray-400 text-xs border-b border-gray-100">
          <th className="text-left px-5 py-3 font-normal">Name</th>
          <th className="text-left px-4 py-3 font-normal">Type</th>
          <th className="text-left px-4 py-3 font-normal">Category</th>
          <th className="text-left px-4 py-3 font-normal">Size</th>
          <th className="text-left px-4 py-3 font-normal">Modified</th>
          <th className="text-left px-4 py-3 font-normal">Owner</th>
          <th className="px-4 py-3" />
        </tr>
      </thead>
      <tbody>
        {docs.map((doc) => {
          const color = categoryColors[doc.category.document_category] ?? "#888";
          return (
            <tr
              key={doc.id}
              className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition group"
            >
              {/* Name */}
              <td className="px-5 py-3">
                <Link
                 href={doc.href }
                  className="flex items-center gap-3"
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-base flex-shrink-0"
                    style={{ background: color + "22" }}
                  >
                    {getIcon(doc.mimeType)}
                  </div>
                  <span className="truncate max-w-[200px] text-gray-700 group-hover:text-gray-900 transition">
                    {doc.title}
                  </span>
                </Link>
              </td>

              {/* Type */}
              <td className="px-4 py-3">
                <span
                  className="text-[11px] font-medium px-2 py-0.5 rounded"
                  style={{ background: color + "22", color }}
                >
                  {getTypeLabel(doc.mimeType)}
                </span>
              </td>

              {/* Category */}
              <td className="px-4 py-3 text-gray-400 text-xs">
                {doc.category.document_category}
              </td>

              {/* Size */}
              <td className="px-4 py-3 text-gray-400">
                {formatBytes(doc.fileSize)}
              </td>

              {/* Modified */}
              <td className="px-4 py-3 text-gray-400">
                {timeAgo(doc.updatedAt)}
              </td>

              {/* Owner */}
              <td className="px-4 py-3 text-gray-400">
                {doc.uploadedBy.name}
              </td>

              {/* Actions */}
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">

                  {/* Edit button */}
                  <Link
                   href={doc.href }
                    className="p-1.5 rounded-lg text-gray-400 hover:text-violet-500 hover:bg-violet-50 transition opacity-100 group-hover:opacity-200"
                    title="Edit"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" strokeWidth="2" strokeLinecap="round" />
                      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" strokeWidth="2" />
                    </svg>
                  </Link>
                  {/* Star */}
                  <button
                    onClick={() => onToggleStar(doc.id)}
                    className="transition"
                  >
                    {starred[doc.id]
                      ? <span style={{ color: "#FBBF24" }}>★</span>
                      : <span className="text-gray-300 hover:text-gray-400">☆</span>}
                  </button>

                  {/* Trash */}
                  {onTrash && (
                    <button
                      onClick={() => onTrash(doc.id)}
                      className="text-gray-300 hover:text-red-400 transition"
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
  );
}