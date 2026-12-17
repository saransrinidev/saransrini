import { randomUUID } from "node:crypto";
import { hasDashboardSession } from "@/lib/dashboard-auth";
import { deleteUploadedPhoto, listUploadedPhotos, saveUploadedPhoto, type GalleryCategory } from "@/lib/photography-store";

const MAX_FILE_SIZE = 12 * 1024 * 1024;
const imageTypes: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

function categoryFrom(request: Request): GalleryCategory {
  const category = new URL(request.url).searchParams.get("category");
  return category === "drawing" || category === "movies" ? category : "photography";
}

export async function GET(request: Request) {
  try {
    const photos = await listUploadedPhotos(categoryFrom(request));
    return Response.json({ photos }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Photography gallery load failed:", error);
    return Response.json({ error: "Could not load the photography gallery. Check server configuration and Supabase table/bucket setup." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await hasDashboardSession())) {
    return Response.json({ error: "Sign in to upload photos." }, { status: 401 });
  }
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_FILE_SIZE + 256 * 1024) {
    return Response.json({ error: "Images must be smaller than 12 MB." }, { status: 413 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Choose an image and try again." }, { status: 400 });
  }

  const title = form.get("title");
  const description = form.get("description");
  const file = form.get("image");
  if (typeof title !== "string" || !title.trim() || title.trim().length > 80) {
    return Response.json({ error: "Add a title with up to 80 characters." }, { status: 400 });
  }
  if (!(file instanceof File) || !imageTypes[file.type]) {
    return Response.json({ error: "Use a JPG, PNG, WebP, GIF, or AVIF image." }, { status: 400 });
  }
  const category = categoryFrom(request);
  if (category === "movies" && (typeof description !== "string" || !description.trim() || description.trim().length > 2000)) {
    return Response.json({ error: "Add a movie description with up to 2,000 characters." }, { status: 400 });
  }
  if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
    return Response.json({ error: "Images must be smaller than 12 MB." }, { status: 400 });
  }

  const id = randomUUID();
  const photo = {
    id,
    src: "",
    alt: title.trim(),
    caption: title.trim(),
    ...(category === "movies" ? { description: (description as string).trim() } : {}),
    createdAt: new Date().toISOString(),
  };

  let savedPhoto;
  try {
    savedPhoto = await saveUploadedPhoto(photo, file, `${category}/${id}${imageTypes[file.type]}`, category);
  } catch (error) {
    console.error("Photography upload failed:", error);
    return Response.json({ error: "Could not save the photo. Check the Supabase connection, table, and storage bucket." }, { status: 500 });
  }

  return Response.json({ photo: savedPhoto }, { status: 201 });
}

export async function DELETE(request: Request) {
  if (!(await hasDashboardSession())) {
    return Response.json({ error: "Sign in to delete photos." }, { status: 401 });
  }

  let id: unknown;
  try {
    ({ id } = await request.json() as { id?: unknown });
  } catch {
    return Response.json({ error: "Choose a photo to delete." }, { status: 400 });
  }
  if (typeof id !== "string" || !/^[\da-f-]{36}$/i.test(id)) {
    return Response.json({ error: "Choose a valid photo." }, { status: 400 });
  }

  try {
    const deleted = await deleteUploadedPhoto(id, categoryFrom(request));
    if (!deleted) return Response.json({ error: "That photo was not found." }, { status: 404 });
    return Response.json({ deleted: true });
  } catch (error) {
    console.error("Photography delete failed:", error);
    return Response.json({ error: "Could not delete the photo. Check Supabase table and Storage permissions." }, { status: 500 });
  }
}
