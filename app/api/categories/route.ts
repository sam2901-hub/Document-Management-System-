// app/api/categories/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ── helper — get or create default user ─────────────────────
async function getOrCreateUser() {
  // first try to find existing user
  const existing = await prisma.userMaster.findFirst({
    where: { status: "ACTIVE" },
  });

  if (existing) return existing;

  // no user found — create one
  const created = await prisma.userMaster.create({
    data: {
      name:  "Admin",
      email: "admin@docvault.com",
      role:  "ADMIN",
    },
  });

  console.log("✅ Created default user:", created.id);
  return created;
}

export async function GET() {
  try {
    const categories = await prisma.documentCategory.findMany({
      where:   { status: "ACTIVE" },
      include: { _count: { select: { documents: true } } },
      orderBy: { document_category: "asc" },
    });
    return NextResponse.json({ success: true, data: categories });
  } catch (error) {
    console.error("[GET /api/categories]", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.document_category?.trim()) {
      return NextResponse.json(
        { success: false, error: "document_category is required" },
        { status: 400 }
      );
    }

    // ── get real user from DB ──
    const user = await getOrCreateUser();
    console.log("Using user id:", user.id);

    const category = await prisma.documentCategory.create({
      data: {
        document_category: body.document_category.trim(),
        description:       body.description?.trim() ?? null,
        createdById:       user.id,
      },
    });

    return NextResponse.json({ success: true, data: category }, { status: 201 });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as any).code === "P2002"
    ) {
      return NextResponse.json(
        { success: false, error: "Category already exists" },
        { status: 409 }
      );
    }
    console.error("[POST /api/categories]", error);
    return NextResponse.json(
      { success: false, error: "Failed to create category" },
      { status: 500 }
    );
  }
}