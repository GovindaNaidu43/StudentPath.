import { NextRequest, NextResponse } from "next/server";
import { AuthorizationError, requireAdmin } from "@/lib/auth/authorization";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const BUCKET = "career-media";
const MAX_FILE_SIZE = 50 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const ALLOWED_VIDEO_TYPES = new Set(["video/mp4", "video/webm"]);

function startsWithBytes(bytes: Uint8Array, signature: number[]) {
  return signature.every((value, index) => bytes[index] === value);
}

async function hasValidMediaSignature(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());

  if (ALLOWED_IMAGE_TYPES.has(file.type)) {
    return startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47]) ||
      startsWithBytes(bytes, [0xff, 0xd8, 0xff]) ||
      startsWithBytes(bytes, [0x47, 0x49, 0x46, 0x38]) ||
      (file.type === "image/webp" &&
        bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
        bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50);
  }

  if (ALLOWED_VIDEO_TYPES.has(file.type)) {
    return file.type === "video/mp4"
      ? bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70
      : startsWithBytes(bytes, [0x1a, 0x45, 0xdf, 0xa3]);
  }

  return false;
}

function errorResponse(error: unknown) {
  if (error instanceof AuthorizationError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error("Admin media error:", error);
  return NextResponse.json({ error: "Unable to complete media request" }, { status: 500 });
}

export async function GET() {
  try {
    await requireAdmin();
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.storage.from(BUCKET).list("", {
      limit: 200,
      sortBy: { column: "updated_at", order: "desc" },
    });
    if (error) throw error;
    return NextResponse.json({ files: data ?? [] });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "Invalid or oversized file" }, { status: 400 });
    }
    if (!ALLOWED_IMAGE_TYPES.has(file.type) && !ALLOWED_VIDEO_TYPES.has(file.type)) {
      return NextResponse.json({ error: "Unsupported image or video type" }, { status: 400 });
    }
    if (!(await hasValidMediaSignature(file))) {
      return NextResponse.json({ error: "File content does not match the declared media type" }, { status: 400 });
    }

    const cleanName = file.name.normalize("NFKC").replace(/[^a-zA-Z0-9.-]/g, "_").replace(/^\.+/, "");
    if (!cleanName || cleanName.length > 180) {
      return NextResponse.json({ error: "Invalid file name" }, { status: 400 });
    }
    const path = `${Date.now()}-${cleanName}`;
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
      contentType: file.type,
      upsert: false,
    });
    if (error) throw error;

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return NextResponse.json({ url: data.publicUrl, name: path });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdmin();
    const body: unknown = await request.json();
    const name = body && typeof body === "object" && "name" in body
      ? (body as { name?: unknown }).name
      : null;
    if (typeof name !== "string" || !/^[a-zA-Z0-9._-]+$/.test(name) || name.length > 500 || name.includes("..")) {
      return NextResponse.json({ error: "Invalid file name" }, { status: 400 });
    }
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.storage.from(BUCKET).remove([name]);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}