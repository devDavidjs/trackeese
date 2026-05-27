import {
  LayoutDashboard,
  CheckSquare,
  Tag,
  BarChart3,
  Target,
  Settings,
} from "lucide-react";

// `key` maps to messages.nav.<key>
export const NAV_ITEMS = [
  { href: "/", key: "dashboard", icon: LayoutDashboard },
  { href: "/habits", key: "habits", icon: CheckSquare },
  { href: "/categories", key: "categories", icon: Tag },
  { href: "/stats", key: "stats", icon: BarChart3 },
  { href: "/goals", key: "goals", icon: Target },
  { href: "/settings", key: "settings", icon: Settings },
] as const;
