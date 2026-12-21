import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
export function SiteFooter() {
  const t = useTranslations("Home");
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="brand footer-brand gunestools-brand">
          <Image
            src="/gunestools-logo.svg"
            alt="gunestools"
            width={56}
            height={35}
            className="brand-logo-image"
          />
        </div>
        <p>{t("footer")}</p>
        <nav className="footer-legal">
          <Link href="/about">{t("footerAbout")}</Link>
          <Link href="/privacy">{t("footerPrivacy")}</Link>
          <Link href="/terms">{t("footerTerms")}</Link>
        </nav>
        <span className="footer-copyright">© {new Date().getFullYear()} gunestools</span>
      </div>
    </footer>
  );
}
