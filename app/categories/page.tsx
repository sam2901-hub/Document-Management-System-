// app/categories/page.tsx


import type { CategoryWithCount } from "@/types/categories";
import { PrismaClient } from "../generated/prisma/client";
import CategoriesClient from "@/components/CategoriesClient";

const prisma = new PrismaClient();
async function getCategories(): Promise<CategoryWithCount[]> {
  return prisma.documentCategory.findMany({
    where:   { status: "ACTIVE" },
    include: {
      _count:    { select: { documents: true } },
      createdBy: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export default async function CategoriesPage() {
  const categories = await getCategories();
  return <CategoriesClient categories={categories} />;
}