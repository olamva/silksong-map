import { ExternalLink, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { areas } from "../areas.ts";
import { categories, type Item } from "../items.ts";
import { GameIcon } from "./game-icon.tsx";

interface ItemCardProps {
  item: Item;
  found: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export const ItemCard = ({ item, found, onToggle, onClose }: ItemCardProps) => (
  <Card
    role="region"
    aria-label={item.name}
    className="absolute inset-x-3 bottom-3 max-h-[calc(100%-1.5rem)] gap-3 overflow-y-auto py-4 shadow-2xl shadow-black/60 sm:right-auto sm:w-96"
  >
    <CardHeader className="px-4">
      <div className="flex items-center gap-3">
        <GameIcon icon={item.icon} className="size-12" />
        <div className="min-w-0">
          <CardTitle className="font-display text-xl font-medium">
            {item.name}
          </CardTitle>
          <CardDescription>
            {areas[item.area].name}
            {item.place && `, ${item.place}`}
          </CardDescription>
        </div>
      </div>
      <CardAction>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Close"
          onClick={onClose}
        >
          <X />
        </Button>
      </CardAction>
    </CardHeader>
    <CardContent className="px-4">
      <p>{item.hint}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge variant="secondary">{categories[item.cat].name}</Badge>
        <Badge variant="secondary">Act {item.act}</Badge>
        {item.percent > 0 && <Badge variant="secondary">{item.percent}%</Badge>}
        {item.dlc && <Badge variant="secondary">Sea of Sorrow</Badge>}
      </div>
    </CardContent>
    <CardFooter className="gap-2 px-4">
      <Button
        className="flex-1 pointer-coarse:h-11"
        variant={found ? "secondary" : "default"}
        onClick={onToggle}
      >
        {found ? "Mark as missing" : "Mark as found"}
      </Button>
      <Button asChild variant="outline" className="pointer-coarse:h-11">
        <a href={item.link} target="_blank" rel="noreferrer">
          Guide <ExternalLink aria-hidden />
        </a>
      </Button>
    </CardFooter>
  </Card>
);
