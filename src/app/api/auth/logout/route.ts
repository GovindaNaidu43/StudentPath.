import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signOut({ scope: "global" });

  if (error) {
    console.error("Logout failed", { message: error.message });
  }

  const response = NextResponse.json({ success: true });

  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Location", new URL("/", request.url).toString());

  // Always expire Supabase auth cookies, even when the remote sign-out request fails.
  for (const cookie of request.headers.get("cookie")?.match(/[^;]+/g) ?? []) {
    const name = cookie.trim().split("=")[0];
    if (name.startsWith("sb-")) {
      response.cookies.set(name, "", {
        httpOnly: true,
        expires: new Date(0),
        path: "/",
      });
    }
  }

  return response;
}
