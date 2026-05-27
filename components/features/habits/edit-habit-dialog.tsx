"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { HabitForm, type HabitFormValues } from "./habit-form";
import { updateHabit, archiveHabit } from "@/lib/actions/habits";
import { useHabitsStore } from "@/stores/habits-store";
import type { Category, Habit } from "@/types";

interface EditHabitDialogProps {
  habit: Habit;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
}

export function EditHabitDialog({
  habit,
  open,
  onOpenChange,
  categories,
}: EditHabitDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showArchive, setShowArchive] = useState(false);
  const { updateHabit: updateStore, removeHabit } = useHabitsStore();

  async function handleSubmit(values: HabitFormValues) {
    setIsLoading(true);
    const { data, error } = await updateHabit(habit.id, {
      ...values,
      description: values.description || undefined,
      customDays: values.frequency === "custom" ? values.customDays : undefined,
    });
    if (error || !data) {
      toast.error(error ?? "Failed to update habit");
    } else {
      updateStore(data);
      toast.success("Habit updated");
      onOpenChange(false);
    }
    setIsLoading(false);
  }

  async function handleArchive() {
    const { error } = await archiveHabit(habit.id);
    if (error) {
      toast.error(error);
    } else {
      removeHabit(habit.id);
      toast.success(`"${habit.name}" archived`);
      onOpenChange(false);
    }
    setShowArchive(false);
  }

  const defaultValues: Partial<HabitFormValues> = {
    name: habit.name,
    description: habit.description ?? "",
    categoryId: habit.categoryId,
    frequency: habit.frequency,
    customDays: habit.customDays ?? [1, 2, 3, 4, 5],
    targetCount: habit.targetCount,
    unit: habit.unit,
    color: habit.color,
    icon: habit.icon,
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col p-0">
          <DialogHeader className="px-6 pt-6 pb-0">
            <DialogTitle>Edit Habit</DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1 overflow-auto px-6 pb-6">
            <div className="pt-4 space-y-5">
              <HabitForm
                defaultValues={defaultValues}
                categories={categories}
                onSubmit={handleSubmit}
                submitLabel="Save Changes"
                isLoading={isLoading}
              />
              <Separator />
              <Button
                type="button"
                variant="outline"
                className="w-full text-muted-foreground"
                onClick={() => setShowArchive(true)}
              >
                Archive Habit
              </Button>
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showArchive} onOpenChange={setShowArchive}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive &ldquo;{habit.name}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              Archived habits won&apos;t appear in your daily log. All history
              is preserved and you can unarchive at any time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleArchive}>Archive</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
