import type { ReactNode } from "react";
import { Drawer, DrawerContent } from "@/components/ui/drawer";

export type Level = "peek" | "half" | "full";

interface BrowseSheetProps {
  open: boolean;
  level: Level;
  peek: number;
  onLevel: (level: Level) => void;
  onPeek: (peek: number) => void;
  header: ReactNode;
  children: ReactNode;
}

export const BrowseSheet = ({
  open,
  level,
  peek,
  onLevel,
  onPeek,
  header,
  children,
}: BrowseSheetProps) => {
  const points = { peek: `${peek}px`, half: 0.55, full: 0.92 };
  const measure = (node: HTMLDivElement | null) => {
    if (!node) return;
    const safe = getComputedStyle(node).getPropertyValue("--safe-bottom");
    onPeek(node.offsetTop + node.offsetHeight + Number.parseFloat(safe));
  };

  return (
    <Drawer
      modal={false}
      disablePointerDismissal
      open={open}
      snapToSequentialPoints
      snapPoints={Object.values(points)}
      snapPoint={points[level]}
      onSnapPointChange={(point, event) => {
        const next = (Object.keys(points) as Level[]).find(
          (id) => points[id] === point,
        );
        if (!next) event.cancel();
        onLevel(next ?? "peek");
      }}
    >
      <DrawerContent
        aria-label="Items"
        initialFocus={false}
        className="[--offscreen:var(--drawer-snap-point-offset)] [--panel:var(--popover)]"
      >
        <div ref={measure} className="shrink-0">
          <button
            className="group flex h-6 w-full items-center justify-center outline-none"
            aria-label="List"
            aria-expanded={level !== "peek"}
            onClick={() => onLevel(level === "peek" ? "half" : "peek")}
          >
            <span className="h-1 w-10 rounded-full bg-muted-foreground/50 group-focus-visible:ring-3 group-focus-visible:ring-ring" />
          </button>
          {header}
        </div>
        <div inert={level === "peek"} className="flex min-h-0 flex-1 flex-col">
          {children}
        </div>
      </DrawerContent>
    </Drawer>
  );
};
