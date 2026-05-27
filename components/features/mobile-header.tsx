"use client";

import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { NAV_ITEMS } from "./nav-items";
import { ProfileSwitcher } from "./profile-switcher";

export function MobileHeader() {
  const pathname = usePathname();
  const t = useTranslations("nav");
  const current = NAV_ITEMS.find(({ href }) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href)
  );

  return (
    <header className="md:hidden flex items-center justify-between h-14 border-b bg-card/60 backdrop-blur-sm px-4 flex-shrink-0">
      <div className="flex items-center gap-2">
        <span className="text-lg">🌱</span>
        <span className="font-bold text-sm tracking-tight">
          {current ? t(current.key) : "Trackeese"}
        </span>
      </div>
      <ProfileSwitcher collapsed />
    </header>
  );
}
