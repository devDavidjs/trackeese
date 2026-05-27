"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Resolver } from "react-hook-form";
import { toast } from "sonner";
import { createGoal } from "@/lib/actions/goals";
import type { GoalWithProgress } from "@/lib/actions/goals";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { NativeSelect } from "@/components/ui/native-select";
import { toISODate } from "@/lib/utils/dates";

interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
}

interface GoalFormProps {
  habits: Habit[];
  onCreated: (goal: GoalWithProgress) => void;
  onCancel: () => void;
}

const schema = z.object({
  habitId: z.string().min(1, "Habit is required"),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date"),
  targetValue: z.number().int().min(1, "Must be at least 1"),
});

type FormValues = z.infer<typeof schema>;

// Minimum date: tomorrow
function minDate() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return toISODate(d);
}

export function GoalForm({ habits, onCreated, onCancel }: GoalFormProps) {
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema) as Resolver<FormValues>,
    defaultValues: {
      habitId: habits[0]?.id ?? "",
      targetDate: "",
      targetValue: 30,
    },
  });

  function onSubmit(values: FormValues) {
    startTransition(async () => {
      const res = await createGoal(values);
      if (res.error || !res.data) {
        toast.error(res.error ?? "Failed to create goal");
      } else {
        toast.success("Goal created!");
        onCreated(res.data);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Habit selector */}
      <FormField label="Habit" htmlFor="habitId" error={errors.habitId?.message}>
        <NativeSelect id="habitId" {...register("habitId")}>
          {habits.map((h) => (
            <option key={h.id} value={h.id}>
              {h.icon} {h.name}
            </option>
          ))}
        </NativeSelect>
      </FormField>

      {/* Target value */}
      <FormField
        label="Target completions"
        htmlFor="targetValue"
        error={errors.targetValue?.message}
        hint="How many times the habit must be completed to reach this goal."
      >
        <Input
          id="targetValue"
          type="number"
          min={1}
          max={9999}
          {...register("targetValue", { valueAsNumber: true })}
        />
      </FormField>

      {/* Target date */}
      <FormField label="Deadline" htmlFor="targetDate" error={errors.targetDate?.message}>
        <Input
          id="targetDate"
          type="date"
          min={minDate()}
          {...register("targetDate")}
        />
      </FormField>

      {/* Actions */}
      <div className="flex gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="flex-1"
          disabled={isPending}
        >
          Cancel
        </Button>
        <Button type="submit" className="flex-1" disabled={isPending || habits.length === 0}>
          {isPending ? "Creating…" : "Create goal"}
        </Button>
      </div>

      {habits.length === 0 && (
        <p className="text-xs text-muted-foreground text-center">
          Add at least one habit first.
        </p>
      )}
    </form>
  );
}
