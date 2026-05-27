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
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ProfileForm } from "./profile-form";
import { updateProfile, deleteProfile } from "@/lib/actions/profiles";
import { useProfileStore } from "@/stores/profile-store";
import type { Profile } from "@/types";

interface EditProfileDialogProps {
  profile: Profile;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isActive: boolean;
}

export function EditProfileDialog({
  profile,
  open,
  onOpenChange,
  isActive,
}: EditProfileDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const { updateProfile: updateStore, removeProfile } = useProfileStore();

  async function handleSubmit(values: {
    name: string;
    avatar: string;
    color: string;
  }) {
    setIsLoading(true);
    const { data, error } = await updateProfile({ id: profile.id, ...values });

    if (error || !data) {
      toast.error(error ?? "Failed to update profile");
    } else {
      updateStore(data);
      toast.success("Profile updated");
      onOpenChange(false);
    }
    setIsLoading(false);
  }

  async function handleDelete() {
    const { error } = await deleteProfile(profile.id);
    if (error) {
      toast.error(error);
    } else {
      removeProfile(profile.id);
      toast.success(`"${profile.name}" deleted`);
      onOpenChange(false);
    }
    setShowDeleteConfirm(false);
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
          </DialogHeader>

          <ProfileForm
            defaultValues={{
              name: profile.name,
              avatar: profile.avatar,
              color: profile.color,
            }}
            onSubmit={handleSubmit}
            submitLabel="Save Changes"
            isLoading={isLoading}
          />

          {!isActive && (
            <>
              <Separator />
              <Button
                type="button"
                variant="destructive"
                className="w-full"
                onClick={() => setShowDeleteConfirm(true)}
              >
                Delete Profile
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Separate controlled alert dialog to avoid nesting issues */}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &ldquo;{profile.name}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the profile and all its habits, logs,
              streaks, and goals. This action cannot be undone.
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
