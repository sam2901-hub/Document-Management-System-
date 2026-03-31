// app/shared/page.tsx

import DocumentsClient from "@/components/DocumentsClient";
import type { DocumentWithRelations, CategoryWithCount } from "@/types/documents";
import { PrismaClient } from "../generated/prisma/client";


const prisma = new PrismaClient();

// TODO: replace hardcoded userId with real session user id
const CURRENT_USER_ID = "your-user-id-here";

async function getSharedDocuments(): Promise<{
  documents:  DocumentWithRelations[];
  categories: CategoryWithCount[];
  total:      number;
  page:       number;
  totalPages: number;
}> {
  const [documents, categories, total] = await Promise.all([
    // documents uploaded by current user that have sharedWith entries
    prisma.documentUpload.findMany({
      where: {
        uploadedById: CURRENT_USER_ID,
        isTrashed:    false,
        status:       "ACTIVE",
        sharedWith:   { isEmpty: false },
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
      where: {
        uploadedById: CURRENT_USER_ID,
        isTrashed:    false,
        status:       "ACTIVE",
        sharedWith:   { isEmpty: false },
      },
    }),
  ]);

  return { documents, categories, total, page: 1, totalPages: 1 };
}

export default async function SharedPage() {
  const data = await getSharedDocuments();
  return (
    <DocumentsClient
      data={data}
      searchParams={{}}
      emptyMessage="You haven't shared any documents yet"
      emptyIcon="↑"
    />
  );
}