import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { uploadWorkOrderPhotos } from "@/lib/storage";
import { parseImageFiles } from "@/lib/uploads";
import { completeWorkOrderSchema } from "@/lib/validators";

export async function POST(
  request: Request,
  context: RouteContext<"/api/work-orders/[id]/complete">,
) {
  try {
    await requireSession();

    const { id } = await context.params;
    const formData = await request.formData();

    const parsed = completeWorkOrderSchema.safeParse({
      executorName: formData.get("executorName"),
      material: formData.get("material"),
      amountCharged: formData.get("amountCharged"),
      completionSummary: formData.get("completionSummary"),
      finishedAt: formData.get("finishedAt"),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Neispravan unos." },
        { status: 400 },
      );
    }

    const workPhotos = await parseImageFiles(formData.getAll("photos") as File[], 8);
    const uploadedPhotos = await uploadWorkOrderPhotos(id, workPhotos);

    await prisma.workOrder.update({
      where: { id },
      data: {
        isCompleted: true,
        completion: {
          create: {
            executorName: parsed.data.executorName,
            material: parsed.data.material,
            amountCharged: parsed.data.amountCharged,
            completionSummary: parsed.data.completionSummary,
            finishedAt: new Date(parsed.data.finishedAt),
            attachments: {
              create: uploadedPhotos,
            },
          },
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error && error.message === "UNAUTHORIZED"
            ? "Unauthorized"
            : error instanceof Error
              ? error.message
              : "Nemoguće je zatvoriti nalog.",
      },
      { status: error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 500 },
    );
  }
}
