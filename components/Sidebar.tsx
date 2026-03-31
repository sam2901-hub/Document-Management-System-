// components/Sidebar.tsx
"use client";

import { slug } from "@/lib/slugs";
import Link from "next/link";
import { usePathname } from "next/navigation";

// ── Types ────────────────────────────────────────────────────
interface Category {
  id: number;
  document_category: string;
  description: string | null;
  status: "ACTIVE" | "INACTIVE";
  _count?: {
    documents: number;
  };
}

interface SidebarProps {
  categories?: Category[];
}

interface NavItem {
  icon: React.ReactNode;
  label: string;
  href: string;
}

// ── Nav Items ────────────────────────────────────────────────
const navItems: NavItem[] = [
  {
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <rect x="3" y="3" width="7" height="7" strokeWidth="2" rx="1" />
        <rect x="14" y="3" width="7" height="7" strokeWidth="2" rx="1" />
        <rect x="3" y="14" width="7" height="7" strokeWidth="2" rx="1" />
        <rect x="14" y="14" width="7" height="7" strokeWidth="2" rx="1" />
      </svg>
    ),
    label: "Dashboard",
    href: "/",
  },
  {
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" strokeWidth="2" />
        <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
    label: "All Documents",
    href:slug("/documents"),
  },
  {
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" strokeWidth="2" />
      </svg>
    ),
    label: "Starred",
    href:slug( "/starred"),
  },
  // {
  //   icon: (
  //     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
  //       <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  //     </svg>
  //   ),
  //   label: "Shared by Me",
  //   href: "/shared",
  // },
  // {
  //   icon: (
  //     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
  //       <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" strokeWidth="2" />
  //     </svg>
  //   ),
  //   label: "Shared with Me",
  //   href: "/shared-with-me",
  // },
  {
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <polyline points="3 6 5 6 21 6" strokeWidth="2" strokeLinecap="round" />
        <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" strokeWidth="2" />
        <path d="M10 11v6M14 11v6" strokeWidth="2" strokeLinecap="round" />
        <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" strokeWidth="2" />
      </svg>
    ),
    label: "Trash",
    href: slug("/trash"),
  },
  {
  icon: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  label: "Upload",
  href: slug( "/upload"),
},
// {
//   icon: (
//     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//       <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" strokeWidth="2" strokeLinecap="round" />
//       <circle cx="9" cy="7" r="4" strokeWidth="2" />
//       <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" strokeWidth="2" strokeLinecap="round" />
//     </svg>
//   ),
//   label: "Communicators",
//   href:  "/communicators",
// },

];

const categoryColors: Record<string, string> = {
  Contracts: "#C084FC",
  Invoices:  "#34D399",
  Reports:   "#60A5FA",
  "HR": "#F87171",
};

const fallbackCategories = ["Contracts", "Invoices", "Reports", "HR"];

// ── Sidebar ──────────────────────────────────────────────────
export default function Sidebar({ categories = [] }: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string): boolean => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <aside className="w-60 flex-shrink-0 bg-white border-r border-gray-200 ...">

      {/* ── Logo ── */}
      <div className="flex items-center gap-2 px-2 mb-8">
        <div className="w-8 h-8 rounded-lg bg-violet-500 flex items-center justify-center font-bold text-sm text-white">
          D
        </div>
       <span className="font-semibold tracking-tight text-base text-gray-900">
          DocVault
        </span>
      </div>

      {/* ── Main Nav ── */}
      <nav className="flex flex-col gap-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all ${
              isActive(item.href)
                ? "bg-violet-50 text-violet-600"
                : "text-gray-400 hover:text-gray-700 hover:bg-gray-100"
            }`}
          >
            <span className={`flex-shrink-0 ${isActive(item.href) ? "text-violet-300" : "text-white/40"}`}>
              {item.icon}
            </span>
            {item.label}
          </Link>
        ))}
      </nav>

      {/* ── Categories ── */}
      <div className="mt-6 border-t border-gray-200 pt-4">
        <div className="flex items-center justify-between px-3 mb-2">
        <p className="text-[10px] uppercase tracking-widest text-gray-400 px-3 mb-2">
            Categories
          </p>
          <Link
            href={slug("/categories")}
            className="text-[10px] text-violet-400 hover:text-violet-300 transition"
          >
            Manage
          </Link>
        </div>

        <div className="flex flex-col gap-1">
          {categories.length === 0
            ? fallbackCategories.map((name) => (
                <CategoryItem
                  key={name}
                  name={name}
                  count={0}
                  color={categoryColors[name] ?? "#888"}
                  pathname={pathname}
                />
              ))
            : categories.map((c) => (
                <CategoryItem
                  key={c.id}
                  name={c.document_category}
                  count={c._count?.documents ?? 0}
                  color={categoryColors[c.document_category] ?? "#888"}
                  pathname={pathname}
                />
              ))}
        </div>
      </div>

      {/* ── Storage Bar ── */}
      <div className="mt-auto pt-6">
  <div className="bg-gray-100 rounded-xl p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs text-gray-400 mb-1">Storage</p>
          <p className="text-sm font-medium mb-2 text-gray-800">38.6 <span className="text-gray-400 font-normal">/ 100 GB</span></p>
          </div>
         <div className="h-1.5 rounded-full bg-gray-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-violet-400 transition-all"
              style={{ width: "38.6%" }}
            />
          </div>
         <p className="text-[11px] text-gray-400 mt-1.5">61.4 GB free</p>
        </div>
      </div>

    </aside>
  );
}

// ── Category Item ────────────────────────────────────────────
interface CategoryItemProps {
  name: string;
  count: number;
  color: string;
  pathname: string;
}

function CategoryItem({ name, count, color, pathname }: CategoryItemProps) {
  const href = `/documents?category=${encodeURIComponent(name)}`;

  const isActive =
    pathname === (slug("/documents")) &&
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("category") === name;

  return (
    <Link
      href={href}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition text-sm ${
        isActive     
          ? "bg-violet-500/10 text-violet-300"
          : "text-gray-500 hover:text-gray-800 hover:bg-gray-100"
      }`}
    >
      <span
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ background: color }}
      />
      <span className="flex-1 truncate">{name}</span>
      {count > 0 && (
        <span className="text-[11px] text-black/25">{count}</span>
      )}
    </Link>
  );
}