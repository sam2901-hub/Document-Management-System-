// app/trash/page.tsx

import type { DocumentWithRelations } from "@/types/documents";

import TrashClient from "@/components/TrashClient";
import { encryptId } from "@/lib/secure-urls";
import { slug } from "@/lib/slugs";
import { prisma } from "@/lib/prisma";

 

async function getTrashedDocuments(): Promise<DocumentWithRelations[]> {
  const docs = await prisma.documentUpload.findMany({
    where: { isTrashed: true },
    include: {
      category:   true,
      uploadedBy: { select: { id: true, name: true, email: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return docs.map((doc) => ({
    ...doc,
    href: `${slug("/documents/[id]")}?d=${encryptId(doc.id)}`,
  }));
}

export default async function TrashPage() {
  const documents = await getTrashedDocuments();
  return <TrashClient documents={documents} />;
}