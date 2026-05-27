"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CategoryForm, type CategoryFormValues } from "./category-form";
import { createCategory } from "@/lib/actions/categories";
import { useHabitsStore } from "@/stores/habits-store";

interface CreateCategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (id: string) => void;
}

export function CreateCategoryDialog({
  open,
  onOpenChange,
  onCreated,
}: CreateCategoryDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { addCategory } = useHabitsStore();

  async function handleSubmit(values: CategoryFormValues) {
    setIsLoading(true);
    const { data, error } = await createCategory(values);
    if (error || !data) {
      toast.error(error ?? "Failed to create category");
    } else {
      addCategory(data);
      toast.success(`"${data.name}" created!`);
      onOpenChange(false);
      onCreated?.(data.id);
    }
    setIsLoading(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New Category</DialogTitle>
        </DialogHeader>
        <CategoryForm
          onSubmit={handleSubmit}
          submitLabel="Create Category"
          isLoading={isLoading}
        />
      </DialogContent>
    </Dialog>
  );
}
