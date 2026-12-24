import { X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent } from "@/components/ui/drawer";

interface DetailsPanelProps {
  wide: boolean;
  open: boolean;
  name: string;
  onClose: () => void;
  children: ReactNode;
}

export const DetailsPanel = ({
  wide,
  open,
  name,
  onClose,
  children,
}: DetailsPanelProps) => {
  if (!wide)
    return (
      <Drawer
        showSwipeHandle
        modal={false}
        disablePointerDismissal
        open={open && !!children}
        onOpenChange={(next) => !next && onClose()}
      >
        <DrawerContent
          aria-label={name}
          className="mx-auto max-w-md pb-[env(safe-area-inset-bottom)] sm:data-[swipe-direction=down]:border-x"
        >
          {children}
        </DrawerContent>
      </Drawer>
    );
  if (!open || !children) return null;
  return (
    <section
      aria-label={name}
      className="absolute bottom-4 left-4 max-h-[calc(100%-2rem)] w-96 overflow-y-auto rounded-xl border bg-card shadow-lg"
    >
      {children}
      <Button
        variant="ghost"
        size="icon-sm"
        className="absolute top-2 right-2"
        aria-label="Close"
        onClick={onClose}
      >
        <X />
      </Button>
    </section>
  );
};
