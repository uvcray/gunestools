import {
  FileText,
  Image as ImageIcon,
  Calculator,
  Code2,
  BarChart3,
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
  pdf: FileText,
  image: ImageIcon,
  text: FileText,
  calculators: Calculator,
  developer: Code2,
  analysis: BarChart3,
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
