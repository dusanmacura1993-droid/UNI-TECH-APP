import { CommunityAssetKind } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { uploadCommunityContract, uploadCommunityPhotos } from "@/lib/storage";
import { parseContractFile, parseImageFiles } from "@/lib/uploads";
import { createCommunitySchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    await requireSession();

    const formData = await request.formData();
    const parsed = createCommunitySchema.safeParse({
      address: formData.get("address"),
      pib: formData.get("pib"),
      mb: formData.get("mb"),
      chargeInfo: formData.get("chargeInfo"),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Neispravan unos." },
        { status: 400 },
      );
    }

    const communityPhotos = await parseImageFiles(formData.getAll("photos") as File[], 8);
    const contract = await parseContractFile(formData.get("contract") as File | null);

    const createdCommunity = await prisma.residentialCommunity.create({
      data: parsed.data,
    });

    const uploadedPhotos = await uploadCommunityPhotos(createdCommunity.id, communityPhotos);
    const uploadedContract = contract
      ? await uploadCommunityContract(createdCommunity.id, contract)
      : null;

    if (uploadedPhotos.length > 0 || uploadedContract) {
      await prisma.communityAttachment.createMany({
        data: [
          ...uploadedPhotos.map((file) => ({
            ...file,
            communityId: createdCommunity.id,
            kind: CommunityAssetKind.PHOTO,
          })),
          ...(uploadedContract
            ? [
                {
                  ...uploadedContract,
                  communityId: createdCommunity.id,
                  kind: CommunityAssetKind.CONTRACT,
                },
              ]
            : []),
        ],
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const message =
      error instanceof Error && error.message !== "UNAUTHORIZED"
        ? error.message
        : "Nemoguće je sačuvati stambenu zajednicu.";

    return NextResponse.json(
      {
        error:
          error instanceof Error && error.message === "UNAUTHORIZED"
            ? "Unauthorized"
            : message,
      },
      { status: error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 500 },
    );
  }
}
