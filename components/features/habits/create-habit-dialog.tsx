"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { HabitForm, type HabitFormValues } from "./habit-form";
import { createHabit } from "@/lib/actions/habits";
import { useHabitsStore } from "@/stores/habits-store";
import type { Category } from "@/types";

interface CreateHabitDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  defaultCategoryId?: string | null;
}

export function CreateHabitDialog({
  open,
  onOpenChange,
  categories,
  defaultCategoryId,
}: CreateHabitDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { addHabit } = useHabitsStore();

  async function handleSubmit(values: HabitFormValues) {
    setIsLoading(true);
    const { data, error } = await createHabit({
      ...values,
      description: values.description || undefined,
      customDays: values.frequency === "custom" ? values.customDays : undefined,
    });

    if (error || !data) {
      toast.error(error ?? "Failed to create habit");
    } else {
      addHabit(data);
      toast.success(`"${data.name}" created!`);
      onOpenChange(false);
    }
    setIsLoading(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle>New Habit</DialogTitle>
        </DialogHeader>
        <ScrollArea className="flex-1 overflow-auto px-6 pb-6">
          <div className="pt-4">
            <HabitForm
              categories={categories}
              defaultValues={{ categoryId: defaultCategoryId ?? null }}
              onSubmit={handleSubmit}
              submitLabel="Create Habit"
              isLoading={isLoading}
            />
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
