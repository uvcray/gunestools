import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { BrandMark } from "./site-header";

export function SiteFooter() {
  const t = useTranslations("Home");
  return (
    <footer className="site-footer el-footer">
      <div className="footer-inner">
        <div className="el-footer-brand">
          <Link href="/" className="el-footer-logo">
            <BrandMark size={24} />
            <span className="el-footer-wordmark">
              gunes<span>tools</span>
            </span>
          </Link>
          <p>{t("footer")}</p>
        </div>
        <nav className="footer-legal" aria-label="Footer">
          <Link href="/about">{t("footerAbout")}</Link>
          <Link href="/privacy">{t("footerPrivacy")}</Link>
          <Link href="/terms">{t("footerTerms")}</Link>
        </nav>
        <span className="footer-copyright">© {new Date().getFullYear()} gunestools</span>
      </div>
    </footer>
  );
}
