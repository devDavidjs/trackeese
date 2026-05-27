"use client";

import { useRef, useTransition } from "react";
import { Download, Upload } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { exportProfile, importProfile } from "@/lib/actions/export";
import { useRouter } from "next/navigation";

export function ExportImport() {
  const t = useTranslations("settings");
  const fileRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleExport() {
    startTransition(async () => {
      const res = await exportProfile();
      if (res.error || !res.data) {
        toast.error(res.error ?? "Export failed");
        return;
      }
      const json = JSON.stringify(res.data, null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const date = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `trackeese-backup-${date}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(t("export.success"));
    });
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      startTransition(async () => {
        try {
          const raw = JSON.parse(reader.result as string);
          const res = await importProfile(raw);
          if (res.error) {
            toast.error(res.error);
          } else {
            toast.success(t("import.success"));
            router.refresh();
          }
        } catch {
          toast.error(t("import.invalidFile"));
        }
        // Reset input so the same file can be re-selected
        if (fileRef.current) fileRef.current.value = "";
      });
    };
    reader.readAsText(file);
  }

  return (
    <div className="space-y-3">
      {/* Export */}
      <button
        type="button"
        onClick={handleExport}
        disabled={isPending}
        className="w-full flex items-center gap-3 p-4 rounded-xl border bg-card hover:bg-muted/50 transition-colors text-left"
      >
        <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-950/40 flex items-center justify-center shrink-0">
          <Download className="h-4 w-4 text-emerald-600" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium">{t("export.title")}</p>
          <p className="text-xs text-muted-foreground">{t("export.description")}</p>
        </div>
      </button>

      {/* Import */}
      <label className="w-full flex items-center gap-3 p-4 rounded-xl border bg-card hover:bg-muted/50 transition-colors cursor-pointer">
        <div className="w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center shrink-0">
          <Upload className="h-4 w-4 text-blue-600" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{t("import.title")}</p>
          <p className="text-xs text-muted-foreground">{t("import.description")}</p>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          className="sr-only"
          onChange={handleImport}
          disabled={isPending}
        />
      </label>

      <p className="text-[11px] text-muted-foreground px-1">{t("import.warning")}</p>
    </div>
  );
}
