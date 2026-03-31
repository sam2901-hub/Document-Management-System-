import { PrismaClient } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";


interface Params {
  params: Promise<{ id: string }>;
}

// ── GET single document ──────────────────────────────────────
export async function GET(_: NextRequest, { params }: Params) {
  try {
      const { id } = await params;
    const document = await prisma.documentUpload.findUnique({
      where: { id: Number(id) },
      include: {
        category:   true,
        uploadedBy: { select: { id: true, name: true, email: true, avatar: true } },
      },
    });

    if (!document) {
      return NextResponse.json(
        { success: false, error: "Document not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: document });
  } catch (error) {
    console.error("[GET /api/documents/:id]", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch document" },
      { status: 500 }
    );
  }
}

// ── PUT update document ──────────────────────────────────────
export async function PUT(request: NextRequest, { params }: Params) {
  try {
        const { id } = await params;
    const body = await request.json();

    const document = await prisma.documentUpload.update({
      where: { id: Number(id) },
      data: {
        ...(body.title       !== undefined && { title:       body.title       }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.keywords    !== undefined && { keywords:    body.keywords    }),
        ...(body.customer    !== undefined && { customer:    body.customer    }),
        ...(body.isStarred   !== undefined && { isStarred:   body.isStarred   }),
        ...(body.isTrashed   !== undefined && { isTrashed:   body.isTrashed   }),
        ...(body.sharedWith  !== undefined && { sharedWith:  body.sharedWith  }),
        ...(body.categoryId  !== undefined && { categoryId:  Number(body.categoryId) }),
        ...(body.status      !== undefined && { status:      body.status      }),
      },
      include: {
        category:   true,
        uploadedBy: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json({ success: true, data: document });
  } catch (error) {
    console.error("[PUT /api/documents/:id]", error);
    return NextResponse.json(
      { success: false, error: "Failed to update document" },
      { status: 500 }
    );
  }
}

// ── DELETE document ──────────────────────────────────────────
export async function DELETE(_: NextRequest, { params }: Params) {
  try {
        const { id } = await params;
    await prisma.documentUpload.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ success: true, message: "Document deleted" });
  } catch (error) {
    console.error("[DELETE /api/documents/:id]", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete document" },
      { status: 500 }
    );
  }
}