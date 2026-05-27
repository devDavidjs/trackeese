"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { cn } from "@/lib/utils";
import type { Resolver } from "react-hook-form";

// ── Constants ─────────────────────────────────────────────────────────────────

const PRESET_COLORS = [
  "#6366f1", "#8b5cf6", "#ec4899", "#f43f5e",
  "#f59e0b", "#10b981", "#06b6d4", "#3b82f6",
  "#84cc16", "#f97316", "#14b8a6", "#a855f7",
];

const PRESET_ICONS = [
  "💪", "📚", "🏃", "🧘", "🥗", "😴", "✍️", "🎯",
  "🏋️", "🎵", "🌿", "🧠", "❤️", "🎨", "🚀", "🌅",
  "📁", "🏠", "💼", "🎮", "☕", "🌍", "🦷", "💊",
];

// ── Schema ────────────────────────────────────────────────────────────────────

export const categoryFormSchema = z.object({
  name: z.string().min(1, "Name required").max(48, "Max 48 characters"),
  icon: z.string().min(1),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Invalid color"),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

// ── Component ─────────────────────────────────────────────────────────────────

interface CategoryFormProps {
  defaultValues?: Partial<CategoryFormValues>;
  onSubmit: (values: CategoryFormValues) => Promise<void>;
  submitLabel?: string;
  isLoading?: boolean;
}

export function CategoryForm({
  defaultValues,
  onSubmit,
  submitLabel = "Save",
  isLoading = false,
}: CategoryFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema) as Resolver<CategoryFormValues>,
    defaultValues: {
      name: "",
      icon: "📁",
      color: "#6366f1",
      ...defaultValues,
    },
  });

  const [customIcon, setCustomIcon] = useState("");
  const selectedIcon = watch("icon");
  const selectedColor = watch("color");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Preview */}
      <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/40 border">
        <div className="relative overflow-hidden w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
          <svg aria-hidden className="absolute inset-0 w-full h-full" viewBox="0 0 48 48">
            <rect width="48" height="48" rx="12" fill={selectedColor} fillOpacity="0.2" stroke={selectedColor} strokeWidth="2" />
          </svg>
          <span className="relative z-10">{selectedIcon}</span>
        </div>
        <div>
          <p className="font-semibold text-sm">{watch("name") || "Category name"}</p>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <svg aria-hidden className="w-2 h-2 shrink-0" viewBox="0 0 8 8">
              <circle cx="4" cy="4" r="4" fill={selectedColor} />
            </svg>
            {selectedColor}
          </p>
        </div>
      </div>

      {/* Name */}
      <FormField label="Name" htmlFor="cat-name" error={errors.name?.message}>
        <Input id="cat-name" placeholder="e.g. Health, Learning…" {...register("name")} />
      </FormField>

      {/* Icon picker */}
      <FormField label="Icon">
        <div className="grid grid-cols-8 gap-1.5">
          {PRESET_ICONS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => setValue("icon", emoji)}
              className={cn(
                "w-9 h-9 rounded-lg text-xl flex items-center justify-center transition-all",
                selectedIcon === emoji
                  ? "ring-2 ring-primary bg-primary/10 scale-110"
                  : "hover:bg-muted"
              )}
            >
              {emoji}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Custom emoji…"
            value={customIcon}
            onChange={(e) => setCustomIcon(e.target.value)}
            className="h-8 text-sm"
            maxLength={2}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              if (customIcon) { setValue("icon", customIcon); setCustomIcon(""); }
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
