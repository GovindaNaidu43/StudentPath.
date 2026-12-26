import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentProfileResult } from "@/lib/auth/authorization";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const requestedNext = url.searchParams.get("next");
  const next = requestedNext === "/admin"
    ? "/admin"
    : requestedNext === "/auth/update-password"
      ? "/auth/update-password"
      : "/explore";

  if (!code) {
    return NextResponse.redirect(new URL("/auth?error=callback_failed", request.url));
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(new URL("/auth?error=callback_failed", request.url));
  }

  if (next === "/auth/update-password") {
    return NextResponse.redirect(new URL("/auth/update-password", request.url));
  }

  const profileResult = await getCurrentProfileResult();
  if (profileResult.status === "error") {
    return NextResponse.redirect(new URL("/auth?error=profile_error", request.url));
  }
  if (profileResult.status === "missing") {
    return NextResponse.redirect(new URL("/auth?error=profile_missing", request.url));
  }
  const destination = profileResult.profile.role === "admin" && next === "/admin" ? "/admin" : "/explore";
  return NextResponse.redirect(new URL(destination, request.url));
}