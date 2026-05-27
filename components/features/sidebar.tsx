"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/stores/ui-store";
import { ProfileSwitcher } from "./profile-switcher";
import { NAV_ITEMS } from "./nav-items";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const t = useTranslations("nav");

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col h-full border-r bg-card/60 backdrop-blur-sm",
        "transition-all duration-200 ease-in-out flex-shrink-0",
        sidebarCollapsed ? "w-[60px]" : "w-[220px]"
      )}
    >
      {/* Logo / brand */}
      <div
        className={cn(
          "flex items-center h-14 border-b px-3 flex-shrink-0",
          sidebarCollapsed ? "justify-center" : "gap-2"
        )}
      >
        <span className="text-xl">🌱</span>
          {!sidebarCollapsed && (
          <span className="font-bold text-base tracking-tight">Trackeese</span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 space-y-0.5 px-2">
        {NAV_ITEMS.map(({ href, key, icon: Icon }) => {
          const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
          const label = t(key);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium",
                "transition-colors hover:bg-muted",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground",
                sidebarCollapsed && "justify-center px-2"
              )}
              title={sidebarCollapsed ? label : undefined}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              {!sidebarCollapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom: Profile switcher + collapse toggle */}
      <div className="border-t p-2 space-y-1 flex-shrink-0">
        <ProfileSwitcher collapsed={sidebarCollapsed} />
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleSidebar}
          className={cn(
            "w-full text-muted-foreground hover:text-foreground",
            sidebarCollapsed ? "justify-center px-2" : "justify-start gap-2"
          )}
          title={sidebarCollapsed ? t("expandSidebar") : t("collapseSidebar")}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <>
              <PanelLeftClose className="h-4 w-4" />
              <span className="text-xs">{t("collapse")}</span>
            </>
          )}
        </Button>
      </div>
    </aside>
  );
}
