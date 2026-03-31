// app/api/upload/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";        // ← correct import
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const file        = formData.get("file")        as File   | null;
    const title       = formData.get("title")       as string | null;
    const description = formData.get("description") as string | null;
    const keywords    = formData.get("keywords")    as string | null;
    const customer    = formData.get("customer")    as string | null;
    const categoryId  = formData.get("categoryId")  as string | null;

    if (!file)       return NextResponse.json({ success: false, error: "File is required"     }, { status: 400 });
    if (!title)      return NextResponse.json({ success: false, error: "Title is required"    }, { status: 400 });
    if (!categoryId) return NextResponse.json({ success: false, error: "Category is required" }, { status: 400 });

    // ── get or create default user ──
    let user = await prisma.userMaster.findFirst({
      where: { status: "ACTIVE" },
    });

    if (!user) {
      user = await prisma.userMaster.create({
        data: {
          name:  "Admin",
          email: "admin@docvault.com",
          role:  "ADMIN",
        },
      });
    }

    // ── save file to /public/uploads ──
    const bytes      = await file.arrayBuffer();
    const buffer     = Buffer.from(bytes);
    const uploadDir  = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const uniqueName = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
    const filePath   = path.join(uploadDir, uniqueName);
    await writeFile(filePath, buffer);

    // ── save to DB ──
    const document = await prisma.documentUpload.create({
      data: {
        title:        title.trim(),
        fileName:     file.name,
        filePath:     `/uploads/${uniqueName}`,
        fileSize:     file.size,
        mimeType:     file.type,
        description:  description?.trim()  || null,
        keywords:     keywords
          ? keywords.split(",").map((k) => k.trim()).filter(Boolean)
          : [],
        customer:     customer?.trim()     || null,
        categoryId:   Number(categoryId),
        uploadedById: user.id,
      },
      include: {
        category:   true,
        uploadedBy: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({ success: true, data: document }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/upload]", error);
    return NextResponse.json(
      { success: false, error: "Upload failed" },
      { status: 500 }
    );
  }
}