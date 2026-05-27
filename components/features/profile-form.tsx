"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import type { Profile } from "@/types";

const PRESET_COLORS = [
  "#6366f1", "#8b5cf6", "#ec4899", "#f43f5e",
  "#f59e0b", "#10b981", "#06b6d4", "#3b82f6",
];

const PRESET_AVATARS = [
  "🙂", "😊", "🧘", "🏃", "🎯", "💪", "🌟", "🎮",
  "📚", "🎨", "🍎", "🚀", "🎵", "🏋️", "🌿", "🦁",
];

const schema = z.object({
  name: z.string().min(1, "Name required").max(32, "Max 32 chars"),
  avatar: z.string().min(1),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});

type FormValues = z.infer<typeof schema>;

interface ProfileFormProps {
  defaultValues?: Partial<FormValues>;
  onSubmit: (values: FormValues) => Promise<void>;
  submitLabel?: string;
  isLoading?: boolean;
}

export function ProfileForm({
  defaultValues,
  onSubmit,
  submitLabel = "Save",
  isLoading = false,
}: ProfileFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      avatar: defaultValues?.avatar ?? "🙂",
      color: defaultValues?.color ?? "#6366f1",
    },
  });

  const selectedAvatar = watch("avatar");
  const selectedColor = watch("color");
  const [customEmoji, setCustomEmoji] = useState("");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Preview */}
      <div className="flex items-center gap-4">
        <div className="relative overflow-hidden w-16 h-16 rounded-full flex items-center justify-center text-3xl shadow-md flex-shrink-0">
          <svg aria-hidden className="absolute inset-0 w-full h-full" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="32" fill={selectedColor} fillOpacity="0.2" />
            <circle cx="32" cy="32" r="30.5" fill="none" stroke={selectedColor} strokeWidth="3" />
          </svg>
          <span className="relative z-10">{selectedAvatar}</span>
        </div>
        <div className="flex-1">
          <p className="text-sm text-muted-foreground">Preview</p>
          <p className="font-semibold truncate">{watch("name") || "Profile name"}</p>
        </div>
      </div>

      {/* Name */}
      <FormField label="Name" htmlFor="name" error={errors.name?.message}>
        <Input id="name" placeholder="e.g. Alice" {...register("name")} />
      </FormField>

      {/* Avatar picker */}
      <FormField label="Avatar">
        <div className="grid grid-cols-8 gap-1.5">
          {PRESET_AVATARS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => setValue("avatar", emoji)}
              className={cn(
                "w-9 h-9 rounded-lg text-xl flex items-center justify-center transition-all",
                selectedAvatar === emoji
                  ? "ring-2 ring-primary bg-primary/10 scale-110"
                  : "hover:bg-muted"
              )}
            >
              {emoji}
            </button>
          ))}
        </div>
        <div className="flex gap-2 mt-1">
          <Input
            placeholder="Or type an emoji…"
            value={customEmoji}
            onChange={(e) => setCustomEmoji(e.target.value)}
            className="h-8 text-sm"
            maxLength={2}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              if (customEmoji) {
                setValue("avatar", customEmoji);
                setCustomEmoji("");
              }
            }}
          >
            Use
          </Button>
        </div>
      </FormField>

      {/* Color picker */}
      <FormField label="Color">
        <div className="flex gap-2 flex-wrap">
          {PRESET_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              title={color}
              aria-label={`Select color ${color}`}
              onClick={() => setValue("color", color)}
              className={cn(
                "relative overflow-hidden w-8 h-8 rounded-full transition-all",
                selectedColor === color
                  ? "ring-2 ring-offset-2 ring-primary scale-110"
                  : "hover:scale-105"
              )}
            >
              <svg aria-hidden className="absolute inset-0 w-full h-full" viewBox="0 0 32 32">
                <circle cx="16" cy="16" r="16" fill={color} />
              </svg>
            </button>
          ))}
          <input
            type="color"
            value={selectedColor}
            onChange={(e) => setValue("color", e.target.value)}
            className="w-8 h-8 rounded-full cursor-pointer border-0 p-0 bg-transparent"
            title="Custom color"
          />
        </div>
      </FormField>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}
