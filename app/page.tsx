// app/page.tsx

import DashboardClient from "@/components/DashboardClient";
import type { DashboardData } from "@/types/dashboard";
import { PrismaClient } from "./generated/prisma/client";
import { encryptId } from "@/lib/secure-urls";
import { slug } from "@/lib/slugs";

const prisma = new PrismaClient();

async function getDashboardData(): Promise<DashboardData> {
  const [
    totalDocuments,
    starredDocuments,
    trashedDocuments,
    categories,
    recentDocuments,
    recentActivity,
  ] = await Promise.all([
    prisma.documentUpload.count({
      where: { isTrashed: false, status: "ACTIVE" },
    }),
    prisma.documentUpload.count({
      where: { isStarred: true, isTrashed: false, status: "ACTIVE" },
    }),
    prisma.documentUpload.count({
      where: { isTrashed: true },
    }),
    prisma.documentCategory.findMany({
      where:   { status: "ACTIVE" },
      include: { _count: { select: { documents: true } } },
      orderBy: { document_category: "asc" },
    }),
    prisma.documentUpload.findMany({
      where:   { isTrashed: false, status: "ACTIVE" },
      include: {
        category:   true,
        uploadedBy: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.documentUpload.findMany({
      where:   { status: "ACTIVE" },
      include: {
        category:   true,
        uploadedBy: { select: { name: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 4,
    }),
  ]);

  return {
    totalDocuments,
    starredDocuments,
    trashedDocuments,
    categories,
    // ← add href here — client never calls encryptId itself
    recentDocuments: recentDocuments.map((doc) => ({
      ...doc,
      href: `${slug("/documents/[id]")}?d=${encryptId(doc.id)}`,
    })),
    recentActivity,
  };
}

export default async function DashboardPage() {
  const data = await getDashboardData();
  return <DashboardClient data={data} />;
}