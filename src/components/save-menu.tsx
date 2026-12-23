import { cn } from "cn";
import {
  Check,
  ChevronsUpDown,
  Cloud,
  CloudOff,
  LogOut,
  Pencil,
  Plus,
} from "lucide-react";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { savePercent } from "../progress.ts";
import { maxSaves, type Save } from "../saves.ts";
import type { SyncStatus } from "../use-saves.ts";
import { GameIcon } from "./game-icon.tsx";
import { SaveDialog } from "./save-dialog.tsx";

const nextName = (saves: Save[]) => {
  const names = saves.map((save) => save.name);
  const free = Array.from({ length: maxSaves }, (_, i) => `Save ${i + 1}`);
  return (
    free.slice(saves.length).find((name) => !names.includes(name)) ??
    free.find((name) => !names.includes(name))!
  );
};

interface SaveMenuProps {
  saves: Save[];
  active: Save;
  status: SyncStatus;
  onSelect: (id: string) => void;
  onAdd: (name: string) => void;
  onRename: (save: Save, name: string) => void;
  onRemove: (save: Save) => void;
}

export const SaveMenu = ({
  saves,
  active,
  status,
  onSelect,
  onAdd,
  onRename,
  onRemove,
}: SaveMenuProps) => {
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Save | null>(null);
  const [deleting, setDeleting] = useState<Save | null>(null);
  const rows = saves.length ? saves : [active];

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="ghost"
              className="-ml-2 max-w-full px-2 pointer-coarse:h-11"
              aria-label={`Save: ${active.name}`}
            />
          }
        >
          <span className="truncate">{active.name}</span>
          <ChevronsUpDown aria-hidden className="text-muted-foreground" />
        </PopoverTrigger>
        <PopoverContent align="start" className="w-80 gap-0 p-2">
          <ul>
            {rows.map((save) => (
              <li
                key={save.id}
                className="flex items-center rounded-md hover:bg-accent"
              >
                <button
                  className="flex h-11 min-w-0 flex-1 items-center gap-2 px-2 text-left font-medium"
                  aria-current={save.id === active.id}
                  onClick={() => {
                    onSelect(save.id);
                    setOpen(false);
                  }}
                >
                  <Check
                    aria-hidden
                    className={cn(
                      "size-4 shrink-0",
                      save.id !== active.id && "invisible",
                    )}
                  />
                  <span className="truncate">{save.name}</span>
                  {save.steel && (
                    <GameIcon
                      icon="settings-steel-soul"
                      label="Steel Soul"
                      className="size-6"
                    />
                  )}
                  <span className="ml-auto pl-2 font-normal text-muted-foreground tabular-nums">
                    {savePercent(save)}%
                  </span>
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="mx-1 text-muted-foreground pointer-coarse:size-11"
                  aria-label={`Edit ${save.name}`}
                  onClick={() => setEditing(save)}
                >
                  <Pencil />
                </Button>
              </li>
            ))}
          </ul>
          {rows.length < maxSaves && (
            <Button
              variant="ghost"
              className="h-11 justify-start gap-2 px-2"
              onClick={() => setAdding(true)}
            >
              <Plus aria-hidden />
              New save
            </Button>
          )}
          <div className="mt-2 border-t pt-2">
            {status === "guest" ? (
              <Button
                variant="outline"
                className="w-full gap-2 pointer-coarse:h-11"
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
                className="flex items-center gap-2 pl-2 text-muted-foreground"
              >
                {status === "offline" ? (
                  <CloudOff aria-hidden className="size-4" />
                ) : (
                  <Cloud aria-hidden className="size-4" />
                )}
                {status === "offline" ? "Not synced" : "Synced"}
                <Button
                  type="submit"
                  variant="ghost"
                  className="ml-auto pointer-coarse:h-11"
                >
                  <LogOut aria-hidden />
                  Sign out
                </Button>
              </form>
            )}
          </div>
        </PopoverContent>
      </Popover>
      {adding && (
        <SaveDialog
          title="New save"
          name={nextName(rows)}
          onSubmit={(name) => {
            onAdd(name);
            setOpen(false);
          }}
          onClose={() => setAdding(false)}
        />
      )}
      {editing && (
        <SaveDialog
          title="Edit save"
          name={editing.name}
          onSubmit={(name) => onRename(editing, name)}
          onDelete={() => {
            setDeleting(editing);
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
        />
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
