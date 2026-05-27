"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CategoryForm, type CategoryFormValues } from "./category-form";
import { updateCategory, deleteCategory } from "@/lib/actions/categories";
import { useHabitsStore } from "@/stores/habits-store";
import type { Category } from "@/types";

interface EditCategoryDialogProps {
  category: Category;
  habitCount: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditCategoryDialog({
  category,
  habitCount,
  open,
  onOpenChange,
}: EditCategoryDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const { updateCategory: storeUpdate, removeCategory } = useHabitsStore();

  async function handleSubmit(values: CategoryFormValues) {
    setIsLoading(true);
    const { data, error } = await updateCategory(category.id, values);
    if (error || !data) {
      toast.error(error ?? "Failed to update category");
    } else {
      storeUpdate(data);
      toast.success("Category updated");
      onOpenChange(false);
    }
    setIsLoading(false);
  }

  async function handleDelete() {
    const { error } = await deleteCategory(category.id);
    if (error) {
      toast.error(error);
    } else {
      removeCategory(category.id);
      toast.success(`"${category.name}" deleted`);
      onOpenChange(false);
    }
    setShowDelete(false);
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
          </DialogHeader>
          <CategoryForm
            defaultValues={{ name: category.name, icon: category.icon, color: category.color }}
            onSubmit={handleSubmit}
            submitLabel="Save Changes"
            isLoading={isLoading}
          />
          <Separator />
          <Button
            type="button"
            variant="outline"
            className="w-full text-destructive hover:text-destructive"
            onClick={() => setShowDelete(true)}
          >
            Delete Category
          </Button>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDelete} onOpenChange={setShowDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &ldquo;{category.name}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              {habitCount > 0
                ? `${habitCount} habit${habitCount > 1 ? "s" : ""} will become uncategorized. All logs and streaks are preserved.`
                : "This category has no habits. It will be permanently removed."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
