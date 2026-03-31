import { PrismaClient } from "@/app/generated/prisma/client";
import { NextRequest, NextResponse } from "next/server";
const prisma = new PrismaClient();

interface Params {
  params: { id: string };
}

export async function GET(_: NextRequest, { params }: Params) {
  try {
    const communicator = await prisma.otherCommunicator.findUnique({
      where: { id: Number(params.id) },
    });

    if (!communicator) {
      return NextResponse.json(
        { success: false, error: "Communicator not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: communicator });
  } catch (error) {
    console.error("[GET /api/communicators/:id]", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch communicator" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const body = await request.json();

    const communicator = await prisma.otherCommunicator.update({
      where: { id: Number(params.id) },
      data: {
        ...(body.name        !== undefined && { name:        body.name        }),
        ...(body.phone       !== undefined && { phone:       body.phone       }),
        ...(body.email       !== undefined && { email:       body.email       }),
        ...(body.companyName !== undefined && { companyName: body.companyName }),
        ...(body.address     !== undefined && { address:     body.address     }),
        ...(body.country     !== undefined && { country:     body.country     }),
        ...(body.state       !== undefined && { state:       body.state       }),
        ...(body.district    !== undefined && { district:    body.district    }),
        ...(body.taluka      !== undefined && { taluka:      body.taluka      }),
        ...(body.city        !== undefined && { city:        body.city        }),
        ...(body.pincode     !== undefined && { pincode:     body.pincode     }),
        ...(body.status      !== undefined && { status:      body.status      }),
      },
    });

    return NextResponse.json({ success: true, data: communicator });
  } catch (error) {
    console.error("[PUT /api/communicators/:id]", error);
    return NextResponse.json(
      { success: false, error: "Failed to update communicator" },
      { status: 500 }
    );
  }
}

export async function DELETE(_: NextRequest, { params }: Params) {
  try {
    const communicator = await prisma.otherCommunicator.update({
      where: { id: Number(params.id) },
      data: { status: "INACTIVE" },
    });

    return NextResponse.json({ success: true, data: communicator });
  } catch (error) {
    console.error("[DELETE /api/communicators/:id]", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete communicator" },
      { status: 500 }
    );
  }
}
