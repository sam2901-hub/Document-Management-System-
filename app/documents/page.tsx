// app/d8f3a1/page.tsx  ← rename your /documents folder to /d8f3a1
import { prisma } from "@/lib/prisma";
import { encryptId } from "@/lib/secure-urls";          // ← add this
import DocumentsClient from "@/components/DocumentsClient";
import type { DocumentWithRelations, CategoryWithCount } from "@/types/documents";
import { Prisma } from "../generated/prisma/client";
import { slug } from "@/lib/slugs";

interface PageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    sort?: string;
    page?: string;
  }>;
}

const PAGE_SIZE = 10;

async function getDocuments(
  searchParams: Awaited<PageProps["searchParams"]>
) {
  const search = searchParams.search ?? "";
  const category = searchParams.category ?? "";
  const sort = searchParams.sort ?? "newest";
  const page = Math.max(Number(searchParams.page ?? 1), 1);
  const skip = (page - 1) * PAGE_SIZE;

  const where: Prisma.DocumentUploadWhereInput = {
    isTrashed: false,
    status: "ACTIVE",
    ...(search && {
      OR: [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { customer: { contains: search, mode: "insensitive" } },
      ],
    }),
    ...(category && {
      category: {
        document_category: { equals: category, mode: "insensitive" },
      },
    }),
  };

  const orderBy: Prisma.DocumentUploadOrderByWithRelationInput =
    sort === "oldest" ? { createdAt: "asc" } :
      sort === "name" ? { title: "asc" } :
        sort === "size" ? { fileSize: "desc" } :
          { createdAt: "desc" };

  const [documents, total, categories] = await Promise.all([
    prisma.documentUpload.findMany({
      where,
      include: {
        category: true,
        uploadedBy: { select: { id: true, name: true, email: true } },
      },
      orderBy,
      skip,
      take: PAGE_SIZE,
    }),
    prisma.documentUpload.count({ where }),
    prisma.documentCategory.findMany({
      where: { status: "ACTIVE" },
      include: { _count: { select: { documents: true } } },
      orderBy: { document_category: "asc" },
    }),
  ]);

  // ── Encrypt every document ID before it leaves the server ──────────────
  // DocumentsClient receives href strings, never raw numeric IDs.
  const documentsWithUrls = documents.map((doc) => ({
    ...doc,
    // After
    href: `${slug("/documents/[id]")}?d=${encryptId(doc.id)}`,
    editUrl: `${slug("/documents/[id]")}/edit?d=${encryptId(doc.id)}`,
  }));

  return {
    documents: documentsWithUrls,    // ← same shape + href + editUrl
    categories,
    total,
    page,
    totalPages: Math.ceil(total / PAGE_SIZE),
  };
}

export default async function DocumentsPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const data = await getDocuments(resolvedParams);

  return (
    <DocumentsClient
      data={data}
      searchParams={resolvedParams}
    />
  );
}
