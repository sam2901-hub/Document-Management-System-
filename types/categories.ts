// types/categories.ts

import { Prisma } from "@/app/generated/prisma/client";


export type CategoryWithCount = Prisma.DocumentCategoryGetPayload<{
  include: {
    _count:   { select: { documents: true } };
    createdBy:{ select: { id: true; name: true; email: true } };
  };
}>;