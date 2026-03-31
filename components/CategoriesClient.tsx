// components/CategoriesClient.tsx
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { CategoryWithCount } from "@/types/categories";

// ── Types ────────────────────────────────────────────────────
interface CategoriesClientProps {
  categories: CategoryWithCount[];
}

interface CategoryForm {
  document_category: string;
  description:       string;
}

const categoryColors: Record<string, string> = {
  Contracts: "#C084FC",
  Invoices:  "#34D399",
  Reports:   "#60A5FA",
  "HR Docs": "#F87171",
};

const defaultColors = [
  "#C084FC", "#34D399", "#60A5FA", "#F87171",
  "#FB923C", "#FACC15", "#4ADE80", "#22D3EE",
];

function getColor(name: string, index: number): string {
  return categoryColors[name] ?? defaultColors[index % defaultColors.length];
}

function timeAgo(date: Date | string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60)     return "Just now";
  if (seconds < 3600)   return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400)  return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(date).toLocaleDateString();
}

// ── CategoriesClient ─────────────────────────────────────────
export default function CategoriesClient({ categories }: CategoriesClientProps) {
  const router                       = useRouter();
  const [isPending, startTransition] = useTransition();

  // modal state
  const [showModal, setShowModal]   = useState<boolean>(false);
  const [editTarget, setEditTarget] = useState<CategoryWithCount | null>(null);
  const [deleting, setDeleting]     = useState<number | null>(null);
  const [saving, setSaving]         = useState<boolean>(false);
  const [error, setError]           = useState<string>("");

  // form state
  const [form, setForm] = useState<CategoryForm>({
    document_category: "",
    description:       "",
  });

  // ── open create modal ──
  const openCreate = () => {
    setEditTarget(null);
    setForm({ document_category: "", description: "" });
    setError("");
    setShowModal(true);
  };

  // ── open edit modal ──
  const openEdit = (cat: CategoryWithCount) => {
    setEditTarget(cat);
    setForm({
      document_category: cat.document_category,
      description:       cat.description ?? "",
    });
    setError("");
    setShowModal(true);
  };

  // ── close modal ──
  const closeModal = () => {
    setShowModal(false);
    setEditTarget(null);
    setError("");
  };

  // ── handle form change ──
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // ── save category (create or edit) ──
  const handleSave = async () => {
    if (!form.document_category.trim()) {
      setError("Category name is required");
      return;
    }

    setSaving(true);
    setError("");

    try {
      if (editTarget) {
        // update
        const res = await fetch(`/api/categories/${editTarget.id}`, {
          method:  "PUT",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({
            document_category: form.document_category.trim(),
            description:       form.description.trim() || null,
          }),
        });
        if (!res.ok) throw new Error("Failed to update category");
      } else {
        // create
        // TODO: replace with real session user id
        const res = await fetch("/api/categories", {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({
            document_category: form.document_category.trim(),
            description:       form.description.trim() || null,
            createdById:       "your-user-id-here",
          }),
        });
        if (!res.ok) throw new Error("Failed to create category");
      }

      closeModal();
      startTransition(() => router.refresh());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  // ── delete category ──
  const handleDelete = async (id: number) => {
    setDeleting(id);
    try {
      await fetch(`/api/categories/${id}`, { method: "DELETE" });
      startTransition(() => router.refresh());
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="px-6 py-6 space-y-6">

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-400 mt-0.5">
            {categories.length} categor{categories.length !== 1 ? "ies" : "y"}
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-violet-500 hover:bg-violet-600 transition px-4 py-2 rounded-xl text-sm font-medium text-white"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M12 5v14M5 12h14" strokeWidth="2" strokeLinecap="round" />
          </svg>
          New Category
        </button>
      </div>

      {/* ── Stats Row ── */}
      <div className="grid grid-cols-4 gap-4">
        {[
          {
            label: "Total Categories",
            value: categories.length,
            icon:  "▦",
            color: "text-violet-500",
            bg:    "bg-violet-50",
          },
          {
            label: "Total Documents",
            value: categories.reduce((sum, c) => sum + c._count.documents, 0),
            icon:  "📄",
            color: "text-blue-500",
            bg:    "bg-blue-50",
          },
          {
            label: "Most Documents",
            value: categories.reduce(
              (max, c) =>
                c._count.documents > max ? c._count.documents : max,
              0
            ),
            icon:  "★",
            color: "text-amber-500",
            bg:    "bg-amber-50",
          },
          {
            label: "Empty Categories",
            value: categories.filter((c) => c._count.documents === 0).length,
            icon:  "○",
            color: "text-gray-400",
            bg:    "bg-gray-50",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center gap-4"
          >
            <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center text-lg ${stat.color}`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-xs text-gray-400">{stat.label}</p>
              <p className="text-xl font-semibold text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Categories Grid ── */}
      {categories.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-gray-300 gap-3">
          <span className="text-5xl">📁</span>
          <p className="text-sm text-gray-400">No categories yet</p>
          <button
            onClick={openCreate}
            className="mt-2 text-xs text-violet-500 hover:text-violet-600 transition"
          >
            Create your first category →
          </button>
        </div>
      ) : (
        <div
          className={`grid grid-cols-3 gap-4 transition-opacity ${
            isPending ? "opacity-50" : "opacity-100"
          }`}
        >
          {categories.map((cat, index) => {
            const color = getColor(cat.document_category, index);
            return (
              <div
                key={cat.id}
                className="bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-sm transition group"
              >
                {/* Card header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                      style={{ background: color + "22" }}
                    >
                      📁
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {cat.document_category}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {cat._count.documents} document{cat._count.documents !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                    <button
                      onClick={() => openEdit(cat)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
                      title="Edit"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" strokeWidth="2" strokeLinecap="round" />
                        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" strokeWidth="2" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      disabled={deleting === cat.id}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition disabled:opacity-40"
                      title="Delete"
                    >
                      {deleting === cat.id ? (
                        <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                      ) : (
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <polyline points="3 6 5 6 21 6" strokeWidth="2" strokeLinecap="round" />
                          <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" strokeWidth="2" />
                          <path d="M10 11v6M14 11v6" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs text-gray-400 mb-4 min-h-[32px]">
                  {cat.description ?? "No description"}
                </p>

                {/* Progress bar */}
                <div className="mb-3">
                  <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(
                          (cat._count.documents /
                            Math.max(
                              ...categories.map((c) => c._count.documents),
                              1
                            )) *
                            100,
                          100
                        )}%`,
                        background: color,
                      }}
                    />
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-gray-400">
                    By {cat.createdBy.name}
                  </span>
                  <span className="text-[11px] text-gray-400">
                    {timeAgo(cat.createdAt)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Modal ── */}
      {showModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">

            {/* Modal header */}
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-gray-900">
                {editTarget ? "Edit Category" : "New Category"}
              </h2>
              <button
                onClick={closeModal}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M18 6L6 18M6 6l12 12" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* Form */}
            <div className="space-y-4">

              {/* Category name */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Category Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="document_category"
                  value={form.document_category}
                  onChange={handleChange}
                  placeholder="e.g. Contracts"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="What kind of documents go here?"
                  rows={3}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition resize-none"
                />
              </div>

              {/* Error */}
              {error && (
                <p className="text-xs text-red-500 bg-red-50 px-3 py-2 rounded-lg">
                  {error}
                </p>
              )}
            </div>

            {/* Modal footer */}
            <div className="flex items-center gap-2 mt-6">
              <button
                onClick={closeModal}
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 disabled:opacity-60 disabled:cursor-not-allowed text-sm font-medium text-white transition flex items-center justify-center gap-2"
              >
                {saving ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Saving…
                  </>
                ) : (
                  editTarget ? "Save Changes" : "Create Category"
                )}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}


