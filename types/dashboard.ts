// types/dashboard.ts

import { Prisma } from "@/app/generated/prisma/client";


// category with _count
export type CategoryWithCount = Prisma.DocumentCategoryGetPayload<{
  include: { _count: { select: { documents: true } } };
}>;

// document with category + uploadedBy
export type DocumentWithRelations = Prisma.DocumentUploadGetPayload<{
  include: {
    category:   true;
    uploadedBy: { select: { id: true; name: true; email: true } };
  };
}> & { href: string };

// activity doc — uploadedBy only has name
export type ActivityDoc = Prisma.DocumentUploadGetPayload<{
  include: {
    category:   true;
    uploadedBy: { select: { name: true } };
  };
}>;

// full dashboard data shape
export interface DashboardData {
  totalDocuments:   number;
  starredDocuments: number;
  trashedDocuments: number;
  categories:       CategoryWithCount[];
  recentDocuments:  DocumentWithRelations[];
  recentActivity:   ActivityDoc[];
}