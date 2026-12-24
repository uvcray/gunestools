import {
  FileStack,
  Image as ImageIcon,
  Type,
  Calculator,
  Braces,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { getToolsByCategory, toolCategories, type ToolCategoryId } from "@/tools/registry";

export type Category = {
  id: ToolCategoryId;
  count: number;
  icon: LucideIcon;
  accent: string;
};

const icons: Record<ToolCategoryId, LucideIcon> = {
  pdf: FileStack,
  image: ImageIcon,
  text: Type,
  calculators: Calculator,
  developer: Braces,
  analysis: TrendingUp,
};

const accents: Record<ToolCategoryId, string> = {
  pdf: "red",
  image: "violet",
  text: "cyan",
  calculators: "amber",
  developer: "green",
  analysis: "blue",
};

export const categories: Category[] = toolCategories.map((category) => ({
  id: category.id,
  count: getToolsByCategory(category.id).length,
  icon: icons[category.id],
  accent: accents[category.id],
}));

export const totalToolCount = categories.reduce((sum, category) => sum + category.count, 0);
