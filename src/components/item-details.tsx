import { BookOpen, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { areas } from "../areas.ts";
import type { Item } from "../items.ts";
import { GameIcon } from "./game-icon.tsx";

const colors = {
  red: "bg-red-500/20 text-red-300",
  blue: "bg-blue-500/20 text-blue-300",
  yellow: "bg-yellow-500/20 text-yellow-300",
};

interface ItemDetailsProps {
  item: Item;
  found: boolean;
  onToggle: () => void;
}

export const ItemDetails = ({ item, found, onToggle }: ItemDetailsProps) => (
  <div className="flex flex-col gap-4 p-4">
    <div className="flex items-center gap-3">
      <GameIcon icon={item.icon} className="size-12" />
      <div className="min-w-0">
        <h2 className="text-base font-medium">{item.name}</h2>
        <p className="text-sm text-muted-foreground">
          {areas[item.area].name}
          {item.place && `, ${item.place}`}
        </p>
      </div>
    </div>
    <p className="text-sm">{item.hint}</p>
    <div className="flex items-center gap-1.5">
      {item.color && (
        <Badge className={`capitalize ${colors[item.color]}`}>
          {item.color}
        </Badge>
      )}
      <Badge variant="secondary">Act {item.act}</Badge>
      {item.steel && <Badge variant="secondary">Steel Soul</Badge>}
      <Button
        variant="outline"
        className="mr-0.5 ml-auto h-12 px-4"
        nativeButton={false}
        render={<a href={item.link} target="_blank" rel="noreferrer" />}
      >
        <BookOpen aria-hidden />
        Guide
      </Button>
      <Button
        className="size-12"
        variant={found ? "secondary" : "default"}
        aria-label="Found"
        aria-pressed={found}
        title={found ? "Mark as missing" : "Mark as found"}
        onClick={onToggle}
      >
        <Check className={found ? "size-6 text-good" : "size-6"} />
      </Button>
    </div>
  </div>
);
