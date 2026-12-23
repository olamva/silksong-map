import { cn } from "cn";
import { Check, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { saveCompletion } from "../progress.ts";
import type { Save } from "../saves.ts";
import { GameIcon } from "./game-icon.tsx";

export const slotLook = "h-20 w-full rounded-xl border";

interface SaveSlotProps {
  save: Save;
  active: boolean;
  editing: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
}

export const SaveSlot = ({
  save,
  active,
  editing,
  onSelect,
  onEdit,
  onRename,
  onDelete,
}: SaveSlotProps) => {
  const { percent, share } = saveCompletion(save);

  if (editing)
    return (
      <form
        className={cn(slotLook, "flex items-center gap-2 bg-accent px-3")}
        onSubmit={(event) => {
          event.preventDefault();
          const name = String(new FormData(event.currentTarget).get("name"));
          onRename(name.trim() || save.name);
        }}
      >
        <Input
          autoFocus
          name="name"
          aria-label="Name"
          autoComplete="off"
          enterKeyHint="done"
          maxLength={40}
          defaultValue={save.name}
          className="h-11 flex-1 text-base md:text-base"
          onFocus={(event) => event.target.select()}
        />
        <Button
          variant="destructive"
          className="size-11"
          aria-label={`Delete ${save.name}`}
          title="Delete"
          onClick={onDelete}
        >
          <Trash2 />
        </Button>
        <Button
          type="submit"
          className="size-11"
          aria-label="Done"
          title="Done"
        >
          <Check />
        </Button>
      </form>
    );

  return (
    <div
      className={cn(
        slotLook,
        "relative transition-colors hover:bg-accent",
        active && "border-foreground bg-accent/50",
      )}
    >
      <button
        aria-current={active}
        data-slot-active={active}
        className="flex size-full flex-col justify-center gap-3 rounded-xl pr-16 pl-4 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        onClick={onSelect}
      >
        <span className="flex w-full items-center gap-2 text-base leading-none font-medium">
          <span className="truncate leading-tight">{save.name}</span>
          {save.steel && (
            <GameIcon
              icon="settings-steel-soul"
              label="Steel Soul"
              className="-my-2 size-7"
            />
          )}
          <span className="ml-auto pl-2 tabular-nums">{percent}%</span>
        </span>
        <Progress aria-label="Completion" value={share} />
      </button>
      <Button
        variant="ghost"
        className="absolute top-1/2 right-2 size-11 -translate-y-1/2 text-muted-foreground active:not-aria-[haspopup]:-translate-y-1/2"
        aria-label={`Edit ${save.name}`}
        title="Edit"
        onClick={onEdit}
      >
        <Pencil />
      </Button>
    </div>
  );
};
