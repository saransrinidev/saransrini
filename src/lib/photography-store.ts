import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type UploadedPhoto = {
  id: string;
  src: string;
  alt: string;
  caption: string;
  description?: string;
  createdAt: string;
};
export type GalleryCategory = "photography" | "drawing" | "movies";

let supabase: SupabaseClient | undefined;

function getSupabase() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    const missing = [!url && "SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL", !key && "SUPABASE_SERVICE_ROLE_KEY"].filter(Boolean).join(" and ");
    throw new Error(`Missing ${missing}.`);
  }
  supabase ??= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return supabase;
}

const bucket = () => process.env.SUPABASE_STORAGE_BUCKET || "portfolio-images";
const bucketForPath = (imagePath: string) => imagePath.includes("/") ? bucket() : "photography";

type PhotoRow = { id: string; image_path: string; title: string; description?: string | null; created_at: string };
const tableFor = (category: GalleryCategory) => category === "drawing" ? "drawings" : category === "movies" ? "movies" : "photography";

export async function listUploadedPhotos(category: GalleryCategory = "photography"): Promise<UploadedPhoto[]> {
  const table = getSupabase().from(tableFor(category));
  const result = category === "movies"
    ? await table.select("id,image_path,title,description,created_at").order("created_at", { ascending: false })
    : await table.select("id,image_path,title,created_at").order("created_at", { ascending: false });
  const { data, error } = result;
  if (error) throw error;

  return (data as PhotoRow[]).map((row) => {
    const { data: publicImage } = getSupabase().storage.from(bucketForPath(row.image_path)).getPublicUrl(row.image_path);
    return {
      id: row.id,
      src: publicImage.publicUrl,
      alt: row.title,
      caption: row.title,
      ...(category === "movies" ? { description: row.description || "" } : {}),
      createdAt: row.created_at,
    };
  });
}

export async function saveUploadedPhoto(photo: UploadedPhoto, image: File, imagePath: string, category: GalleryCategory = "photography"): Promise<UploadedPhoto> {
  const client = getSupabase();
  const storage = client.storage.from(bucket());
  const { error: uploadError } = await storage.upload(imagePath, image, {
    contentType: image.type,
    upsert: false,
  });
  if (uploadError) throw uploadError;

  const { error: rowError } = await client.from(tableFor(category)).insert({
    id: photo.id,
    image_path: imagePath,
    title: photo.caption,
    ...(category === "movies" ? { description: photo.description || "" } : {}),
    created_at: photo.createdAt,
  });
  if (rowError) {
    await storage.remove([imagePath]);
    throw rowError;
  }

  const { data: publicImage } = storage.getPublicUrl(imagePath);
  return { ...photo, src: publicImage.publicUrl };
}

export async function deleteUploadedPhoto(id: string, category: GalleryCategory = "photography"): Promise<boolean> {
  const client = getSupabase();
  const { data: row, error: lookupError } = await client
    .from(tableFor(category))
    .select("image_path")
    .eq("id", id)
    .maybeSingle();
  if (lookupError) throw lookupError;
  if (!row) return false;

  const { error: deleteRowError } = await client.from(tableFor(category)).delete().eq("id", id);
  if (deleteRowError) throw deleteRowError;

  const { error: deleteImageError } = await client.storage.from(bucketForPath(row.image_path)).remove([row.image_path]);
  if (deleteImageError) throw deleteImageError;
  return true;
}
