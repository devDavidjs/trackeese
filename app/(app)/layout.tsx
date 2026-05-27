import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Sidebar } from "@/components/features/sidebar";
import { BottomNav } from "@/components/features/bottom-nav";
import { MobileHeader } from "@/components/features/mobile-header";
import { GlobalFab } from "@/components/features/global-fab";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.profileId) redirect("/select-profile");

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop sidebar */}
      <Sidebar />

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile top header */}
        <MobileHeader />

        {/* Scrollable page content */}
        <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
          {children}
        </main>
      </div>

      {/* Mobile bottom nav */}
      <BottomNav />

      {/* Global quick-add FAB */}
      <GlobalFab />
    </div>
  );
}
