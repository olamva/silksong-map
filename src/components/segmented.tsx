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
}: SegmentedProps<T>) => {
  const ids = Object.keys(options) as T[];

  return (
    <ToggleGroup
      spacing={0}
      aria-label={label}
      className={cn(
        "relative h-8 border border-input bg-input/30 p-0.5 pointer-coarse:h-11",
        className,
      )}
      value={[value]}
      onValueChange={([next]) => next && onChange(next as T)}
    >
      <span
        aria-hidden
        className="absolute inset-y-0.5 left-0.5 rounded-md bg-background shadow-sm transition-transform duration-200 ease-out motion-reduce:transition-none"
        style={{
          width: `calc((100% - 4px) /${ids.length})`,
          transform: `translateX(${ids.indexOf(value) * 100}%)`,
        }}
      />
      {ids.map((id) => (
        <ToggleGroupItem
          key={id}
          value={id}
          aria-label={titles?.[id]}
          title={titles?.[id]}
          className="relative h-full flex-1 rounded-md! bg-transparent! text-muted-foreground aria-pressed:text-foreground"
        >
          {options[id]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
};
