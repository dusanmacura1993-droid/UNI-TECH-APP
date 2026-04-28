import { CommunityAssetKind, WorkOrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getStorageUrl } from "@/lib/storage";

function sortHistoryByDate<T extends { completedAt?: string | null; createdAt: string }>(
  items: T[],
) {
  return items.sort((left, right) => {
    const leftDate = left.completedAt || left.createdAt;
    const rightDate = right.completedAt || right.createdAt;
    return rightDate.localeCompare(leftDate);
  });
}

export async function getDashboardData() {
  const communities = await prisma.residentialCommunity.findMany({
    orderBy: {
      address: "asc",
    },
    include: {
      attachments: {
        orderBy: {
          createdAt: "asc",
        },
      },
      workOrders: {
        orderBy: {
          createdAt: "desc",
        },
        include: {
          completion: {
            include: {
              attachments: {
                orderBy: {
                  createdAt: "asc",
                },
              },
            },
          },
        },
      },
    },
  });

  const serializedCommunities = communities.map((community) => {
    const photos = community.attachments
      .filter((attachment) => attachment.kind === CommunityAssetKind.PHOTO)
      .map((attachment) => ({
        id: attachment.id,
        fileName: attachment.fileName,
        mimeType: attachment.mimeType,
        dataUrl: getStorageUrl(attachment.bucket, attachment.storagePath),
      }));

    const contract = community.attachments.find(
      (attachment) => attachment.kind === CommunityAssetKind.CONTRACT,
    );

    const activeOrders = community.workOrders
      .filter((order) => !order.isCompleted)
      .map((order) => ({
        id: order.id,
        contactPerson: order.contactPerson,
        phone: order.phone,
        issue: order.issue,
        status: order.status,
        createdAt: order.createdAt.toISOString(),
        updatedAt: order.updatedAt.toISOString(),
      }));

    const history = sortHistoryByDate(
      community.workOrders
        .filter((order) => order.isCompleted && order.completion)
        .map((order) => ({
          id: order.id,
          contactPerson: order.contactPerson,
          phone: order.phone,
          issue: order.issue,
          status: order.status,
          createdAt: order.createdAt.toISOString(),
          completedAt: order.completion?.finishedAt.toISOString() || null,
          completion: order.completion
            ? {
                executorName: order.completion.executorName,
                material: order.completion.material,
                amountCharged: order.completion.amountCharged,
                completionSummary: order.completion.completionSummary,
                finishedAt: order.completion.finishedAt.toISOString(),
                attachments: order.completion.attachments.map((attachment) => ({
                  id: attachment.id,
                  fileName: attachment.fileName,
                  mimeType: attachment.mimeType,
                  dataUrl: getStorageUrl(attachment.bucket, attachment.storagePath),
                })),
              }
            : null,
        })),
    );

    return {
      id: community.id,
      address: community.address,
      pib: community.pib,
      mb: community.mb,
      chargeInfo: community.chargeInfo,
      createdAt: community.createdAt.toISOString(),
      photos,
      contract: contract
        ? {
            id: contract.id,
            fileName: contract.fileName,
            mimeType: contract.mimeType,
            dataUrl: getStorageUrl(contract.bucket, contract.storagePath),
          }
        : null,
      activeOrders,
      history,
    };
  });

  const openOrders = serializedCommunities.flatMap((community) =>
    community.activeOrders.map((order) => ({
      ...order,
      communityId: community.id,
      communityAddress: community.address,
      pib: community.pib,
      mb: community.mb,
    })),
  );

  const statusCounts = {
    OPEN: openOrders.filter((order) => order.status === WorkOrderStatus.OPEN).length,
    ON_HOLD: openOrders.filter((order) => order.status === WorkOrderStatus.ON_HOLD).length,
    IMPOSSIBLE: openOrders.filter((order) => order.status === WorkOrderStatus.IMPOSSIBLE)
      .length,
  };

  return {
    communities: serializedCommunities,
    openOrders,
    statusCounts,
  };
}
