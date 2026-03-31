import { PrismaClient } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") ?? "";

    const communicators = await prisma.otherCommunicator.findMany({
      where: {
        status: "ACTIVE",
        ...(search && {
          OR: [
            { name:        { contains: search, mode: "insensitive" } },
            { email:       { contains: search, mode: "insensitive" } },
            { companyName: { contains: search, mode: "insensitive" } },
            { phone:       { contains: search, mode: "insensitive" } },
          ],
        }),
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: communicators });
  } catch (error) {
    console.error("[GET /api/communicators]", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch communicators" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.name || !body.email || !body.phone) {
      return NextResponse.json(
        { success: false, error: "name, email and phone are required" },
        { status: 400 }
      );
    }

    const communicator = await prisma.otherCommunicator.create({
      data: {
        name:        body.name,
        phone:       body.phone,
        email:       body.email,
        companyName: body.companyName ?? null,
        address:     body.address    ?? null,
        country:     body.country    ?? null,
        state:       body.state      ?? null,
        district:    body.district   ?? null,
        taluka:      body.taluka     ?? null,
        city:        body.city       ?? null,
        pincode:     body.pincode    ?? null,
      },
    });

    return NextResponse.json({ success: true, data: communicator }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/communicators]", error);
    return NextResponse.json(
      { success: false, error: "Failed to create communicator" },
      { status: 500 }
    );
  }
}