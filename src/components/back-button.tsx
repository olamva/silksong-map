import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BackButtonProps {
  onClick: () => void;
}

export const BackButton = ({ onClick }: BackButtonProps) => (
  <Button
    variant="ghost"
    size="icon"
    className="-mr-3 -ml-2 pointer-coarse:-ml-3.5 pointer-coarse:size-11"
    aria-label="Back"
    title="Back"
    onClick={onClick}
  >
    <ChevronLeft />
  </Button>
);
