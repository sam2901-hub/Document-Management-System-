// // components/CommunicatorsClient.tsx
// "use client";

// import { useState, useTransition } from "react";
// import { useRouter, usePathname } from "next/navigation";
// import type { Communicator, CommunicatorForm } from "@/types/communicators";
// import { emptyCommunicatorForm } from "@/types/communicators";

// // ── Types ────────────────────────────────────────────────────
// interface CommunicatorsData {
//   communicators: Communicator[];
//   total:         number;
//   page:          number;
//   totalPages:    number;
// }

// interface SearchParams {
//   search?: string;
//   page?:   string;
// }

// interface CommunicatorsClientProps {
//   data:         CommunicatorsData;
//   searchParams: SearchParams;
// }

// // ── Helpers ──────────────────────────────────────────────────
// function getInitials(name: string): string {
//   return name
//     .split(" ")
//     .map((n) => n[0])
//     .join("")
//     .toUpperCase()
//     .slice(0, 2);
// }

// function getAvatarColor(name: string): string {
//   const colors = [
//     "bg-violet-100 text-violet-600",
//     "bg-blue-100 text-blue-600",
//     "bg-emerald-100 text-emerald-600",
//     "bg-amber-100 text-amber-600",
//     "bg-pink-100 text-pink-600",
//     "bg-cyan-100 text-cyan-600",
//   ];
//   const index = name.charCodeAt(0) % colors.length;
//   return colors[index];
// }

// function timeAgo(date: Date | string): string {
//   const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
//   if (seconds < 60)     return "Just now";
//   if (seconds < 3600)   return `${Math.floor(seconds / 60)}m ago`;
//   if (seconds < 86400)  return `${Math.floor(seconds / 3600)}h ago`;
//   if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
//   return new Date(date).toLocaleDateString();
// }

// // ── Form Field ───────────────────────────────────────────────
// function FormField({
//   label,
//   name,
//   value,
//   onChange,
//   placeholder,
//   required,
//   type = "text",
// }: {
//   label:       string;
//   name:        keyof CommunicatorForm;
//   value:       string;
//   onChange:    (e: React.ChangeEvent<HTMLInputElement>) => void;
//   placeholder?: string;
//   required?:   boolean;
//   type?:       string;
// }) {
//   return (
//     <div>
//       <label className="block text-xs font-medium text-gray-600 mb-1.5">
//         {label}{required && <span className="text-red-400 ml-0.5">*</span>}
//       </label>
//       <input
//         type={type}
//         name={name}
//         value={value}
//         onChange={onChange}
//         placeholder={placeholder}
//         className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition"
//       />
//     </div>
//   );
// }

// // ── CommunicatorsClient ──────────────────────────────────────
// export default function CommunicatorsClient({
//   data,
//   searchParams,
// }: CommunicatorsClientProps) {
//   const { communicators, total, page, totalPages } = data;

//   const router               = useRouter();
//   const pathname             = usePathname();
//   const [isPending, startTransition] = useTransition();

//   // modal state
//   const [showModal, setShowModal]   = useState<boolean>(false);
//   const [editTarget, setEditTarget] = useState<Communicator | null>(null);
//   const [viewTarget, setViewTarget] = useState<Communicator | null>(null);
//   const [deleting, setDeleting]     = useState<number | null>(null);
//   const [saving, setSaving]         = useState<boolean>(false);
//   const [error, setError]           = useState<string>("");
//   const [confirming, setConfirming] = useState<number | null>(null);

//   // form state
//   const [form, setForm] = useState<CommunicatorForm>(emptyCommunicatorForm);

//   // search state
//   const [searchInput, setSearchInput] = useState<string>(
//     searchParams.search ?? ""
//   );

//   // ── URL params ──
//   const updateParams = (updates: Record<string, string | undefined>) => {
//     const params = new URLSearchParams();
//     if (searchParams.search) params.set("search", searchParams.search);
//     if (searchParams.page)   params.set("page",   searchParams.page);

//     Object.entries(updates).forEach(([key, value]) => {
//       if (value) params.set(key, value);
//       else       params.delete(key);
//     });

//     if (!updates.page) params.set("page", "1");
//     startTransition(() => router.push(`${pathname}?${params.toString()}`));
//   };

//   // ── search submit ──
//   const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
//     if (e.key === "Enter") {
//       updateParams({ search: searchInput || undefined });
//     }
//   };

//   // ── open create ──
//   const openCreate = () => {
//     setEditTarget(null);
//     setForm(emptyCommunicatorForm);
//     setError("");
//     setShowModal(true);
//   };

//   // ── open edit ──
//   const openEdit = (c: Communicator) => {
//     setViewTarget(null);
//     setEditTarget(c);
//     setForm({
//       name:        c.name,
//       phone:       c.phone,
//       email:       c.email,
//       companyName: c.companyName ?? "",
//       address:     c.address    ?? "",
//       country:     c.country    ?? "",
//       state:       c.state      ?? "",
//       district:    c.district   ?? "",
//       taluka:      c.taluka     ?? "",
//       city:        c.city       ?? "",
//       pincode:     c.pincode    ?? "",
//     });
//     setError("");
//     setShowModal(true);
//   };

//   // ── form change ──
//   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
//   };

//   // ── save ──
//   const handleSave = async () => {
//     if (!form.name.trim())  { setError("Name is required");  return; }
//     if (!form.email.trim()) { setError("Email is required"); return; }
//     if (!form.phone.trim()) { setError("Phone is required"); return; }

//     setSaving(true);
//     setError("");

//     try {
//       const payload = {
//         name:        form.name.trim(),
//         phone:       form.phone.trim(),
//         email:       form.email.trim(),
//         companyName: form.companyName.trim() || null,
//         address:     form.address.trim()     || null,
//         country:     form.country.trim()     || null,
//         state:       form.state.trim()       || null,
//         district:    form.district.trim()    || null,
//         taluka:      form.taluka.trim()      || null,
//         city:        form.city.trim()        || null,
//         pincode:     form.pincode.trim()     || null,
//       };

//       if (editTarget) {
//         const res = await fetch(`/api/communicators/${editTarget.id}`, {
//           method:  "PUT",
//           headers: { "Content-Type": "application/json" },
//           body:    JSON.stringify(payload),
//         });
//         if (!res.ok) throw new Error("Failed to update communicator");
//       } else {
//         const res = await fetch("/api/communicators", {
//           method:  "POST",
//           headers: { "Content-Type": "application/json" },
//           body:    JSON.stringify(payload),
//         });
//         if (!res.ok) throw new Error("Failed to create communicator");
//       }

//       setShowModal(false);
//       startTransition(() => router.refresh());
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Something went wrong");
//     } finally {
//       setSaving(false);
//     }
//   };

//   // ── delete ──
//   const handleDelete = async (id: number) => {
//     setDeleting(id);
//     try {
//       await fetch(`/api/communicators/${id}`, { method: "DELETE" });
//       setConfirming(null);
//       startTransition(() => router.refresh());
//     } finally {
//       setDeleting(null);
//     }
//   };

//   return (
//     <div className="px-6 py-6 space-y-5">

//       {/* ── Toolbar ── */}
//       <div className="flex items-center gap-3">

//         {/* Search */}
//         <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 w-72 focus-within:border-violet-400 focus-within:ring-2 focus-within:ring-violet-100 transition">
//           <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//             <circle cx="11" cy="11" r="8" strokeWidth="2" />
//             <path d="m21 21-4.35-4.35" strokeWidth="2" />
//           </svg>
//           <input
//             type="text"
//             placeholder="Search by name, email, company…"
//             value={searchInput}
//             onChange={(e) => setSearchInput(e.target.value)}
//             onKeyDown={handleSearch}
//             className="bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none flex-1"
//           />
//           {searchInput && (
//             <button
//               onClick={() => {
//                 setSearchInput("");
//                 updateParams({ search: undefined });
//               }}
//               className="text-gray-400 hover:text-gray-600 transition"
//             >
//               <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path d="M18 6L6 18M6 6l12 12" strokeWidth="2" strokeLinecap="round" />
//               </svg>
//             </button>
//           )}
//         </div>

//         {/* Count */}
//         <p className="text-xs text-gray-400">
//           {isPending ? "Loading…" : `${total} communicator${total !== 1 ? "s" : ""}`}
//         </p>

//         {/* Add button */}
//         <button
//           onClick={openCreate}
//           className="ml-auto flex items-center gap-2 bg-violet-500 hover:bg-violet-600 transition px-4 py-2 rounded-xl text-sm font-medium text-white"
//         >
//           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//             <path d="M12 5v14M5 12h14" strokeWidth="2" strokeLinecap="round" />
//           </svg>
//           Add Communicator
//         </button>
//       </div>

//       {/* ── Table ── */}
//       <div className={`bg-white border border-gray-200 rounded-2xl overflow-hidden transition-opacity ${isPending ? "opacity-50" : "opacity-100"}`}>
//         {communicators.length === 0 ? (
//           <div className="flex flex-col items-center justify-center py-20 text-gray-300 gap-3">
//             <span className="text-5xl">👥</span>
//             <p className="text-sm text-gray-400">
//               {searchParams.search
//                 ? `No results for "${searchParams.search}"`
//                 : "No communicators yet"}
//             </p>
//             {!searchParams.search && (
//               <button
//                 onClick={openCreate}
//                 className="text-xs text-violet-500 hover:text-violet-600 transition"
//               >
//                 Add your first communicator →
//               </button>
//             )}
//           </div>
//         ) : (
//           <table className="w-full text-sm">
//             <thead>
//               <tr className="text-gray-400 text-xs border-b border-gray-100">
//                 <th className="text-left px-5 py-3 font-normal">Name</th>
//                 <th className="text-left px-4 py-3 font-normal">Company</th>
//                 <th className="text-left px-4 py-3 font-normal">Email</th>
//                 <th className="text-left px-4 py-3 font-normal">Phone</th>
//                 <th className="text-left px-4 py-3 font-normal">Location</th>
//                 <th className="text-left px-4 py-3 font-normal">Added</th>
//                 <th className="px-4 py-3" />
//               </tr>
//             </thead>
//             <tbody>
//               {communicators.map((c) => (
//                 <tr
//                   key={c.id}
//                   className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition group"
//                 >
//                   {/* Name + avatar */}
//                   <td className="px-5 py-3">
//                     <div className="flex items-center gap-3">
//                       <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 ${getAvatarColor(c.name)}`}>
//                         {getInitials(c.name)}
//                       </div>
//                       <button
//                         onClick={() => setViewTarget(c)}
//                         className="text-gray-800 hover:text-violet-600 font-medium transition text-left"
//                       >
//                         {c.name}
//                       </button>
//                     </div>
//                   </td>

//                   {/* Company */}
//                   <td className="px-4 py-3 text-gray-500">
//                     {c.companyName ?? (
//                       <span className="text-gray-300">—</span>
//                     )}
//                   </td>

//                   {/* Email */}
//                   <td className="px-4 py-3">
                    
//                       href={`mailto:${c.email}`}
//                       className="text-violet-500 hover:text-violet-600 transition"
//                     >
//                       {c.email}
//                     </a>
//                   </td>

//                   {/* Phone */}
//                   <td className="px-4 py-3">
                    
//                       href={`tel:${c.phone}`}
//                       className="text-gray-500 hover:text-gray-700 transition"
//                     >
//                       {c.phone}
//                     </a>
//                   </td>

//                   {/* Location */}
//                   <td className="px-4 py-3 text-gray-400 text-xs">
//                     {[c.city, c.state, c.country]
//                       .filter(Boolean)
//                       .join(", ") || <span className="text-gray-300">—</span>}
//                   </td>

//                   {/* Added */}
//                   <td className="px-4 py-3 text-gray-400 text-xs">
//                     {timeAgo(c.createdAt)}
//                   </td>

//                   {/* Actions */}
//                   <td className="px-4 py-3">
//                     <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">

//                       {/* View */}
//                       <button
//                         onClick={() => setViewTarget(c)}
//                         className="p-1.5 rounded-lg text-gray-400 hover:text-violet-500 hover:bg-violet-50 transition"
//                         title="View"
//                       >
//                         <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                           <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeWidth="2" />
//                           <circle cx="12" cy="12" r="3" strokeWidth="2" />
//                         </svg>
//                       </button>

//                       {/* Edit */}
//                       <button
//                         onClick={() => openEdit(c)}
//                         className="p-1.5 rounded-lg text-gray-400 hover:text-blue-500 hover:bg-blue-50 transition"
//                         title="Edit"
//                       >
//                         <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                           <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" strokeWidth="2" strokeLinecap="round" />
//                           <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" strokeWidth="2" />
//                         </svg>
//                       </button>

//                       {/* Delete */}
//                       {confirming === c.id ? (
//                         <div className="flex items-center gap-1">
//                           <span className="text-[10px] text-red-400">Sure?</span>
//                           <button
//                             onClick={() => handleDelete(c.id)}
//                             disabled={deleting === c.id}
//                             className="text-[10px] text-red-400 hover:text-red-600 px-1.5 py-0.5 rounded bg-red-50 transition"
//                           >
//                             {deleting === c.id ? "…" : "Yes"}
//                           </button>
//                           <button
//                             onClick={() => setConfirming(null)}
//                             className="text-[10px] text-gray-400 hover:text-gray-600 px-1.5 py-0.5 rounded bg-gray-100 transition"
//                           >
//                             No
//                           </button>
//                         </div>
//                       ) : (
//                         <button
//                           onClick={() => setConfirming(c.id)}
//                           className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition"
//                           title="Delete"
//                         >
//                           <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <polyline points="3 6 5 6 21 6" strokeWidth="2" strokeLinecap="round" />
//                             <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" strokeWidth="2" />
//                             <path d="M10 11v6M14 11v6" strokeWidth="2" strokeLinecap="round" />
//                           </svg>
//                         </button>
//                       )}
//                     </div>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         )}
//       </div>

//       {/* ── Pagination ── */}
//       {totalPages > 1 && (
//         <div className="flex items-center justify-between pt-1">
//           <p className="text-xs text-gray-400">
//             Page {page} of {totalPages}
//           </p>
//           <div className="flex items-center gap-2">
//             <button
//               disabled={page <= 1}
//               onClick={() => updateParams({ page: String(page - 1) })}
//               className="px-3 py-1.5 rounded-lg text-xs bg-white border border-gray-200 text-gray-500 hover:border-gray-300 disabled:opacity-30 disabled:cursor-not-allowed transition"
//             >
//               ← Prev
//             </button>
//             {Array.from({ length: totalPages }, (_, i) => i + 1)
//               .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
//               .reduce<(number | "...")[]>((acc, p, i, arr) => {
//                 if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push("...");
//                 acc.push(p);
//                 return acc;
//               }, [])
//               .map((p, i) =>
//                 p === "..." ? (
//                   <span key={`dot-${i}`} className="text-gray-300 text-xs px-1">…</span>
//                 ) : (
//                   <button
//                     key={p}
//                     onClick={() => updateParams({ page: String(p) })}
//                     className={`w-8 h-8 rounded-lg text-xs transition ${
//                       page === p
//                         ? "bg-violet-500 text-white"
//                         : "bg-white border border-gray-200 text-gray-500 hover:border-gray-300"
//                     }`}
//                   >
//                     {p}
//                   </button>
//                 )
//               )}
//             <button
//               disabled={page >= totalPages}
//               onClick={() => updateParams({ page: String(page + 1) })}
//               className="px-3 py-1.5 rounded-lg text-xs bg-white border border-gray-200 text-gray-500 hover:border-gray-300 disabled:opacity-30 disabled:cursor-not-allowed transition"
//             >
//               Next →
//             </button>
//           </div>
//         </div>
//       )}

//       {/* ── View Modal ── */}
//       {viewTarget && (
//         <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50 px-4">
//           <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">

//             {/* Header */}
//             <div className="flex items-center justify-between mb-5">
//               <div className="flex items-center gap-3">
//                 <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-semibold ${getAvatarColor(viewTarget.name)}`}>
//                   {getInitials(viewTarget.name)}
//                 </div>
//                 <div>
//                   <p className="text-base font-semibold text-gray-900">
//                     {viewTarget.name}
//                   </p>
//                   <p className="text-xs text-gray-400">
//                     {viewTarget.companyName ?? "No company"}
//                   </p>
//                 </div>
//               </div>
//               <button
//                 onClick={() => setViewTarget(null)}
//                 className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
//               >
//                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path d="M18 6L6 18M6 6l12 12" strokeWidth="2" strokeLinecap="round" />
//                 </svg>
//               </button>
//             </div>

//             {/* Details grid */}
//             <div className="space-y-3 text-sm">
//               {[
//                 { label: "Email",    value: viewTarget.email,                          icon: "✉" },
//                 { label: "Phone",    value: viewTarget.phone,                          icon: "📞" },
//                 { label: "Address",  value: viewTarget.address,                        icon: "📍" },
//                 { label: "City",     value: viewTarget.city,                           icon: "🏙" },
//                 { label: "District", value: viewTarget.district,                       icon: "🗺" },
//                 { label: "Taluka",   value: viewTarget.taluka,                         icon: "📌" },
//                 { label: "State",    value: viewTarget.state,                          icon: "🏛" },
//                 { label: "Country",  value: viewTarget.country,                        icon: "🌍" },
//                 { label: "Pincode",  value: viewTarget.pincode,                        icon: "📮" },
//               ]
//                 .filter((row) => row.value)
//                 .map((row) => (
//                   <div key={row.label} className="flex items-center gap-3">
//                     <span className="text-base w-6">{row.icon}</span>
//                     <div>
//                       <p className="text-[10px] text-gray-400 uppercase tracking-wide">
//                         {row.label}
//                       </p>
//                       <p className="text-gray-800">{row.value}</p>
//                     </div>
//                   </div>
//                 ))}
//             </div>

//             {/* Footer */}
//             <div className="flex items-center gap-2 mt-6">
//               <button
//                 onClick={() => { setViewTarget(null); openEdit(viewTarget); }}
//                 className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition"
//               >
//                 Edit
//               </button>
//               <button
//                 onClick={() => setViewTarget(null)}
//                 className="flex-1 px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 text-sm font-medium text-white transition"
//               >
//                 Close
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* ── Create / Edit Modal ── */}
//       {showModal && (
//         <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50 px-4">
//           <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">

//             {/* Header */}
//             <div className="flex items-center justify-between mb-5">
//               <h2 className="text-base font-semibold text-gray-900">
//                 {editTarget ? "Edit Communicator" : "New Communicator"}
//               </h2>
//               <button
//                 onClick={() => setShowModal(false)}
//                 className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
//               >
//                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path d="M18 6L6 18M6 6l12 12" strokeWidth="2" strokeLinecap="round" />
//                 </svg>
//               </button>
//             </div>

//             {/* Form */}
//             <div className="space-y-4">

//               {/* Basic info */}
//               <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">
//                 Basic Info
//               </p>
//               <div className="grid grid-cols-2 gap-4">
//                 <FormField label="Full Name"    name="name"        value={form.name}        onChange={handleChange} placeholder="John Doe"           required />
//                 <FormField label="Phone"        name="phone"       value={form.phone}       onChange={handleChange} placeholder="+91 98765 43210"     required type="tel" />
//               </div>
//               <FormField   label="Email"        name="email"       value={form.email}       onChange={handleChange} placeholder="john@company.com"    required type="email" />
//               <FormField   label="Company Name" name="companyName" value={form.companyName} onChange={handleChange} placeholder="Acme Corp" />
//               <FormField   label="Address"      name="address"     value={form.address}     onChange={handleChange} placeholder="123 Main Street" />

//               {/* Location */}
//               <p className="text-xs font-medium text-gray-400 uppercase tracking-wide pt-1">
//                 Location
//               </p>
//               <div className="grid grid-cols-2 gap-4">
//                 <FormField label="Country"  name="country"  value={form.country}  onChange={handleChange} placeholder="India" />
//                 <FormField label="State"    name="state"    value={form.state}    onChange={handleChange} placeholder="Maharashtra" />
//                 <FormField label="District" name="district" value={form.district} onChange={handleChange} placeholder="Kolhapur" />
//                 <FormField label="Taluka"   name="taluka"   value={form.taluka}   onChange={handleChange} placeholder="Karveer" />
//                 <FormField label="City"     name="city"     value={form.city}     onChange={handleChange} placeholder="Kolhapur" />
//                 <FormField label="Pincode"  name="pincode"  value={form.pincode}  onChange={handleChange} placeholder="416001" type="number" />
//               </div>

//               {/* Error */}
//               {error && (
//                 <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-red-50 border border-red-100">
//                   <svg className="w-4 h-4 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <circle cx="12" cy="12" r="10" strokeWidth="2" />
//                     <path d="M12 8v4M12 16h.01" strokeWidth="2" strokeLinecap="round" />
//                   </svg>
//                   <p className="text-xs text-red-600">{error}</p>
//                 </div>
//               )}
//             </div>

//             {/* Footer */}
//             <div className="flex items-center gap-2 mt-6">
//               <button
//                 onClick={() => setShowModal(false)}
//                 className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleSave}
//                 disabled={saving}
//                 className="flex-1 px-4 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 disabled:opacity-60 disabled:cursor-not-allowed text-sm font-medium text-white transition flex items-center justify-center gap-2"
//               >
//                 {saving ? (
//                   <>
//                     <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
//                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
//                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
//                     </svg>
//                     Saving…
//                   </>
//                 ) : (
//                   editTarget ? "Save Changes" : "Add Communicator"
//                 )}
//               </button>
//             </div>

//           </div>
//         </div>
//       )}

//     </div>
//   );
// }