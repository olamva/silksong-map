import {
  Anvil,
  Backpack,
  Feather,
  Flower2,
  Gem,
  Heart,
  type LucideProps,
  Shield,
  Skull,
  Sparkles,
  Spool,
  VenetianMask,
  Wrench,
} from "lucide-react";
import type { Category } from "../items.ts";

const icons = {
  tool: Wrench,
  skill: Sparkles,
  ability: Feather,
  crest: Shield,
  mask: VenetianMask,
  spool: Spool,
  upgrade: Backpack,
  heart: Heart,
  misc: Flower2,
  boss: Skull,
  locket: Gem,
  metal: Anvil,
};

interface CategoryIconProps extends LucideProps {
  category: Category;
}

export const CategoryIcon = ({ category, ...props }: CategoryIconProps) => {
  const Icon = icons[category];
  return <Icon aria-hidden {...props} />;
};
