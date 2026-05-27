"use client";

import { useForm, Controller, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

// ── Constants ─────────────────────────────────────────────────────────────────

const PRESET_COLORS = [
  "#6366f1", "#8b5cf6", "#ec4899", "#f43f5e",
  "#f59e0b", "#10b981", "#06b6d4", "#3b82f6",
  "#84cc16", "#f97316",
];

const PRESET_ICONS = [
  "✅", "💪", "📚", "🏃", "🧘", "💧", "🥗", "😴",
  "✍️", "🎯", "🏋️", "🚴", "🎵", "🌿", "💊", "🛁",
  "🧹", "📝", "🎮", "☕", "🌅", "🦷", "🧠", "❤️",
];

const DAYS = [
  { label: "Sun", value: 0 },
  { label: "Mon", value: 1 },
  { label: "Tue", value: 2 },
  { label: "Wed", value: 3 },
  { label: "Thu", value: 4 },
  { label: "Fri", value: 5 },
  { label: "Sat", value: 6 },
];

// ── Schema ────────────────────────────────────────────────────────────────────

export const habitFormSchema = z.object({
  name: z.string().min(1, "Name is required").max(64, "Max 64 characters"),
  description: z.string().max(256).optional().or(z.literal("")),
  categoryId: z.string().optional().nullable(),
  frequency: z.enum(["daily", "weekly", "custom"]),
  customDays: z.array(z.number().int().min(0).max(6)).optional(),
  // z.number() — react-hook-form uses valueAsNumber on the input
  targetCount: z.number().int().min(1, "Min 1").max(9999),
  unit: z.string().min(1).max(32),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  icon: z.string().min(1),
});

export type HabitFormValues = z.infer<typeof habitFormSchema>;

// ── Component ─────────────────────────────────────────────────────────────────

interface HabitFormProps {
  defaultValues?: Partial<HabitFormValues>;
  categories: Category[];
  onSubmit: (values: HabitFormValues) => Promise<void>;
  submitLabel?: string;
  isLoading?: boolean;
}

export function HabitForm({
  defaultValues,
  categories,
  onSubmit,
  submitLabel = "Save",
  isLoading = false,
}: HabitFormProps) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<HabitFormValues>({
    // Cast needed: Zod v4 resolver types differ slightly from react-hook-form's generic
    resolver: zodResolver(habitFormSchema) as Resolver<HabitFormValues>,
    defaultValues: {
      name: "",
      description: "",
      categoryId: null,
      frequency: "daily",
      customDays: [1, 2, 3, 4, 5],
      targetCount: 1,
      unit: "times",
      color: "#6366f1",
      icon: "✅",
      ...defaultValues,
    },
  });

  const [customIconInput, setCustomIconInput] = useState("");
  const frequency = watch("frequency");
  const customDays = watch("customDays") ?? [];
  const selectedColor = watch("color");
  const selectedIcon = watch("icon");
  const targetCount = watch("targetCount");

  function toggleDay(day: number) {
    const current = customDays;
    const next = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day].sort();
    setValue("customDays", next);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Preview strip */}
      <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/40 border">
        <div className="relative w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0 overflow-hidden">
          <svg aria-hidden className="absolute inset-0 w-full h-full" viewBox="0 0 40 40">
            <rect width="40" height="40" rx="8" fill={selectedColor} fillOpacity="0.2" />
          </svg>
          <span className="relative z-10">{selectedIcon}</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-sm truncate">
            {watch("name") || "Habit name"}
          </p>
          <p className="text-xs text-muted-foreground">
            {frequency === "daily" && "Every day"}
            {frequency === "weekly" && "Once a week"}
            {frequency === "custom" &&
              customDays
                .map((d) => DAYS.find((x) => x.value === d)?.label)
                .join(", ")}
            {targetCount > 1 && ` · ${targetCount} ${watch("unit")}`}
          </p>
        </div>
      </div>

      {/* Name */}
      <FormField label="Name" htmlFor="name" error={errors.name?.message}>
        <Input id="name" placeholder="e.g. Morning Run" {...register("name")} />
      </FormField>

      {/* Description */}
      <FormField
        label={<>Description <span className="text-muted-foreground">(optional)</span></>}
        htmlFor="description"
      >
        <Textarea
          id="description"
          placeholder="What does this habit involve?"
          rows={2}
          className="resize-none"
          {...register("description")}
        />
      </FormField>

      {/* Category */}
      <FormField label="Category">
        <Controller
          control={control}
          name="categoryId"
          render={({ field }) => (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => field.onChange(null)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
                  !field.value
                    ? "bg-primary text-primary-foreground border-primary"
                    : "hover:bg-muted border-border"
                )}
              >
                None
              </button>
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => field.onChange(cat.id)}
                  className={cn(
                    "relative overflow-hidden flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
                    field.value === cat.id
                      ? "border-transparent text-white"
                      : "hover:bg-muted border-border"
                  )}
                >
                  {field.value === cat.id && (
                    <svg aria-hidden className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                      <rect width="100" height="100" fill={cat.color} />
                    </svg>
                  )}
                  <span className="relative z-10">{cat.icon} {cat.name}</span>
                </button>
              ))}
            </div>
          )}
        />
      </FormField>

      {/* Frequency */}
      <FormField label="Frequency">
        <Controller
          control={control}
          name="frequency"
          render={({ field }) => (
            <SegmentedControl
              options={[
                { value: "daily", label: "Daily" },
                { value: "weekly", label: "Weekly" },
                { value: "custom", label: "Custom" },
              ]}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </FormField>

      {/* Custom days */}
      {frequency === "custom" && (
        <FormField
          label="Days of the week"
          error={customDays.length === 0 ? "Select at least one day" : undefined}
        >
          <div className="flex gap-1.5 flex-wrap">
            {DAYS.map(({ label, value }) => (
              <button
                key={value}
                type="button"
                onClick={() => toggleDay(value)}
                className={cn(
                  "relative overflow-hidden w-10 h-10 rounded-full text-xs font-semibold border transition-all",
                  customDays.includes(value)
                    ? "border-transparent text-white scale-110"
                    : "hover:bg-muted border-border"
                )}
              >
                {customDays.includes(value) && (
                  <svg aria-hidden className="absolute inset-0 w-full h-full" viewBox="0 0 40 40">
                    <circle cx="20" cy="20" r="20" fill={selectedColor} />
                  </svg>
                )}
                <span className="relative z-10">{label}</span>
              </button>
            ))}
          </div>
        </FormField>
      )}

      {/* Target + Unit */}
      <div className="grid grid-cols-2 gap-3">
        <FormField label="Target" htmlFor="targetCount" error={errors.targetCount?.message}>
          <Input
            id="targetCount"
            type="number"
            min={1}
            max={9999}
            {...register("targetCount", { valueAsNumber: true })}
          />
        </FormField>
        <FormField label="Unit" htmlFor="unit" error={errors.unit?.message}>
          <Input id="unit" placeholder="e.g. pages, km, glasses" {...register("unit")} />
        </FormField>
      </div>

      {/* Icon */}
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
            value={customIconInput}
            onChange={(e) => setCustomIconInput(e.target.value)}
            className="h-8 text-sm"
            maxLength={2}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              if (customIconInput) {
                setValue("icon", customIconInput);
                setCustomIconInput("");
              }
            }}
          >
            Use
          </Button>
        </div>
      </FormField>

      {/* Color */}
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
