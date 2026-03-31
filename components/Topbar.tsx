// components/Topbar.tsx
"use client";

import { usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { slug } from "@/lib/slugs";

// ── Types ────────────────────────────────────────────────────
interface TopbarProps {
    userName?: string;
    userEmail?: string;
    userInitials?: string;
}

// ── Page Titles ──────────────────────────────────────────────
const pageTitles: Record<string, string> = {
    "/": "Dashboard",
    "/documents": "All Documents",
    "/starred": "Starred",
    "/shared": "Shared by Me",
    "/shared-with-me": "Shared with Me",
    "/trash": "Trash",
    "/categories": "Categories",
    "/communicators": "Communicators",
};

// ── Topbar ───────────────────────────────────────────────────
export default function Topbar({
    userName = "You",
    userEmail = "admin@docvault.com",
    userInitials = "YO",
}: TopbarProps) {
    const pathname = usePathname();
    const [search, setSearch] = useState<string>("");
    const [dropdownOpen, setDropdown] = useState<boolean>(false);
    const [uploading, setUploading] = useState<boolean>(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // get title — check exact match first, then startsWith
    const title =
        pageTitles[pathname] ??
        Object.entries(pageTitles).find(([key]) =>
            pathname.startsWith(key) && key !== "/"
        )?.[1] ??
        "DocVault";

    // close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setDropdown(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // handle search — push to URL
    const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && search.trim()) {
            window.location.href = `/documents?search=${encodeURIComponent(search.trim())}`;
        }
    };

    // handle file upload click
    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    // handle file selected
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        // TODO: replace with your real upload API call
        await new Promise((r) => setTimeout(r, 1500)); // simulate upload
        setUploading(false);

        // reset input so same file can be re-selected
        e.target.value = "";
        alert(`"${file.name}" uploaded successfully!`);
    };

    return (
        <header className="flex items-center gap-4 px-6 py-3.5 border-b border-gray-200 bg-white border-b border-gray-200">

            {/* ── Page Title ── */}
            <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold text-gray-900">{title}</h1>

                {/* Breadcrumb for nested pages */}
                {pathname.includes("/documents/") && (
                    <div className="flex items-center gap-1 text-white/30 text-sm">
                        <span>/</span>
                        <Link href={(slug("/documents"))} className="hover:text-white/60 transition">
                            Documents
                        </Link>
                        <span>/</span>
                        <span className="text-white/60">Detail</span>
                    </div>
                )}
            </div>

            {/* ── Search ── */}
            <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 hover:border-gray-300 focus-within:border-violet-400 rounded-xl px-3 py-2 ml-2 w-72 transition-all">
                <svg
                    className="w-4 h-4 text-white/30 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <circle cx="11" cy="11" r="8" strokeWidth="2" />
                    <path d="m21 21-4.35-4.35" strokeWidth="2" />
                </svg>
                <input
                    type="text"
                    placeholder="Search documents…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={handleSearch}
                    className="bg-transparent text-sm text-gray-600 placeholder-gray-400 outline-none flex-1"
                />
                {search && (
                    <button
                        onClick={() => setSearch("")}
                        className="text-white/25 hover:text-white/50 transition"
                    >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path d="M18 6L6 18M6 6l12 12" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                    </button>
                )}
            </div>

            {/* ── Right Side ── */}
            <div className="flex items-center gap-3 ml-auto">

                {/* Notification Bell */}
                <button className="relative p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    {/* notification dot */}
                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-violet-400" />
                </button>

                {/* Upload Button */}
                <Link
                    href={slug("/upload")}
                    className="flex items-center gap-2 bg-violet-500 hover:bg-violet-600 transition px-4 py-2 rounded-xl text-sm font-medium text-white"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M12 5v14M5 12l7-7 7 7" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    Upload
                </Link>
              

            {/* hidden file input */}
            <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.png,.jpg,.jpeg"
                onChange={handleFileChange}
            />

            {/* Avatar + Dropdown */}
            <div className="relative" ref={dropdownRef}>
                <button
                    onClick={() => setDropdown((prev) => !prev)}
                    className="flex items-center gap-2 rounded-xl hover:bg-white/5 transition p-1 pr-2"
                >
                    <div className="w-8 h-8 rounded-full bg-amber-400 flex items-center justify-center text-xs font-bold text-amber-900 flex-shrink-0">
                        {userInitials}
                    </div>
                    <svg
                        className={`w-3.5 h-3.5 text-white/30 transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path d="M6 9l6 6 6-6" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                </button>

                {/* Dropdown Menu */}
                {dropdownOpen && (
                    <div className="absolute right-0 top-12 w-52 bbg-white border border-gray-200 shadow-lg  rounded-xl shadow-xl z-50 overflow-hidden">

                        {/* User info */}
                        <div className="px-4 py-3 border-b border-gray-200">
                            <p className="text-sm font-medium text-gray-900">{userName}</p>
                            <p className="text-xs text-gray-400 truncate">{userEmail}</p>
                        </div>

                        {/* Menu items */}
                        <div className="py-1">
                            {[
                                { label: "Profile", icon: "👤", href: "/profile" },
                                { label: "Settings", icon: "⚙️", href: "/settings" },
                            ].map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setDropdown(false)}
                                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition"
                                >
                                    <span className="text-base">{item.icon}</span>
                                    {item.label}
                                </Link>
                            ))}
                        </div>

                        {/* Logout */}
                        <div className="border-t border-gray-100 py-1">
                            <button
                                onClick={() => {
                                    setDropdown(false);
                                    // TODO: call your logout/signout here
                                }}
                                className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-white/5 transition w-full text-left"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" strokeWidth="2" strokeLinecap="round" />
                                </svg>
                                Logout
                            </button>
                        </div>

                    </div>
                )}
            </div>
        </div>

        </header >
    );
}