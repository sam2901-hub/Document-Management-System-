    // components/DashboardClient.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import DocTable from "./DocTable";

import type {
  DashboardData,
  CategoryWithCount,
  DocumentWithRelations,
  ActivityDoc,
} from "@/types/dashboard";
import { slug } from "@/lib/slugs";

// ── Types ────────────────────────────────────────────────────
interface User {
  id:    string;
  name:  string;
  email: string;
}

interface Category {
  id:                number;
  document_category: string;
  description:       string | null;
  status:            "ACTIVE" | "INACTIVE";
  _count?:            { documents: number };
}

interface Document {
  id:          number;
  title:       string;
  fileName:    string;
  filePath:    string;
  fileSize:    number;
  mimeType:    string;
  description: string | null;
  keywords:    string[];
  customer:    string | null;
  isStarred:   boolean;
  isTrashed:   boolean;
  status:      "ACTIVE" | "INACTIVE";
  createdAt:   Date;
  updatedAt:   Date;
  categoryId:  number;
  category:    Category;
  uploadedBy:  User;
}

// interface DashboardData {
//   totalDocuments:   number;
//   starredDocuments: number;
//   trashedDocuments: number;
//   categories:       Category[];
//   recentDocuments:  Document[];
//   recentActivity:   (Document & { uploadedBy: { name: string } })[];
// }

interface DashboardClientProps {
  data: DashboardData;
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

// accepts Date directly — no need to convert
function timeAgo(date: Date | string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60)     return "Just now";
  if (seconds < 3600)   return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400)  return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(date).toLocaleDateString();
}

// ── Stat Card ────────────────────────────────────────────────
function StatCard({
  label,
  value,
  sub,
  up,
}: {
  label: string;
  value: string | number;
  sub:   string;
  up:    boolean;
}) {
  return (
  <div className="bg-white border border-gray-200 rounded-2xl p-4">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-2xl font-semibold tracking-tight text-gray-900">{value}</p>
      <p className={`text-xs mt-1 ${up ? "text-emerald-400" : "text-white/30"}`}>
        {up ? "↑ " : ""}{sub}
      </p>
    </div>
  );
}

// ── Dashboard Client ─────────────────────────────────────────
export default function DashboardClient({ data }: DashboardClientProps) {
  const {
    totalDocuments,
    starredDocuments,
    trashedDocuments,
    categories,
    recentDocuments,
    recentActivity,
  } = data;

  const [view, setView]       = useState<"list" | "grid">("list");
  const [starred, setStarred] = useState<Record<number, boolean>>(
    Object.fromEntries(recentDocuments.map((d) => [d.id, d.isStarred]))
  );

  // toggle star — call API
  const toggleStar = async (id: number) => {
    const newVal = !starred[id];
    setStarred((prev) => ({ ...prev, [id]: newVal }));

    await fetch(`/api/documents/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isStarred: newVal }),
    });
  };

  // max doc count for bar width
 const maxCount = Math.max(...categories.map((c) => c._count?.documents ?? 0), 1);

  return (
    <div className="px-6 py-6 space-y-6">

      {/* ── Stats Row ── */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          label="Total Documents"
          value={totalDocuments.toLocaleString()}
          sub="All active documents"
          up={true}
        />
        <StatCard
          label="Starred"
          value={starredDocuments}
          sub="Marked as important"
          up={true}
        />
        <StatCard
          label="In Trash"
          value={trashedDocuments}
          sub="Pending deletion"
          up={false}
        />
        <StatCard
          label="Categories"
          value={categories.length}
          sub="Document types"
          up={true}
        />
      </div>

      {/* ── Analytics Row ── */}
      <div className="grid grid-cols-3 gap-4">

        {/* Category breakdown */}
       <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-medium text-gray-900 mb-4">By Category</p>
            <Link
              href={slug("/categories")}
              className="text-xs text-violet-400 hover:text-violet-300 transition"
            >
              Manage →
            </Link>
          </div>
          <div className="space-y-3">
            {categories.map((c) => (
              <div key={c.id}>
                <div className="flex justify-between text-xs text-white/50 mb-1">
                  <span>{c.document_category}</span>
                  <span>{c._count?.documents} files</span>
                </div>
                <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width:`${((c._count?.documents ?? 0) / maxCount) * 100}%`,
                      background: categoryColors[c.document_category] ?? "#888",
                    }}
                  />
                </div>
              </div>
            ))}
            {categories.length === 0 && (
              <p className="text-xs text-white/25 text-center py-4">
                No categories yet
              </p>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <p className="text-sm font-medium text-gray-900 mb-4">Recent Activity</p>
          <div className="space-y-3">
            {recentActivity.map((doc, i) => {
              const color =
                categoryColors[doc.category?.document_category ?? ""] ?? "#888";
              return (
                <div key={i} className="flex items-center gap-3">
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: color }}
                  />
                  <p className="text-sm text-white/60 flex-1">
                    <span className="text-gray-800">{doc.uploadedBy.name}</span>
                    {" "}uploaded{" "}
                    <span className="text-violet-500">{doc.title}</span>
                  </p>
                  <span className="text-xs text-white/25 flex-shrink-0">
                    {timeAgo(doc.updatedAt)}
                  </span>
                </div>
              );
            })}
            {recentActivity.length === 0 && (
              <p className="text-xs text-white/25 text-center py-4">
                No recent activity
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ── Recent Documents ── */}
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <p className="text-sm font-medium text-gray-900">Recent Documents</p>
          <div className="flex items-center gap-3">
            <Link
             href={slug("/documents")}    
              className="text-xs text-violet-400 hover:text-violet-300 transition"
            >
              View all →
            </Link>

            {/* View toggle */}
            <div className="flex gap-1">
              {(["list", "grid"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`p-1.5 rounded-lg transition ${
                    view === v ? "bg-white/10" : "hover:bg-white/5"
                  }`}
                >
                  {v === "list" ? (
                    <svg className="w-4 h-4 text-white/50" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 text-white/50" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zm0 8a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zm6-8a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2h-2zm0 8a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2h-2z" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

       <DocTable
  docs={recentDocuments}
  view={view}
  starred={starred}
  onToggleStar={toggleStar}
  formatBytes={formatBytes}
  timeAgo={timeAgo}
  categoryColors={categoryColors}
/>
      </div>

    </div>
  );
}