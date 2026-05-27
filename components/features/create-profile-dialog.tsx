"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ProfileForm } from "./profile-form";
import { createProfile } from "@/lib/actions/profiles";
import { useProfileStore } from "@/stores/profile-store";

interface CreateProfileDialogProps {
  trigger?: React.ReactNode;
  autoSignIn?: boolean;
}

export function CreateProfileDialog({
  trigger,
  autoSignIn = false,
}: CreateProfileDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { addProfile } = useProfileStore();
  const router = useRouter();

  async function handleSubmit(values: {
    name: string;
    avatar: string;
    color: string;
  }) {
    setIsLoading(true);
    const { data, error } = await createProfile(values);

    if (error || !data) {
      toast.error(error ?? "Failed to create profile");
      setIsLoading(false);
      return;
    }

    addProfile(data);
    toast.success(`Profile "${data.name}" created!`);
    setOpen(false);

    if (autoSignIn) {
      await signIn("profile", { profileId: data.id, redirect: false });
      router.push("/");
      router.refresh();
    }
    setIsLoading(false);
  }

  return (
    <>
      <div onClick={() => setOpen(true)} className="contents">
        {trigger ?? <Button>New Profile</Button>}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Profile</DialogTitle>
          </DialogHeader>
          <ProfileForm
            onSubmit={handleSubmit}
            submitLabel="Create & Switch"
            isLoading={isLoading}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
