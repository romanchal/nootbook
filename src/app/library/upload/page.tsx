import { redirect } from "next/navigation";
import { requireAppUser } from "@/features/auth/guards";

export const dynamic = "force-dynamic";

export default async function LegacyLibraryUploadRedirectPage() {
  const user = await requireAppUser();
  if (!user.college?.slug) {
    redirect("/");
  }
  redirect(`/c/${user.college.slug}/library/upload`);
}
