"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Resolver } from "react-hook-form";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { updateProfile } from "@/lib/actions/profiles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";
import type { Profile } from "@/types";

const AVATARS = ["🙂","😀","😎","🧘","🏃","💪","🎯","🦊","🐼","🦁","🌟","🔥","⚡","🎸","🚀"];
const COLORS: Array<{ hex: string; bg: string; ring: string }> = [
  { hex: "#6366f1", bg: "bg-[#6366f1]", ring: "ring-[#6366f1]" },
  { hex: "#8b5cf6", bg: "bg-[#8b5cf6]", ring: "ring-[#8b5cf6]" },
  { hex: "#ec4899", bg: "bg-[#ec4899]", ring: "ring-[#ec4899]" },
  { hex: "#f43f5e", bg: "bg-[#f43f5e]", ring: "ring-[#f43f5e]" },
  { hex: "#f97316", bg: "bg-[#f97316]", ring: "ring-[#f97316]" },
  { hex: "#eab308", bg: "bg-[#eab308]", ring: "ring-[#eab308]" },
  { hex: "#22c55e", bg: "bg-[#22c55e]", ring: "ring-[#22c55e]" },
  { hex: "#14b8a6", bg: "bg-[#14b8a6]", ring: "ring-[#14b8a6]" },
  { hex: "#06b6d4", bg: "bg-[#06b6d4]", ring: "ring-[#06b6d4]" },
  { hex: "#3b82f6", bg: "bg-[#3b82f6]", ring: "ring-[#3b82f6]" },
  { hex: "#94a3b8", bg: "bg-[#94a3b8]", ring: "ring-[#94a3b8]" },
  { hex: "#64748b", bg: "bg-[#64748b]", ring: "ring-[#64748b]" },
];

const schema = z.object({
  name: z.string().min(1, "Name is required").max(32),
  avatar: z.string().min(1),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  weekStartDay: z.union([z.literal(0), z.literal(1)]),
  theme: z.enum(["light", "dark", "system"]),
});

type FormValues = z.infer<typeof schema>;

interface ProfileSettingsFormProps {
  profile: Profile;
}

export function ProfileSettingsForm({ profile }: ProfileSettingsFormProps) {
  const [isPending, startTransition] = useTransition();
  const { setTheme } = useTheme();

  const { register, handleSubmit, watch, setValue, formState: { errors, isDirty } } =
    useForm<FormValues>({
      resolver: zodResolver(schema) as Resolver<FormValues>,
      defaultValues: {
        name: profile.name,
        avatar: profile.avatar,
        color: profile.color,
        weekStartDay: profile.settings.weekStartDay,
        theme: profile.settings.theme,
      },
    });

  const watchedAvatar = watch("avatar");
  const watchedColor = watch("color");
  const watchedTheme = watch("theme");
  const watchedWeekStart = watch("weekStartDay");

  function onSubmit(values: FormValues) {
    startTransition(async () => {
      const res = await updateProfile({
        id: profile.id,
        name: values.name,
        avatar: values.avatar,
        color: values.color,
        settings: {
          weekStartDay: values.weekStartDay,
          defaultView: profile.settings.defaultView,
          theme: values.theme,
          locale: profile.settings.locale ?? "en",
        },
      });
      if (res.error) {
        toast.error(res.error);
      } else {
        setTheme(values.theme);
        toast.success("Settings saved!");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Avatar picker */}
      <FormField label="Avatar">
        <div className="flex flex-wrap gap-2">
          {AVATARS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              title={emoji}
              aria-label={`Select avatar ${emoji}`}
              onClick={() => setValue("avatar", emoji, { shouldDirty: true })}
              className={cn(
                "w-9 h-9 rounded-lg text-lg flex items-center justify-center transition-all",
                watchedAvatar === emoji
                  ? "ring-2 ring-primary ring-offset-2 scale-110"
                  : "hover:bg-muted"
              )}
            >
              {emoji}
            </button>
          ))}
        </div>
      </FormField>

      {/* Name */}
      <FormField label="Name" htmlFor="name" error={errors.name?.message}>
        <Input id="name" {...register("name")} placeholder="Your name" />
      </FormField>

      {/* Color */}
      <FormField label="Profile color">
        <div className="flex flex-wrap gap-2">
          {COLORS.map(({ hex, bg, ring }) => (
            <button
              key={hex}
              type="button"
              title={hex}
              aria-label={`Select color ${hex}`}
              onClick={() => setValue("color", hex, { shouldDirty: true })}
              className={cn(
                "w-7 h-7 rounded-full transition-transform hover:scale-110",
                watchedColor === hex ? `ring-2 ring-offset-2 scale-110 ${ring}` : ""
              )}
            >
              <span className={`block w-full h-full rounded-full ${bg}`} aria-hidden />
            </button>
          ))}
        </div>
      </FormField>

      {/* Week start */}
      <FormField label="Week starts on">
        <SegmentedControl
          options={[
            { value: 1, label: "Monday" },
            { value: 0, label: "Sunday" },
          ]}
          value={watchedWeekStart}
          onChange={(v) => setValue("weekStartDay", v as 0 | 1, { shouldDirty: true })}
        />
      </FormField>

      {/* Theme */}
      <FormField label="Theme">
        <SegmentedControl
          options={[
            { value: "system", label: "Auto" },
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
          value={watchedTheme}
          onChange={(v) => setValue("theme", v as FormValues["theme"], { shouldDirty: true })}
        />
      </FormField>

      <Button type="submit" disabled={isPending || !isDirty} className="w-full">
        {isPending ? "Saving…" : "Save settings"}
      </Button>
    </form>
  );
}
