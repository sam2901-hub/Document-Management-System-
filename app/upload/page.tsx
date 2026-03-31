// app/upload/page.tsx


import UploadClient from "@/components/UploadClient";


import { prisma } from "@/lib/prisma";

async function getCategories() {
  return prisma.documentCategory.findMany({
    where:   { status: "ACTIVE" },
    orderBy: { document_category: "asc" },
    select:  { id: true, document_category: true },
  });
}


export default async function UploadPage() {
  const categories = await getCategories();
  return <UploadClient categories={categories} />;
}