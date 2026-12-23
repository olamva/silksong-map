import { cn } from "cn";
import type { ReactNode } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: Record<T, ReactNode>;
  titles?: Record<T, string>;
  className?: string;
  onChange: (value: T) => void;
}

export const Segmented = <T extends string>({
  label,
  value,
  options,
  titles,
  className,
  onChange,
}: SegmentedProps<T>) => (
  <ToggleGroup
    spacing={0}
    aria-label={label}
    className={cn("h-8 bg-muted p-[3px] pointer-coarse:h-11", className)}
    value={[value]}
    onValueChange={([next]) => next && onChange(next as T)}
  >
    {(Object.keys(options) as T[]).map((id) => (
      <ToggleGroupItem
        key={id}
        value={id}
        aria-label={titles?.[id]}
        title={titles?.[id]}
        className="h-full flex-1 rounded-md! text-muted-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm"
      >
        {options[id]}
      </ToggleGroupItem>
    ))}
  </ToggleGroup>
);
