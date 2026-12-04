import {
  Archive,
  Armchair,
  Baby,
  BedDouble,
  LampDesk,
  LampFloor,
  Sofa,
  Tv,
  UtensilsCrossed,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";

// Icons an admin can pick for a category. Labels live in messages/*.json under admin.icons.
export const CATEGORY_ICONS = {
  sofa: Sofa,
  armchair: Armchair,
  bed: BedDouble,
  dining: UtensilsCrossed,
  wardrobe: Archive,
  tv: Tv,
  office: LampDesk,
  kids: Baby,
  lamp: LampFloor,
} satisfies Record<string, LucideIcon>;

export type CategoryIconKey = keyof typeof CATEGORY_ICONS;
export const CATEGORY_ICON_KEYS = Object.keys(CATEGORY_ICONS) as CategoryIconKey[];

export function CategoryIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = CATEGORY_ICONS[name as CategoryIconKey] ?? Sofa;
  return <Icon aria-hidden="true" {...props} />;
}
