import { cn } from "cn";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BackButtonProps {
  className?: string;
  onClick: () => void;
}

export const BackButton = ({ className, onClick }: BackButtonProps) => (
  <Button
    variant="ghost"
    size="icon"
    className={cn(
      "-mr-3 -ml-2 pointer-coarse:-ml-3.5 pointer-coarse:size-11",
      className,
    )}
    aria-label="Back"
    title="Back"
    onClick={onClick}
  >
    <ChevronLeft />
  </Button>
);
