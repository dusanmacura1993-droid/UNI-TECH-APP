export type AttachmentItem = {
  id: string;
  fileName: string;
  mimeType: string;
  dataUrl: string;
};

export type CommunityActiveOrder = {
  id: string;
  contactPerson: string;
  phone: string;
  issue: string;
  status: "OPEN" | "ON_HOLD" | "IMPOSSIBLE";
  createdAt: string;
  updatedAt: string;
};

export type CommunityHistoryItem = {
  id: string;
  contactPerson: string;
  phone: string;
  issue: string;
  status: "OPEN" | "ON_HOLD" | "IMPOSSIBLE";
  createdAt: string;
  completedAt: string | null;
  completion: {
    executorName: string;
    material: string;
    amountCharged: string;
    completionSummary: string;
    finishedAt: string;
    attachments: AttachmentItem[];
  } | null;
};

export type CommunityItem = {
  id: string;
  address: string;
  pib: string;
  mb: string;
  chargeInfo: string;
  createdAt: string;
  photos: AttachmentItem[];
  contract: AttachmentItem | null;
  activeOrders: CommunityActiveOrder[];
  history: CommunityHistoryItem[];
};

export type OpenOrderItem = CommunityActiveOrder & {
  communityId: string;
  communityAddress: string;
  pib: string;
  mb: string;
};

export type DashboardData = {
  communities: CommunityItem[];
  openOrders: OpenOrderItem[];
  statusCounts: {
    OPEN: number;
    ON_HOLD: number;
    IMPOSSIBLE: number;
  };
};

