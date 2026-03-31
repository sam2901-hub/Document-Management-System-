// // app/communicators/page.tsx

// import CommunicatorsClient from "@/components/CommunicatorsClient";
// import type { Communicator } from "@/types/communicators";
// import { PrismaClient } from "@prisma/client";
// const prisma = new PrismaClient();
// interface PageProps {
//   searchParams: { search?: string; page?: string };
// }

// const PAGE_SIZE = 10;

// async function getCommunicators(searchParams: PageProps["searchParams"]): Promise<{
//   communicators: Communicator[];
//   total:         number;
//   page:          number;
//   totalPages:    number;
// }> {
//   const search = searchParams.search ?? "";
//   const page   = Math.max(Number(searchParams.page ?? 1), 1);
//   const skip   = (page - 1) * PAGE_SIZE;

//   const where = {
//     status: "ACTIVE" as const,
//     ...(search && {
//       OR: [
//         { name:        { contains: search, mode: "insensitive" as const } },
//         { email:       { contains: search, mode: "insensitive" as const } },
//         { companyName: { contains: search, mode: "insensitive" as const } },
//         { phone:       { contains: search, mode: "insensitive" as const } },
//         { city:        { contains: search, mode: "insensitive" as const } },
//       ],
//     }),
//   };

//   const [communicators, total] = await Promise.all([
//     prisma.otherCommunicator.findMany({
//       where,
//       orderBy: { createdAt: "desc" },
//       skip,
//       take: PAGE_SIZE,
//     }),
//     prisma.otherCommunicator.count({ where }),
//   ]);

//   return {
//     communicators,
//     total,
//     page,
//     totalPages: Math.ceil(total / PAGE_SIZE),
//   };
// }

// export default async function CommunicatorsPage({ searchParams }: PageProps) {
//   const data = await getCommunicators(searchParams);
//   return <CommunicatorsClient data={data} searchParams={searchParams} />;
// }