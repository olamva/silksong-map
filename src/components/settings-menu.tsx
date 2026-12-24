import {
  Download,
  ExternalLink,
  ListOrdered,
  Settings2,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { items } from "../items.ts";
import { type Filters, parseProgress, type Progress } from "../progress.ts";
import { GameIcon } from "./game-icon.tsx";
import { Segmented } from "./segmented.tsx";

const acts = { 1: "Act 1", 2: "Act 2", 3: "Act 3" };

const credits = {
  "Silksong Checklists": "https://www.silksongchecklists.com",
  "Hollow Knight Wiki": "https://hollowknight.wiki",
  "Pharloom Calculator": "https://github.com/betorzdev/pharloom-calculator",
  "Silksong 107% Map": "https://github.com/mrtinotano/SilksongCompletionMap",
};

const save = (progress: Progress) => {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(progress, null, 2)], {
      type: "application/json",
    }),
  );
  Object.assign(document.createElement("a"), {
    href: url,
    download: "silksong-progress.json",
  }).click();
  URL.revokeObjectURL(url);
};

interface SettingsMenuProps {
  options: Filters;
  progress: Progress;
  onAct: (act: number) => void;
  onOptions: (options: Omit<Filters, "act">) => void;
  onReplace: (progress: Progress) => void;
  onCounts: () => void;
}

export const SettingsMenu = ({
  options,
  progress,
  onAct,
  onOptions,
  onReplace,
  onCounts,
}: SettingsMenuProps) => {
  const picker = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Progress | null>(null);
  const [open, setOpen] = useState(false);
  const [showCredits, setShowCredits] = useState(false);

  const replace = (next: Progress) => {
    onReplace(next);
    setPending(null);
    toast.success("Progress imported");
  };
  const load = async (file: File | undefined) => {
    if (!file) return;
    try {
      const next = parseProgress(await file.text(), items);
      if (
        progress.found.length ||
        progress.markers.length ||
        Object.keys(progress.counts).length
      )
        setPending(next);
      else replace(next);
    } catch {
      toast.error("This is not a progress file");
    }
  };

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              className="-mr-2 pointer-coarse:-mr-3 pointer-coarse:size-11"
              aria-label="Settings"
            />
          }
        >
          <Settings2 />
        </PopoverTrigger>
        <PopoverContent align="end" className="w-72 gap-0 p-2">
          <Segmented
            label="Act"
            className="mb-1 w-full"
            value={`${options.act}`}
            options={acts}
            onChange={(next) => onAct(Number(next))}
          />
          <label className="flex h-12 cursor-pointer items-center gap-3 rounded-md px-2 font-medium hover:bg-accent">
            <GameIcon icon="settings-sea-of-sorrow" className="size-7" />
            Sea of Sorrow
            <Switch
              className="ml-auto"
              checked={options.dlc}
              onCheckedChange={(dlc) =>
                onOptions({ steel: options.steel, dlc })
              }
            />
          </label>
          <label className="flex h-12 cursor-pointer items-center gap-3 rounded-md px-2 font-medium hover:bg-accent">
            <GameIcon icon="settings-steel-soul" className="size-7" />
            Steel Soul
            <Switch
              className="ml-auto"
              checked={options.steel}
              onCheckedChange={(steel) =>
                onOptions({ dlc: options.dlc, steel })
              }
            />
          </label>
          <Button
            variant="outline"
            className="mt-2 pointer-coarse:h-11"
            onClick={() => {
              setOpen(false);
              onCounts();
            }}
          >
            <ListOrdered aria-hidden />
            Enter counts
          </Button>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              className="pointer-coarse:h-11"
              onClick={() => save(progress)}
            >
              <Upload aria-hidden />
              Export
            </Button>
            <Button
              variant="outline"
              className="pointer-coarse:h-11"
              onClick={() => picker.current!.click()}
            >
              <Download aria-hidden />
              Import
            </Button>
          </div>
          <Button
            variant="link"
            size="sm"
            className="mx-auto mt-1 font-normal text-muted-foreground"
            onClick={() => setShowCredits(true)}
          >
            Credits
          </Button>
        </PopoverContent>
      </Popover>
      <input
        ref={picker}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(event) => {
          void load(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <Dialog open={showCredits} onOpenChange={setShowCredits}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Credits</DialogTitle>
          </DialogHeader>
          <ul className="grid gap-2">
            {Object.entries(credits).map(([name, link]) => (
              <li key={name}>
                <a
                  className="inline-flex items-center gap-1.5 underline underline-offset-4"
                  href={link}
                  target="_blank"
                  rel="noreferrer"
                >
                  {name}
                  <ExternalLink
                    aria-label="(opens in a new tab)"
                    className="size-3.5 text-muted-foreground"
                  />
                </a>
              </li>
            ))}
          </ul>
          <p className="text-muted-foreground">
            Hollow Knight: Silksong, its map and its icons are © Team Cherry.
            This is a fan project.
          </p>
        </DialogContent>
      </Dialog>
      <AlertDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Replace your progress?</AlertDialogTitle>
            <AlertDialogDescription>
              {progress.found.length} found items become{" "}
              {pending?.found.length ?? 0}, and {progress.markers.length}{" "}
              markers become {pending?.markers.length ?? 0}. You cannot undo
              this.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => pending && replace(pending)}>
              Replace
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
