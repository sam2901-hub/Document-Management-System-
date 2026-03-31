import { PrismaClient } from "@/app/generated/prisma/client";
import { NextRequest, NextResponse } from "next/server";

const prisma = new PrismaClient();
// ── GET all documents ────────────────────────────────────────
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const search   = searchParams.get("search")   ?? "";
    const category = searchParams.get("category") ?? "";
    const starred  = searchParams.get("starred")  === "true";
    const trashed  = searchParams.get("trashed")  === "true";
    const status   = searchParams.get("status")   ?? "ACTIVE";

    const documents = await prisma.documentUpload.findMany({
      where: {
        isTrashed: trashed,
        status: status === "ACTIVE" ? "ACTIVE" : "INACTIVE",
        ...(starred && { isStarred: true }),
        ...(search && {
          OR: [
            { title:       { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
            { customer:    { contains: search, mode: "insensitive" } },
            { keywords:    { has: search } },
          ],
        }),
        ...(category && {
          category: {
            document_category: { equals: category, mode: "insensitive" },
          },
        }),
      },
      include: {
        category:    true,
        uploadedBy:  { select: { id: true, name: true, email: true, avatar: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: documents });
  } catch (error) {
    console.error("[GET /api/documents]", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch documents" },
      { status: 500 }
    );
  }
}

// ── POST create document ─────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // basic validation
    if (!body.title || !body.fileName || !body.categoryId || !body.uploadedById) {
      return NextResponse.json(
        { success: false, error: "title, fileName, categoryId and uploadedById are required" },
        { status: 400 }
      );
    }

    const document = await prisma.documentUpload.create({
      data: {
        title:        body.title,
        fileName:     body.fileName,
        filePath:     body.filePath      ?? "",
        fileSize:     body.fileSize      ?? 0,
        mimeType:     body.mimeType      ?? "application/octet-stream",
        description:  body.description  ?? null,
        keywords:     body.keywords      ?? [],
        customer:     body.customer      ?? null,
        categoryId:   Number(body.categoryId),
        uploadedById: body.uploadedById,
      },
      include: {
        category:   true,
        uploadedBy: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json({ success: true, data: document }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/documents]", error);
    return NextResponse.json(
      { success: false, error: "Failed to create document" },
      { status: 500 }
    );
  }
}