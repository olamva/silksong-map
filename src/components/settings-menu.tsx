import { Download, Info, Settings2, Upload } from "lucide-react";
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
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { items } from "../items.ts";
import { type Content, type Filters, parseProgress } from "../progress.ts";

const contents: Record<Content, string> = {
  all: "All content",
  base: "Base game",
  dlc: "Sea of Sorrow",
};
const credits = {
  "Silksong Checklists": "https://www.silksongchecklists.com",
  "Hollow Knight Wiki": "https://hollowknight.wiki",
  "Pharloom Calculator": "https://github.com/betorzdev/pharloom-calculator",
  "Silksong 107% Map": "https://github.com/mrtinotano/SilksongCompletionMap",
};

const save = (found: string[]) => {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify({ found }, null, 2)], {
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
  filters: Filters;
  found: string[];
  onFilters: (filters: Filters) => void;
  onReplace: (found: string[]) => void;
}

export const SettingsMenu = ({
  filters,
  found,
  onFilters,
  onReplace,
}: SettingsMenuProps) => {
  const picker = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<string[] | null>(null);
  const [showCredits, setShowCredits] = useState(false);

  const replace = (ids: string[]) => {
    onReplace(ids);
    setPending(null);
    toast.success(`${ids.length} items imported`);
  };
  const load = async (file: File | undefined) => {
    if (!file) return;
    try {
      const ids = parseProgress(await file.text(), items);
      if (found.length) setPending(ids);
      else replace(ids);
    } catch {
      toast.error("This is not a progress file");
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              className="pointer-coarse:size-11"
              aria-label="Settings"
            />
          }
        >
          <Settings2 />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuRadioGroup
            value={filters.content}
            onValueChange={(content) =>
              onFilters({ ...filters, content: content as Content })
            }
          >
            {(Object.keys(contents) as Content[]).map((id) => (
              <DropdownMenuRadioItem
                key={id}
                value={id}
                className="pointer-coarse:h-10"
              >
                {contents[id]}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem
            className="pointer-coarse:h-10"
            checked={filters.steel}
            onCheckedChange={(steel) => onFilters({ ...filters, steel })}
          >
            Steel Soul
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="pointer-coarse:h-10"
            onClick={() => save(found)}
          >
            <Download aria-hidden />
            Export progress
          </DropdownMenuItem>
          <DropdownMenuItem
            className="pointer-coarse:h-10"
            onClick={() => picker.current!.click()}
          >
            <Upload aria-hidden />
            Import progress
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="pointer-coarse:h-10"
            onClick={() => setShowCredits(true)}
          >
            <Info aria-hidden />
            Credits
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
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
                  className="underline underline-offset-4"
                  href={link}
                  target="_blank"
                  rel="noreferrer"
                >
                  {name}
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
              {found.length} found items become {pending?.length ?? 0}. You
              cannot undo this.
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
