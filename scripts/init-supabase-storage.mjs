import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Nedostaju SUPABASE_URL ili SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

const buckets = [
  {
    id: "community-files",
    options: {
      public: true,
      fileSizeLimit: 5242880,
      allowedMimeTypes: ["image/png", "image/jpeg", "image/webp", "application/pdf"],
    },
  },
  {
    id: "work-order-files",
    options: {
      public: true,
      fileSizeLimit: 5242880,
      allowedMimeTypes: ["image/png", "image/jpeg", "image/webp"],
    },
  },
];

for (const bucket of buckets) {
  const { data: existing } = await supabase.storage.getBucket(bucket.id).catch(() => ({ data: null }));

  if (existing) {
    console.log(`Bucket već postoji: ${bucket.id}`);
    continue;
  }

  const { error } = await supabase.storage.createBucket(bucket.id, bucket.options);

  if (error) {
    console.error(`Greška za bucket ${bucket.id}: ${error.message}`);
    process.exit(1);
  }

  console.log(`Kreiran bucket: ${bucket.id}`);
}
