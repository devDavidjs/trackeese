import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { listProfiles } from "@/lib/actions/profiles";
import { ProfileSelectClient } from "./profile-select-client";

export const metadata = { title: "Select Profile" };

export default async function SelectProfilePage() {
  const session = await auth();

  // Already signed in — go to dashboard
  if (session?.profileId) redirect("/");

  const [{ data: profiles }, t] = await Promise.all([
    listProfiles(),
    getTranslations("auth"),
  ]);

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background to-muted/30">
      <div className="w-full max-w-2xl space-y-8">
        {/* Logo / heading */}
        <div className="text-center space-y-3">
          <div className="text-6xl mb-3 select-none">🌱</div>
          <h1 className="text-4xl font-bold tracking-tight">Trackeese</h1>
          <p className="text-muted-foreground text-base">{t("appTagline")}</p>
        </div>

        <ProfileSelectClient profiles={profiles ?? []} />
      </div>
    </main>
  );
}
