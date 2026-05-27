import { getTranslations } from "next-intl/server";
import { getCurrentProfile, listProfiles } from "@/lib/actions/profiles";
import { ProfileSettingsForm } from "@/components/features/settings/profile-settings-form";
import { ProfileManager } from "@/components/features/settings/profile-manager";
import { ExportImport } from "@/components/features/settings/export-import";
import { LocaleSwitcher } from "@/components/features/settings/locale-switcher";
import { redirect } from "next/navigation";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
        {title}
      </h2>
      {children}
    </div>
  );
}

export default async function SettingsPage() {
  const [{ data: profile }, { data: profiles }, t] = await Promise.all([
    getCurrentProfile(),
    listProfiles(),
    getTranslations("settings"),
  ]);

  if (!profile) redirect("/select-profile");

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-10">
      <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>

      <Section title={t("sections.profile")}>
        <ProfileSettingsForm profile={profile} />
      </Section>

      <div className="border-t" />

      <Section title={t("sections.language")}>
        <LocaleSwitcher currentLocale={profile.settings.locale ?? "en"} />
      </Section>

      <div className="border-t" />

      <Section title={t("sections.profiles")}>
        <ProfileManager
          profiles={profiles ?? []}
          activeProfileId={profile.id}
        />
      </Section>

      <div className="border-t" />

      <Section title={t("sections.data")}>
        <ExportImport />
      </Section>
    </div>
  );
}
