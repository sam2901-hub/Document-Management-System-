// app/starred/page.tsx

import DocumentsClient from "@/components/DocumentsClient";
import { prisma } from "@/lib/prisma";
import { encryptId } from "@/lib/secure-urls";
import { slug } from "@/lib/slugs";
import type { DocumentWithRelations, CategoryWithCount } from "@/types/documents";



async function getStarredDocuments(): Promise<{
  documents:  DocumentWithRelations[];
  categories: CategoryWithCount[];
  total:      number;
  page:       number;
  totalPages: number;
}> {
  const [documents, categories, total] = await Promise.all([
    prisma.documentUpload.findMany({
      where: {
        isStarred: true,
        isTrashed: false,
        status:    "ACTIVE",
      },
      include: {
        category:   true,
        uploadedBy: { select: { id: true, name: true, email: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.documentCategory.findMany({
      where:   { status: "ACTIVE" },
      include: { _count: { select: { documents: true } } },
      orderBy: { document_category: "asc" },
    }),
    prisma.documentUpload.count({
      where: { isStarred: true, isTrashed: false, status: "ACTIVE" },
    }),
  ]);
  

const documentsWithHref = documents.map((doc) => ({
  ...doc,
  href: `${slug("/documents/[id]")}?d=${encryptId(doc.id)}`,
}));

return { documents: documentsWithHref, categories, total, page: 1, totalPages: 1 };
}

export default async function StarredPage() {
  const data = await getStarredDocuments();
  return (
    <DocumentsClient
      data={data}
      searchParams={{}}
      emptyMessage="No starred documents yet"
      emptyIcon="★"
    />
  );
}