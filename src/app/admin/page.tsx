import { redirect } from "next/navigation";
import { requireAppUser } from "@/features/auth/guards";
import { hasClassAdminAccess, hasCollegeAdminAccess, isSuperAdmin } from "@/lib/authz";

export const dynamic = "force-dynamic";

export default async function AdminRedirectPage() {
  const user = await requireAppUser();
  const roles = user.roles ?? [];

  if (isSuperAdmin(roles)) {
    redirect("/admin/super");
  }
  if (user.collegeId && hasCollegeAdminAccess(roles, user.collegeId)) {
    redirect("/admin/college");
  }
  if (user.collegeId && hasClassAdminAccess(roles, user.collegeId)) {
    redirect("/admin/class");
  }

  redirect("/unauthorized");
}
