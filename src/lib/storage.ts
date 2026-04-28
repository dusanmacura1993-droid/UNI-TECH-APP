import { randomUUID } from "crypto";
import { COMMUNITY_BUCKET, getSupabaseAdmin, WORK_ORDER_BUCKET } from "@/lib/supabase-admin";

type UploadedAsset = {
  bucket: string;
  storagePath: string;
  fileName: string;
  mimeType: string;
};

function sanitizeFileName(fileName: string) {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, "-").toLowerCase();
}

async function uploadFileToBucket(bucket: string, folder: string, file: File): Promise<UploadedAsset> {
  const supabaseAdmin = getSupabaseAdmin();
  const safeName = sanitizeFileName(file.name);
  const storagePath = `${folder}/${Date.now()}-${randomUUID()}-${safeName}`;
  const bytes = await file.arrayBuffer();

  const { error } = await supabaseAdmin.storage.from(bucket).upload(storagePath, bytes, {
    contentType: file.type,
    upsert: false,
  });

  if (error) {
    throw new Error(`Upload neuspešan: ${error.message}`);
  }

  return {
    bucket,
    storagePath,
    fileName: file.name,
    mimeType: file.type,
  };
}

export async function uploadCommunityPhotos(communityId: string, files: File[]) {
  return Promise.all(
    files.map((file) => uploadFileToBucket(COMMUNITY_BUCKET, `communities/${communityId}/photos`, file)),
  );
}

export async function uploadCommunityContract(communityId: string, file: File) {
  return uploadFileToBucket(COMMUNITY_BUCKET, `communities/${communityId}/contract`, file);
}

export async function uploadWorkOrderPhotos(workOrderId: string, files: File[]) {
  return Promise.all(
    files.map((file) => uploadFileToBucket(WORK_ORDER_BUCKET, `work-orders/${workOrderId}`, file)),
  );
}

export function getStorageUrl(bucket: string, storagePath: string) {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    const { data } = supabaseAdmin.storage.from(bucket).getPublicUrl(storagePath);
    return data.publicUrl;
  } catch {
    return "";
  }
}
