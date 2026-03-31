// app/documents/[id]/page.tsx
import DocumentDetailClient from "@/components/DocumentDetailClient";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";


interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function DocumentDetailPage({ params }: PageProps) {
  const { id } = await params;

  // validate id is a number
  if (isNaN(Number(id))) notFound();

  const [document, categories] = await Promise.all([
    prisma.documentUpload.findUnique({
      where: { id: Number(id) },
      include: {
        category:   true,
        uploadedBy: { select: { id: true, name: true, email: true } },
      },
    }),
    prisma.documentCategory.findMany({
      where:   { status: "ACTIVE" },
      orderBy: { document_category: "asc" },
      select:  { id: true, document_category: true },
    }),
  ]);

  if (!document) notFound();

  return (
    <DocumentDetailClient
      document={document}
      categories={categories}
    />
  );
}