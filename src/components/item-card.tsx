import { ExternalLink, X } from "lucide-react";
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
  <section
    aria-label={item.name}
    className="absolute inset-x-3 bottom-3 max-h-[calc(100%-1.5rem)] overflow-y-auto rounded-lg bg-panel p-4 shadow-2xl shadow-black/50 sm:right-auto sm:w-96"
  >
    <div className="flex items-start gap-3">
      <GameIcon icon={item.icon} className="size-12" />
      <div className="min-w-0 flex-1">
        <h2 className="font-display text-xl leading-tight">{item.name}</h2>
        <p className="text-sm text-muted">
          {areas[item.area].name}
          {item.place && `, ${item.place}`}
        </p>
      </div>
      <button
        className="button -mt-1 -mr-1 size-10 justify-center"
        aria-label="Close"
        onClick={onClose}
      >
        <X size={16} />
      </button>
    </div>
    <p className="mt-3">{item.hint}</p>
    <p className="mt-2 text-sm text-muted">
      {categories[item.cat].name}. Available from Act {item.act}.{" "}
      {item.percent ? `Adds ${item.percent}%.` : "Adds no percent."}
      {item.dlc && " Part of Sea of Sorrow."}
    </p>
    <div className="mt-4 flex gap-2">
      <button
        className="button flex-1 justify-center"
        data-primary={!found}
        onClick={onToggle}
      >
        {found ? "Mark as missing" : "Mark as found"}
      </button>
      <a className="button" href={item.link} target="_blank" rel="noreferrer">
        Guide <ExternalLink size={14} aria-hidden />
      </a>
    </div>
  </section>
);
