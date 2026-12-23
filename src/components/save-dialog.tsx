import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface SaveDialogProps {
  title: string;
  name: string;
  onSubmit: (name: string) => void;
  onDelete?: () => void;
  onClose: () => void;
}

export const SaveDialog = ({
  title,
  name,
  onSubmit,
  onDelete,
  onClose,
}: SaveDialogProps) => (
  <Dialog open onOpenChange={(open) => !open && onClose()}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
      </DialogHeader>
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          const value = new FormData(event.currentTarget).get("name");
          onSubmit(String(value).trim() || name);
          onClose();
        }}
      >
        <Input
          autoFocus
          name="name"
          aria-label="Name"
          autoComplete="off"
          maxLength={40}
          defaultValue={name}
          className="pointer-coarse:h-11"
          onFocus={(event) => event.target.select()}
        />
        <div className="flex justify-end gap-2">
          {onDelete && (
            <Button
              variant="destructive"
              className="mr-auto pointer-coarse:h-11"
              onClick={onDelete}
            >
              Delete
            </Button>
          )}
          <Button type="submit" className="pointer-coarse:h-11">
            {onDelete ? "Save" : "Create"}
          </Button>
        </div>
      </form>
    </DialogContent>
  </Dialog>
);
