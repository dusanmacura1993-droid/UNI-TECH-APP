import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { workOrderStatusSchema } from "@/lib/validators";

export async function PATCH(request: Request, context: RouteContext<"/api/work-orders/[id]/status">) {
  try {
    await requireSession();

    const { id } = await context.params;
    const body = await request.json();
    const parsed = workOrderStatusSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Neispravan status." }, { status: 400 });
    }

    await prisma.workOrder.update({
      where: { id },
      data: {
        status: parsed.data.status,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error && error.message === "UNAUTHORIZED"
            ? "Unauthorized"
            : "Nemoguće je promeniti status naloga.",
      },
      { status: error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 500 },
    );
  }
}

