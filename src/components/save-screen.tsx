import { cn } from "cn";
import { Cloud, CloudOff, Plus } from "lucide-react";
import { useState } from "react";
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
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import type { Progress } from "../progress.ts";
import { maxSaves, type Save } from "../saves.ts";
import type { SyncStatus } from "../use-saves.ts";
import { SaveSlot, slotLook } from "./save-slot.tsx";
import { SaveTransfer } from "./save-transfer.tsx";

const names = Array.from({ length: maxSaves }, (_, i) => `Save ${i + 1}`);

const nextName = (saves: Save[]) => {
  const free = names.filter((name) =>
    saves.every((save) => save.name !== name),
  );
  return free.find((name) => names.indexOf(name) >= saves.length) ?? free[0]!;
};

const activeSlot = () =>
  document.querySelector<HTMLElement>("[data-slot-active=true]");

interface SaveScreenProps {
  wide: boolean;
  open: boolean;
  saves: Save[];
  active: Save;
  progress: Progress;
  status: SyncStatus;
  onOpenChange: (open: boolean) => void;
  onSelect: (id: string) => void;
  onAdd: (name: string) => string;
  onRename: (save: Save, name: string) => void;
  onRemove: (save: Save) => void;
  onReplace: (progress: Progress) => void;
}

export const SaveScreen = ({
  wide,
  open,
  saves,
  active,
  progress,
  status,
  onOpenChange,
  onSelect,
  onAdd,
  onRename,
  onRemove,
  onReplace,
}: SaveScreenProps) => {
  const [editing, setEditing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Save | null>(null);
  const change = (next: boolean) => {
    setEditing(null);
    onOpenChange(next);
  };

  const slots = (
    <div className="grid grid-cols-1 gap-2">
      {saves.map((save) => (
        <SaveSlot
          key={save.id}
          save={save}
          active={save.id === active.id}
          editing={save.id === editing}
          onSelect={() => {
            onSelect(save.id);
            change(false);
          }}
          onEdit={() => setEditing(save.id)}
          onRename={(name) => {
            if (name !== save.name) onRename(save, name);
            setEditing(null);
          }}
          onDelete={() => setDeleting(save)}
        />
      ))}
      {names.slice(saves.length).map((slot) => (
        <button
          key={slot}
          aria-label="New save"
          title="New save"
          className={cn(
            slotLook,
            "grid place-items-center border-dashed text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
          )}
          onClick={() => setEditing(onAdd(nextName(saves)))}
        >
          <Plus aria-hidden className="size-5" />
        </button>
      ))}
    </div>
  );
  const transfer = (
    <SaveTransfer
      name={active.name}
      progress={progress}
      onReplace={onReplace}
    />
  );
  const account =
    status === "guest" ? (
      <Button
        variant="outline"
        className="h-11 w-full gap-2"
        nativeButton={false}
        render={<a href="/api/auth/sign-in" />}
      >
        <img src="/google.svg" alt="" className="size-4" />
        Sign in with Google to sync
      </Button>
    ) : (
      <form
        method="post"
        action="/api/auth/sign-out"
        className="flex h-11 items-center gap-2 text-sm text-muted-foreground"
      >
        {status === "offline" ? (
          <CloudOff aria-hidden className="size-4" />
        ) : (
          <Cloud aria-hidden className="size-4" />
        )}
        {status === "offline" ? "Not synced" : "Synced"}
        <Button type="submit" variant="ghost" className="-mr-2.5 ml-auto h-11">
          Sign out
        </Button>
      </form>
    );

  return (
    <>
      {wide ? (
        <Dialog open={open} onOpenChange={change}>
          <DialogContent
            initialFocus={activeSlot}
            className="grid-cols-1 sm:max-w-md"
          >
            <DialogTitle>Saves</DialogTitle>
            {slots}
            {transfer}
            {account}
          </DialogContent>
        </Dialog>
      ) : (
        <Drawer showSwipeHandle open={open} onOpenChange={change}>
          <DrawerContent
            initialFocus={activeSlot}
            className="mx-auto max-w-md pb-[env(safe-area-inset-bottom)] sm:data-[swipe-direction=down]:border-x"
          >
            <DrawerTitle className="sr-only">Saves</DrawerTitle>
            <div className="grid grid-cols-1 gap-4 p-4">
              {slots}
              {transfer}
              {account}
            </div>
          </DrawerContent>
        </Drawer>
      )}
      <AlertDialog
        open={deleting !== null}
        onOpenChange={(next) => !next && setDeleting(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              You cannot undo this.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (deleting) onRemove(deleting);
                setDeleting(null);
                setEditing(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
