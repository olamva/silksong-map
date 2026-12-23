import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { type Item, stacks } from "../items.ts";
import { GameIcon } from "./game-icon.tsx";

interface CountsDialogProps {
  open: boolean;
  counted: Item[];
  found: Set<string>;
  unknown: Record<string, number>;
  onOpenChange: (open: boolean) => void;
  onCount: (stack: string, count: number) => void;
}

export const CountsDialog = ({
  open,
  counted,
  found,
  unknown,
  onOpenChange,
  onCount,
}: CountsDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>How many do you have?</DialogTitle>
      </DialogHeader>
      <ul>
        {Object.entries(stacks).map(([id, name]) => {
          const all = counted.filter((item) => item.stack === id);
          if (!all.length) return null;
          const marked = all.filter((item) => found.has(item.id)).length;
          return (
            <li key={id}>
              <label className="flex h-12 items-center gap-3">
                <GameIcon icon={all[0]!.icon} className="size-7" />
                <span className="flex-1">{name}</span>
                <Input
                  type="number"
                  inputMode="numeric"
                  className="w-16 text-right text-base tabular-nums pointer-coarse:h-11"
                  min={0}
                  max={all.length}
                  defaultValue={marked + (unknown[id] ?? 0) || ""}
                  placeholder="0"
                  onFocus={(event) => event.target.select()}
                  onChange={(event) =>
                    onCount(
                      id,
                      Math.min(
                        all.length,
                        Math.trunc(+event.target.value) || 0,
                      ),
                    )
                  }
                  onBlur={(event) => {
                    const count = Math.min(
                      all.length,
                      Math.max(marked, Math.trunc(+event.target.value) || 0),
                    );
                    event.target.value = count ? String(count) : "";
                  }}
                />
                <span className="w-7 text-muted-foreground tabular-nums">
                  /{all.length}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </DialogContent>
  </Dialog>
);
