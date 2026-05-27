"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { setLocale } from "@/lib/actions/locale";
import type { Locale } from "@/types";

interface LocaleSwitcherProps {
  currentLocale: Locale;
}

const LOCALES: { value: Locale; flag: string }[] = [
  { value: "en", flag: "🇬🇧" },
  { value: "fr", flag: "🇫🇷" },
];

export function LocaleSwitcher({ currentLocale }: LocaleSwitcherProps) {
  const t = useTranslations("settings.language");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleChange(locale: Locale) {
    if (locale === currentLocale) return;
    startTransition(async () => {
      await setLocale(locale);
      toast.success(t("saved"));
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">{t("label")}</p>
      <div className="flex gap-2">
        {LOCALES.map(({ value, flag }) => (
          <button
            key={value}
            type="button"
            disabled={isPending}
            onClick={() => handleChange(value)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
              currentLocale === value
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "hover:bg-muted border-border"
            }`}
          >
            <span className="text-base">{flag}</span>
            {t(value)}
          </button>
        ))}
      </div>
    </div>
  );
}
