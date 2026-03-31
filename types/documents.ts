// types/documents.ts

import { Prisma } from "@/app/generated/prisma/client";


export type DocumentWithRelations = Prisma.DocumentUploadGetPayload<{
  include: {
    category:   true;
    uploadedBy: { select: { id: true; name: true; email: true } };
  };
}>  & {
  href: string; 

};

export type CategoryWithCount = Prisma.DocumentCategoryGetPayload<{
  include: { _count: { select: { documents: true } } };
}>;