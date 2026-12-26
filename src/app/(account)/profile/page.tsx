import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/lib/auth/authorization";
import ProfilePageClient from "@/features/profile/components/ProfilePageClient";

export default async function ProfilePage() {
  try {
    await requireAuthenticatedUser();
  } catch {
    redirect("/auth?error=auth_required");
  }

  return <ProfilePageClient />;
}
