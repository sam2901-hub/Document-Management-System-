import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ── Types ────────────────────────────────────────────────────
interface Params {
  params: Promise<{ id: string }>;  // ← Promise in Next.js 15
}

export async function GET(_: NextRequest, { params }: Params) {
  try {
    const { id } = await params;    // ← await params

    const category = await prisma.documentCategory.findUnique({
      where:   { id: Number(id) },
      include: {
        documents: {
          where:   { isTrashed: false },
          orderBy: { createdAt: "desc" },
        },
        _count: { select: { documents: true } },
      },
    });

    if (!category) {
      return NextResponse.json(
        { success: false, error: "Category not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: category });
  } catch (error) {
    console.error("[GET /api/categories/:id]", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch category" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;    // ← await params
    const body   = await request.json();

    const category = await prisma.documentCategory.update({
      where: { id: Number(id) },
      data: {
        ...(body.document_category !== undefined && { document_category: body.document_category }),
        ...(body.description       !== undefined && { description:       body.description       }),
        ...(body.status            !== undefined && { status:            body.status            }),
      },
    });

    return NextResponse.json({ success: true, data: category });
  } catch (error) {
    console.error("[PUT /api/categories/:id]", error);
    return NextResponse.json(
      { success: false, error: "Failed to update category" },
      { status: 500 }
    );
  }
}

export async function DELETE(_: NextRequest, { params }: Params) {
  try {
    const { id } = await params;    // ← await params

    const category = await prisma.documentCategory.update({
      where: { id: Number(id) },
      data:  { status: "INACTIVE" },
    });

    return NextResponse.json({ success: true, data: category });
  } catch (error) {
    console.error("[DELETE /api/categories/:id]", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete category" },
      { status: 500 }
    );
  }
}