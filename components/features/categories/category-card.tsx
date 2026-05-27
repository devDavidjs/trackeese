"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MoreHorizontal, Pencil, ArrowRight } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EditCategoryDialog } from "./edit-category-dialog";
import type { Category } from "@/types";

interface CategoryCardProps {
  category: Category;
  habitCount: number;
  completionRate: number;
  activeHabitCount: number;
}

export function CategoryCard({
  category,
  habitCount,
  completionRate,
  activeHabitCount,
}: CategoryCardProps) {
  const [editOpen, setEditOpen] = useState(false);
  const router = useRouter();

  function handleViewHabits() {
    router.push(`/habits?category=${category.id}`);
  }

  return (
    <>
      <div className="group relative rounded-xl border bg-card p-5 hover:shadow-md transition-all">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            {/* Icon with color bg */}
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
              style={{ backgroundColor: category.color + "22", border: `2px solid ${category.color}` }}
            >
              {category.icon}
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold truncate">{category.name}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {activeHabitCount} active habit{activeHabitCount !== 1 ? "s" : ""}
                {habitCount !== activeHabitCount && ` · ${habitCount - activeHabitCount} archived`}
              </p>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              className="opacity-0 group-hover:opacity-100 transition-opacity
                h-8 w-8 flex items-center justify-center rounded-md hover:bg-muted flex-shrink-0"
            >
              <MoreHorizontal className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => setEditOpen(true)}
                className="flex items-center gap-2 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={handleViewHabits}
                className="flex items-center gap-2 cursor-pointer"
              >
                <ArrowRight className="h-3.5 w-3.5" />
                View habits
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Completion rate */}
        {habitCount > 0 ? (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Completion rate</span>
              <span className="font-semibold" style={{ color: category.color }}>
                {completionRate}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${completionRate}%`,
                  backgroundColor: category.color,
                }}
              />
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground italic">No habits yet</p>
        )}

        {/* Clickable footer link */}
        {habitCount > 0 && (
          <button
            type="button"
            onClick={handleViewHabits}
            className="mt-3 flex items-center gap-1 text-xs font-medium transition-colors
              opacity-0 group-hover:opacity-100"
            style={{ color: category.color }}
          >
            View habits <ArrowRight className="h-3 w-3" />
          </button>
        )}
      </div>

      <EditCategoryDialog
        category={category}
        habitCount={habitCount}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
    </>
  );
}
