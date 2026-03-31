// app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import { PrismaClient } from "./generated/prisma/client";
import Topbar from "@/components/Topbar";

const prisma = new PrismaClient();


export const metadata: Metadata = {
  title: "DocVault",
  description: "Document Management System",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const categories = await prisma.documentCategory.findMany({
    where: { status: "ACTIVE" },
    include: { _count: { select: { documents: true } } },
    orderBy: { document_category: "asc" },
  });

  return (
    <html lang="en">
      <body className="flex h-screen bg-white text-gray-900 overflow-hidden h-full">
        <Sidebar categories={categories} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Topbar
            userName="You"
            userEmail="admin@docvault.com"
            userInitials="YO"
          />
          <main className="flex-1 overflow-y-auto h-full">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}