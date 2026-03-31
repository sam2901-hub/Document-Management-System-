"use client";

import { useState, useRef, useCallback, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { UploadedFile, UploadForm } from "@/types/upload";
import { slug } from "@/lib/slugs";

interface Category {
  id: number;
  document_category: string;
}

interface UploadClientProps {
  categories: Category[];
}

// ── Helpers ──────────────────────────────────────────────────
function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function getFileIcon(type: string): string {
  if (type.includes("pdf")) return "📄";
  if (type.includes("word") || type.includes("docx")) return "📝";
  if (type.includes("sheet") || type.includes("xlsx")) return "📊";
  if (type.includes("presentation") || type.includes("pptx")) return "🖼";
  if (type.includes("image")) return "🖼";
  return "📁";
}

function getTypeLabel(type: string): string {
  if (type.includes("pdf")) return "PDF";
  if (type.includes("word") || type.includes("docx")) return "DOCX";
  if (type.includes("sheet") || type.includes("xlsx")) return "XLSX";
  if (type.includes("presentation") || type.includes("pptx")) return "PPTX";
  if (type.includes("image")) return "Image";
  return "File";
}

const ACCEPTED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "image/png",
  "image/jpeg",
  "image/jpg",
];

const MAX_SIZE = 50 * 1024 * 1024;

// ── UploadClient ─────────────────────────────────────────────
export default function UploadClient({ categories }: UploadClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── all hooks at top ──
  const [file, setFile] = useState<File | null>(null);
  const [fileInfo, setFileInfo] = useState<UploadedFile | null>(null);
  const [dragging, setDragging] = useState<boolean>(false);
  const [uploading, setUploading] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<boolean>(false);
  const [keywordInput, setKeywordInput] = useState<string>("");
  const [form, setForm] = useState<UploadForm>({
    title: "",
    description: "",
    keywords: "",
    customer: "",
    categoryId: "",
  });

  const keywordList = form.keywords
    ? form.keywords.split(",").map((k) => k.trim()).filter(Boolean)
    : [];

  // ── keyword helpers ──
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
        .split(",").map((k) => k.trim())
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

  // ── file handlers ──
  const handleFile = useCallback((selected: File) => {
    setError("");
    if (!ACCEPTED_TYPES.includes(selected.type)) {
      setError("File type not supported. Please upload PDF, Word, Excel, PowerPoint, or image.");
      return;
    }
    if (selected.size > MAX_SIZE) {
      setError(`File too large. Max size is ${formatBytes(MAX_SIZE)}.`);
      return;
    }
    setFile(selected);
    setFileInfo({ name: selected.name, size: selected.size, type: selected.type });
    setForm((prev) => ({
      ...prev,
      title: prev.title || selected.name.replace(/\.[^/.]+$/, ""),
    }));
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault(); setDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault(); setDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) handleFile(dropped);
  }, [handleFile]);

  const handleChange = useCallback((
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ): void => {
    const { name, value } = e.target as { name: keyof UploadForm; value: string };
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  const removeFile = useCallback(() => {
    setFile(null);
    setFileInfo(null);
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  // ── submit ──
  const handleUpload = async (): Promise<void> => {
    if (!file) { setError("Please select a file."); return; }
    if (!form.title.trim()) { setError("Title is required."); return; }
    if (!form.categoryId) { setError("Please select a category."); return; }

    setUploading(true);
    setError("");
    setProgress(0);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", form.title.trim());
      formData.append("description", form.description.trim());
      formData.append("keywords", form.keywords);
      formData.append("customer", form.customer.trim());
      formData.append("categoryId", form.categoryId);

      const progressInterval = setInterval(() => {
        setProgress((prev) => (prev < 85 ? prev + 10 : prev));
      }, 200);

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      clearInterval(progressInterval);
      setProgress(100);

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");

      setSuccess(true);
      setTimeout(() => {
        startTransition(() => router.push(slug("/documents")));
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
      setProgress(0);
    } finally {
      setUploading(false);
    }
  };

  // ── success screen ──
  if (success) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 py-32">
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
          <svg className="w-8 h-8 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M20 6L9 17l-5-5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 className="text-lg font-semibold text-gray-900">Upload Successful!</h2>
        <p className="text-sm text-gray-400">Redirecting to documents…</p>
      </div>
    );
  }

  // ── render ──
  return (
    <div className="h-full overflow-y-auto px-6 py-6">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">

          {/* ── Header ── */}
        

          <div className="p-6 space-y-2">
 
            <h1 className="text-base font-semibold text-gray-900">
              Upload Document
            </h1>
       
            {/* ── Drop Zone ── */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">
                File <span className="text-red-400">*</span>
              </label>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => { if (!file) fileInputRef.current?.click(); }}
                className={`border-2 border-dashed rounded-xl transition-all ${dragging
                    ? "border-violet-400 bg-violet-50 scale-[1.01]"
                    : file
                      ? "border-emerald-300 bg-emerald-50"
                      : "border-gray-200 hover:border-violet-300 hover:bg-gray-50 cursor-pointer"
                  }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.png,.jpg,.jpeg"
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    const f = e.target.files?.[0];
                    if (f) handleFile(f);
                  }}
                />

                {file && fileInfo ? (
                  // ── file selected ──
                  <div className="flex items-center gap-4 px-5 py-4">
                    <div className="w-12 h-12 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-2xl shadow-sm flex-shrink-0">
                      {getFileIcon(fileInfo.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {fileInfo.name}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {formatBytes(fileInfo.size)} · {getTypeLabel(fileInfo.type)}
                      </p>
                    </div>
                    <button
                      onClick={(e: React.MouseEvent) => {
                        e.stopPropagation();
                        removeFile();
                      }}
                      className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-600 transition px-3 py-1.5 rounded-lg hover:bg-red-50 flex-shrink-0"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M18 6L6 18M6 6l12 12" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                      Remove
                    </button>
                  </div>
                ) : (
                  // ── empty drop zone ──
                  <div className="flex items-center gap-4 px-5 py-4">
                    <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-xl flex-shrink-0">📁</div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        Drop your file here or <span className="text-violet-500">browse</span>
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        PDF, Word, Excel, PowerPoint, PNG, JPG — max 50MB
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ── Two column ── */}
            <div className="grid grid-cols-2 gap-4">

              {/* Title */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Title <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Q1 Financial Report"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Category <span className="text-red-400">*</span>
                </label>
                <select
                  name="categoryId"
                  value={form.categoryId}
                  onChange={handleChange}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition bg-white cursor-pointer"
                >
                  <option value="">Select a category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.document_category}
                    </option>
                  ))}
                </select>
              </div>

              {/* Customer */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Customer / Client
                </label>
                <input
                  type="text"
                  name="customer"
                  value={form.customer}
                  onChange={handleChange}
                  placeholder="e.g. Nexus Corp"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition"
                />
              </div>

              {/* Keywords */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Keywords
                </label>
                <div
                  className="w-full min-h-[42px] px-2 py-1.5 rounded-xl border border-gray-200 focus-within:border-violet-400 focus-within:ring-2 focus-within:ring-violet-100 transition bg-white flex flex-wrap gap-1.5 cursor-text"
                  onClick={() => document.getElementById("kw-input")?.focus()}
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
                    id="kw-input"
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={handleKeywordKeyDown}
                    onBlur={() => { if (keywordInput.trim()) addKeyword(keywordInput); }}
                    placeholder={keywordList.length === 0 ? "Add keywords…" : ""}
                    className="flex-1 min-w-[80px] bg-transparent text-sm text-gray-900 placeholder-gray-400 outline-none py-0.5 px-1"
                  />
                </div>
                <p className="text-[10px] text-gray-400 mt-1">
                  Press{" "}
                  <kbd className="px-1 py-0.5 rounded bg-gray-100 text-gray-500 text-[10px]">Enter</kbd>{" "}
                  <kbd className="px-1 py-0.5 rounded bg-gray-100 text-gray-500 text-[10px]">Space</kbd> or{" "}
                  <kbd className="px-1 py-0.5 rounded bg-gray-100 text-gray-500 text-[10px]">,</kbd>{" "}
                  to add
                </p>
              </div>
            </div>

            {/* Description — full width */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">
                Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Brief description of this document…"
                rows={3}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition resize-none"
              />
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-100">
                <svg className="w-4 h-4 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" strokeWidth="2" />
                  <path d="M12 8v4M12 16h.01" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <p className="text-xs text-red-600">{error}</p>
              </div>
            )}

            {/* Progress */}
            {uploading && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Uploading…</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-violet-500 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

          </div>

          {/* ── Footer ── */}
          <div className="px-6 py-2 border-t border-gray-100 flex items-center gap-3 bg-gray-50">
            <button
              onClick={() => router.back()}
              className="px-5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-600 hover:bg-gray-100 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleUpload}
              disabled={uploading || isPending}
              className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium text-white transition"
            >
              {uploading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Uploading…
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M12 5v14M5 12l7-7 7 7" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  Upload Document
                </>
              )}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
