import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { createWorkOrderSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    await requireSession();

    const formData = await request.formData();
    const parsed = createWorkOrderSchema.safeParse({
      communityId: formData.get("communityId"),
      contactPerson: formData.get("contactPerson"),
      phone: formData.get("phone"),
      issue: formData.get("issue"),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Neispravan unos." },
        { status: 400 },
      );
    }

    await prisma.workOrder.create({
      data: parsed.data,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error && error.message === "UNAUTHORIZED"
            ? "Unauthorized"
            : "Nemoguće je kreirati nalog.",
      },
      { status: error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 500 },
    );
  }
}

