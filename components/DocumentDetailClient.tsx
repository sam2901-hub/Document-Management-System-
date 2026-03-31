
// components/DocumentDetailClient.tsx
"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Prisma } from "@/app/generated/prisma/client";
import { slug } from "@/lib/slugs";

// ── Types ────────────────────────────────────────────────────
type DocumentWithRelations = Prisma.DocumentUploadGetPayload<{
  include: {
    category:   true;
    uploadedBy: { select: { id: true; name: true; email: true } };
  };
}>;

interface Category {
  id:                number;
  document_category: string;
}

interface DocumentDetailClientProps {
  document:   DocumentWithRelations;
  categories: Category[];
}

interface EditForm {
  title:       string;
  description: string;
  keywords:    string;
  customer:    string;
  categoryId:  string;
}

// ── Helpers ──────────────────────────────────────────────────
function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k     = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i     = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-IN", {
    day:   "2-digit",
    month: "short",
    year:  "numeric",
    hour:  "2-digit",
    minute:"2-digit",
  });
}

function getFileIcon(mimeType: string): string {
  if (mimeType.includes("pdf"))              return "📄";
  if (mimeType.includes("word")  ||
      mimeType.includes("docx"))             return "📝";
  if (mimeType.includes("sheet") ||
      mimeType.includes("xlsx"))             return "📊";
  if (mimeType.includes("presentation") ||
      mimeType.includes("pptx"))             return "🖼";
  if (mimeType.includes("image"))            return "🖼";
  return "📁";
}

function getTypeLabel(mimeType: string): string {
  if (mimeType.includes("pdf"))              return "PDF";
  if (mimeType.includes("word")  ||
      mimeType.includes("docx"))             return "DOCX";
  if (mimeType.includes("sheet") ||
      mimeType.includes("xlsx"))             return "XLSX";
  if (mimeType.includes("presentation") ||
      mimeType.includes("pptx"))             return "PPTX";
  return "FILE";
}

const categoryColors: Record<string, string> = {
  Contracts: "#C084FC",
  Invoices:  "#34D399",
  Reports:   "#60A5FA",
  "HR Docs": "#F87171",
};

// ── DocumentDetailClient ─────────────────────────────────────
export default function DocumentDetailClient({
  document: doc,
  categories,
}: DocumentDetailClientProps) {
  const router = useRouter();

  // ── state ──
  const [isEditing, setIsEditing]     = useState<boolean>(false);
  const [saving, setSaving]           = useState<boolean>(false);
  const [trashing, setTrashing]       = useState<boolean>(false);
  const [error, setError]             = useState<string>("");
  const [keywordInput, setKeywordInput] = useState<string>("");
  const [isStarred, setIsStarred]     = useState<boolean>(doc.isStarred);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);

  const [form, setForm] = useState<EditForm>({
    title:       doc.title,
    description: doc.description ?? "",
    keywords:    doc.keywords.join(","),
    customer:    doc.customer    ?? "",
    categoryId:  String(doc.categoryId),
  });

  const keywordList = form.keywords
    ? form.keywords.split(",").map((k) => k.trim()).filter(Boolean)
    : [];

  // ── keyword handlers ──
  const addKeyword = useCallback((raw: string) => {
    const trimmed = raw.trim().toLowerCase();
    if (!trimmed) return;
    setForm((prev) => {
      const existing = prev.keywords
        ? prev.keywords.split(",").map((k) => k.trim()).filter(Boolean)
        : [];
      if (existing.includes(trimmed)) return prev;
      return { ...prev, keywords: [...existing, trimmed].join(",") };
    });
    setKeywordInput("");
  }, []);

  const removeKeyword = useCallback((keyword: string) => {
    setForm((prev) => {
      const updated = prev.keywords
        .split(",")
        .map((k) => k.trim())
        .filter((k) => k && k !== keyword);
      return { ...prev, keywords: updated.join(",") };
    });
  }, []);

  const handleKeywordKeyDown = useCallback((
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Enter" || e.key === "," || e.key === " ") {
      e.preventDefault();
      addKeyword(keywordInput);
    }
    if (e.key === "Backspace" && keywordInput === "") {
      setForm((prev) => {
        const existing = prev.keywords
          .split(",").map((k) => k.trim()).filter(Boolean);
        existing.pop();
        return { ...prev, keywords: existing.join(",") };
      });
    }
  }, [keywordInput, addKeyword]);

  // ── form change ──
  const handleChange = useCallback((
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target as { name: keyof EditForm; value: string };
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  // ── save details ──
  const handleSave = async () => {
    if (!form.title.trim()) { setError("Title is required"); return; }
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/documents/${doc.id}`, {
        method:  "PUT",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          title:       form.title.trim(),
          description: form.description.trim() || null,
          keywords:    form.keywords
            .split(",").map((k) => k.trim()).filter(Boolean),
          customer:    form.customer.trim() || null,
          categoryId:  Number(form.categoryId),
        }),
      });
      if (!res.ok) throw new Error("Failed to save");
      setIsEditing(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  // ── toggle star ──
  const toggleStar = async () => {
    const newVal = !isStarred;
    setIsStarred(newVal);
    await fetch(`/api/documents/${doc.id}`, {
      method:  "PUT",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ isStarred: newVal }),
    });
  };

  // ── move to trash ──
  const handleTrash = async () => {
    setTrashing(true);
    await fetch(`/api/documents/${doc.id}`, {
      method:  "PUT",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ isTrashed: true }),
    });
    router.push(slug("/documents"))
  };

  // ── replace file ──
  const handleReplaceFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file",       file);
    formData.append("title",      form.title);
    formData.append("categoryId", form.categoryId);
    formData.append("description",form.description);
    formData.append("keywords",   form.keywords);
    formData.append("customer",   form.customer);
    formData.append("replaceId",  String(doc.id));

    const res = await fetch("/api/upload", {
      method: "POST",
      body:   formData,
    });

    if (res.ok) {
      router.refresh();
    }
  };

  const color = categoryColors[doc.category.document_category] ?? "#888";

  return (
    <div className="px-6 py-6 max-w-5xl mx-auto space-y-5">

      {/* ── Header ── */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M19 12H5M12 5l-7 7 7 7" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
        <h1 className="text-base font-semibold text-gray-900 flex-1 truncate">
          {doc.title}
        </h1>

        {/* Actions */}
        <div className="flex items-center gap-2">

          {/* Star */}
          <button
            onClick={toggleStar}
            className="p-2 rounded-lg hover:bg-gray-100 transition text-lg"
          >
            {isStarred
              ? <span style={{ color: "#FBBF24" }}>★</span>
              : <span className="text-gray-300">☆</span>}
          </button>

          {/* Edit / Save */}
          {isEditing ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => { setIsEditing(false); setError(""); }}
                className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-600 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-3 py-1.5 rounded-lg bg-violet-500 hover:bg-violet-600 text-xs text-white font-medium transition disabled:opacity-50 flex items-center gap-1.5"
              >
                {saving ? (
                  <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                ) : (
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M20 6L9 17l-5-5" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                )}
                Save
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-600 hover:bg-gray-50 transition"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" strokeWidth="2" strokeLinecap="round" />
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" strokeWidth="2" />
              </svg>
              Edit
            </button>
          )}

          {/* Trash */}
          {showDeleteConfirm ? (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-red-500">Move to trash?</span>
              <button
                onClick={handleTrash}
                disabled={trashing}
                className="px-2 py-1 rounded-lg bg-red-50 text-red-500 text-xs hover:bg-red-100 transition"
              >
                {trashing ? "…" : "Yes"}
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-2 py-1 rounded-lg bg-gray-100 text-gray-500 text-xs hover:bg-gray-200 transition"
              >
                No
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition"
              title="Move to trash"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <polyline points="3 6 5 6 21 6" strokeWidth="2" strokeLinecap="round" />
                <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" strokeWidth="2" />
                <path d="M10 11v6M14 11v6" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-100">
          <svg className="w-4 h-4 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" strokeWidth="2" />
            <path d="M12 8v4M12 16h.01" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <p className="text-xs text-red-600">{error}</p>
        </div>
      )}

      {/* ── Main content ── */}
      <div className="grid grid-cols-3 gap-5">

        {/* ── Left — File info ── */}
        <div className="space-y-4">

          {/* File card */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col items-center gap-3">
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl"
              style={{ background: color + "22" }}
            >
              {getFileIcon(doc.mimeType)}
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-900 break-all">
                {doc.fileName}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {formatBytes(doc.fileSize)}
              </p>
            </div>
            <span
              className="text-xs font-medium px-2.5 py-1 rounded-lg"
              style={{ background: color + "22", color }}
            >
              {getTypeLabel(doc.mimeType)}
            </span>

            {/* Download */}
            <a
              href={doc.filePath}
              download={doc.fileName}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-violet-500 hover:bg-violet-600 text-sm font-medium text-white transition"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Download
            </a>

            {/* Replace file */}
            <label className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition cursor-pointer">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeWidth="2" strokeLinecap="round" />
              </svg>
              Replace File
              <input
                type="file"
                className="hidden"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.png,.jpg,.jpeg"
                onChange={handleReplaceFile}
              />
            </label>
          </div>

          {/* Meta info */}
          {/* <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Info
            </p>
            {[
              { label: "Uploaded by", value: doc.uploadedBy.name },
              { label: "Created",     value: formatDate(doc.createdAt) },
              { label: "Modified",    value: formatDate(doc.updatedAt) },
              { label: "Status",      value: doc.status },
            ].map((row) => (
              <div key={row.label}>
                <p className="text-[10px] text-gray-400 uppercase tracking-wide">
                  {row.label}
                </p>
                <p className="text-sm text-gray-700 mt-0.5">{row.value}</p>
              </div>
            ))}
          </div> */}
        </div>

        {/* ── Right — Editable details ── */}
        <div className="col-span-2 bg-white border border-gray-200 rounded-2xl p-6 space-y-5">
          <p className="text-sm font-medium text-gray-900">Document Details</p>

          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">
              Title {isEditing && <span className="text-red-400">*</span>}
            </label>
            {isEditing ? (
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition"
              />
            ) : (
              <p className="text-sm text-gray-800">{doc.title}</p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">
              Category
            </label>
            {isEditing ? (
              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.document_category}
                  </option>
                ))}
              </select>
            ) : (
              <span
                className="inline-flex text-xs font-medium px-2.5 py-1 rounded-lg"
                style={{ background: color + "22", color }}
              >
                {doc.category.document_category}
              </span>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">
              Description
            </label>
            {isEditing ? (
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={3}
                placeholder="Add a description…"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition resize-none"
              />
            ) : (
              <p className="text-sm text-gray-600">
                {doc.description ?? (
                  <span className="text-gray-300 italic">No description</span>
                )}
              </p>
            )}
          </div>

          {/* Keywords */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">
              Keywords
            </label>
            {isEditing ? (
              <>
                <div
                  className="w-full min-h-[42px] px-2 py-1.5 rounded-xl border border-gray-200 focus-within:border-violet-400 focus-within:ring-2 focus-within:ring-violet-100 transition bg-white flex flex-wrap gap-1.5 cursor-text"
                  onClick={() => document.getElementById("kw-edit-input")?.focus()}
                >
                  {keywordList.map((kw) => (
                    <span
                      key={kw}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-violet-50 border border-violet-100 text-xs text-violet-600 font-medium"
                    >
                      {kw}
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); removeKeyword(kw); }}
                        className="text-violet-400 hover:text-violet-700 transition"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path d="M18 6L6 18M6 6l12 12" strokeWidth="2.5" strokeLinecap="round" />
                        </svg>
                      </button>
                    </span>
                  ))}
                  <input
                    id="kw-edit-input"
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={handleKeywordKeyDown}
                    onBlur={() => { if (keywordInput.trim()) addKeyword(keywordInput); }}
                    placeholder={keywordList.length === 0 ? "Add keywords…" : ""}
                    className="flex-1 min-w-[120px] bg-transparent text-sm text-gray-900 placeholder-gray-400 outline-none py-0.5 px-1"
                  />
                </div>
                <p className="text-[10px] text-gray-400 mt-1">
                  Press{" "}
                  <kbd className="px-1 py-0.5 rounded bg-gray-100 text-gray-500 text-[10px]">Enter</kbd>,{" "}
                  <kbd className="px-1 py-0.5 rounded bg-gray-100 text-gray-500 text-[10px]">Space</kbd> or{" "}
                  <kbd className="px-1 py-0.5 rounded bg-gray-100 text-gray-500 text-[10px]">,</kbd>{" "}
                  to add
                </p>
              </>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {doc.keywords.length > 0 ? (
                  doc.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="px-2.5 py-1 rounded-lg bg-gray-100 text-xs text-gray-600"
                    >
                      {kw}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-gray-300 italic">No keywords</span>
                )}
              </div>
            )}
          </div>

          {/* Customer */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">
              Customer / Client
            </label>
            {isEditing ? (
              <input
                type="text"
                name="customer"
                value={form.customer}
                onChange={handleChange}
                placeholder="e.g. Nexus Corp"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition"
              />
            ) : (
              <p className="text-sm text-gray-600">
                {doc.customer ?? (
                  <span className="text-gray-300 italic">No customer</span>
                )}
              </p>
            )}
          </div>
        </div>
      </div>
     </div>
  );
}
