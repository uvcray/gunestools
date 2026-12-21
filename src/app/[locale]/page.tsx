import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { SITE_NAME, absoluteSiteUrl } from "@/config/site";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Braces,
  Check,
  FileText,
  Image as ImageIcon,
  LockKeyhole,
  ScanLine,
  ShieldCheck,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ToolSearch } from "@/components/tool-search";
import { pdfTools } from "@/config/pdf-tools";
import { imageTools } from "@/config/image-tools";
import { developerTools } from "@/config/developer-tools";
import { calculatorTools } from "@/config/calculator-tools";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("Home");
  return pageMetadata(locale, "/", t("titleStart") + " " + t("titleAccent"), t("description"), [
    "en",
    "tr",
  ]);
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Home");
  const lang = locale === "tr" ? "tr" : "en";
  const tr = locale === "tr";
  const featured = [
    {
      tool: pdfTools.find((x) => x.slug === "pdf-editor")!,
      href: "/pdf/pdf-editor",
      category: "pdf",
      number: "01",
    },
    {
      tool: imageTools.find((x) => x.slug === "image-compressor")!,
      href: "/images/image-compressor",
      category: "image",
      number: "02",
    },
    {
      tool: developerTools.find((x) => x.slug === "csv-json-converter")!,
      href: "/developer/csv-json-converter",
      category: "developer",
      number: "03",
    },
    {
      tool: calculatorTools.find((x) => x.slug === "financial-calculators")!,
      href: "/calculators/financial-calculators",
      category: "calcul...[truncated]