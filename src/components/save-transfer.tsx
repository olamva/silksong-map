import { Download, Upload } from "lucide-react";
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
import { items } from "../items.ts";
import { parseProgress, type Progress } from "../progress.ts";

const download = (progress: Progress) => {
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

interface SaveTransferProps {
  name: string;
  progress: Progress;
  onReplace: (progress: Progress) => void;
}

export const SaveTransfer = ({
  name,
  progress,
  onReplace,
}: SaveTransferProps) => {
  const picker = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Progress | null>(null);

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
    <div className="grid grid-cols-2 gap-2">
      <Button
        variant="outline"
        className="h-11"
        onClick={() => download(progress)}
      >
        <Upload aria-hidden />
        Export
      </Button>
      <Button
        variant="outline"
        className="h-11"
        onClick={() => picker.current!.click()}
      >
        <Download aria-hidden />
        Import
      </Button>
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
      <AlertDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Replace {name}?</AlertDialogTitle>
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
    </div>
  );
};
