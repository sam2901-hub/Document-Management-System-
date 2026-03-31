// components/DocumentsClient.tsx  ← your existing client component
// The ONLY change: use doc.href instead of `/documents/${doc.id}`
"use client";

import Link from "next/link";

// Add href and editUrl to your existing DocumentWithRelations type,
// or extend it inline here:
interface DocItem {
  title:       string;
  description: string | null;
  href:        string;   // ← pre-encrypted, comes from server
  editUrl:     string;   // ← pre-encrypted, comes from server
  // ...rest of your existing fields
}

interface Props {
  data: {
    documents:  DocItem[];
    total:      number;
    page:       number;
    totalPages: number;
    // categories etc — unchanged
  };
  searchParams: Record<string, string | undefined>;
}

export default function DocumentsClient({ data, searchParams }: Props) {
  return (
    <div>
      {data.documents.map((doc) => (
        <div key={doc.href}>
          {/* Before: href={`/documents/${doc.id}`}  */}
          {/* After:  href={doc.href}                 */}
          <Link href={doc.href}>{doc.title}</Link>
          <Link href={doc.editUrl}>Edit</Link>
        </div>
      ))}
    </div>
  );
}