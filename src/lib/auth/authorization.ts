import { createSupabaseServerClient } from "./server";

export type Profile = {
  id: string;
  role: string | null;
  full_name?: string | null;
};

export class AuthorizationError extends Error {
  status: 401 | 403;

  constructor(status: 401 | 403, message: string) {
    super(message);
    this.name = "AuthorizationError";
    this.status = status;
  }
}

export async function getCurrentUser() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) return null;
  return data.user;
}

export type CurrentProfileResult =
  | { status: "ok"; profile: Profile }
  | { status: "missing" }
  | { status: "error" };

export async function getCurrentProfileResult(): Promise<CurrentProfileResult> {
  const user = await getCurrentUser();
  if (!user) return { status: "missing" };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, role, full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (error) return { status: "error" };
  if (!data) return { status: "missing" };
  return { status: "ok", profile: data as Profile };
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const result = await getCurrentProfileResult();
  return result.status === "ok" ? result.profile : null;
}

export async function requireAuthenticatedUser() {
  const user = await getCurrentUser();
  if (!user) throw new AuthorizationError(401, "Authentication required");
  return user;
}

export async function requireAdmin() {
  const user = await requireAuthenticatedUser();
  const profileResult = await getCurrentProfileResult();
  if (profileResult.status === "error") {
    throw new AuthorizationError(403, "Unable to verify administrator access");
  }
  if (profileResult.status === "missing") {
    throw new AuthorizationError(403, "Administrator access required");
  }

  const profile = profileResult.profile;
  if (profile.id !== user.id || profile.role !== "admin") {
    throw new AuthorizationError(403, "Administrator access required");
  }

  return { user, profile };
}
