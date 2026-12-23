"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Menu, X } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { ThemeToggle } from "./theme-toggle";
import styles from "./site-header.module.css";

const languages = [
  { code: "en", name: "English" },
  { code: "tr", name: "Türkçe" },
] as const;

function LanguageFlag({ code }: { code: string }) {
  if (code === "tr")
    return (
      <svg viewBox="0 0 24 16" aria-hidden="true" focusable="false">
        <rect width="24" height="16" rx="2" fill="#E30A17" />
        <circle cx="9" cy="8" r="4.2" fill="#fff" />
        <circle cx="10.2" cy="8" r="3.35" fill="#E30A17" />
        <path
          d="m15.2 4.9 1 2.1 2.3.2-1.7 1.5.5 2.2-2.1-1.1-2 1.1.4-2.2-1.7-1.5 2.3-.2z"
          fill="#fff"
        />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 16" aria-hidden="true" focusable="false">
      <rect width="24" height="16" rx="2" fill="#012169" />
      <path d="m0 0 24 16M24 0 0 16" stroke="#fff" strokeWidth="4" />
      <path d="m0 0 24 16M24 0 0 16" stroke="#C8102E" strokeWidth="1.5" />
      <path d="M12 0v16M0 8h24" stroke="#fff" strokeWidth="6" />
      <path d="M12 0v16M0 8h24" stroke="#C8102E" strokeWidth="3" />
    </svg>
  );
}

export function SiteHeader() {
  const t = useTranslations("Navigation");
  const locale = useLocale();
  const pathname = usePathname();
  const onTools = pathname === "/tools";
  const onAnalysis = pathname.startsWith("/analysis");
  const navigationLabel = locale === "tr" ? "Ana navigasyon" : "Main navigation";
  const mobileMenuLabel = locale === "tr" ? "Menüyü aç veya kapat" : "Open or close menu";

  const closeMobileMenu = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const menu = event.currentTarget.closest("details");
    if (menu) menu.open = false;
  };

  return (
    <header className={`${styles.header} site-header`}>
      <div className={`${styles.headerInner} header-inner`}>
        <Link href="/" className={`${styles.brand} brand gunestools-brand`} aria-label={t("home")}>
          <Image
            src="/gunestools-logo.svg"
            alt=""
            aria-hidden="true"
            width={64}
            height={40}
            priority
            className={`${styles.brandLogo} brand-logo-image`}
          />
        </Link>

        <details
          data-testid="mobile-navigation"
          className={styles.mobileMenu}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.currentTarget.open = false;
              event.currentTarget.querySelector("summary")?.focus();
            }
          }}
        >
          <summary className={styles.mobileMenuTrigger} aria-label={mobileMenuLabel}>
            <Menu size={20} aria-hidden="true" />
            <X size={20} aria-hidden="true" />
          </summary>
          <nav className={styles.mobileMenuPanel} aria-label={navigationLabel}>
            <details className={styles.mobileToolsGroup} open={onTools || onAnalysis}>
              <summary className={`${styles.mobileNavigationLink}${onTools || onAnalysis ? ` ${styles.mobileNavigationLinkActive}` : ""}`}>
                {t("allTools")}
              </summary>
              <div className={styles.mobileSubmenu}>
                <Link href="/tools" className={styles.mobileSubmenuLink} aria-current={onTools ? "page" : undefined} onClick={closeMobileMenu}>
                  {locale === "tr" ? "Araç Dizini" : "Tool directory"}
                </Link>
                <Link href="/analysis" className={styles.mobileSubmenuLink} aria-current={onAnalysis ? "page" : undefined} onClick={closeMobileMenu}>
                  {t("analysis")}
                </Link>
              </div>
            </details>
          </nav>
        </details>



        <div className={`${styles.actions} header-actions`}>
        <nav
          data-testid="desktop-navigation"
          className={`${styles.navigation} desktop-nav`}
          aria-label={navigationLabel}
        >
          <details className={styles.toolsDropdown}>
            <summary className={`${styles.navigationLink} nav-link-discover${onTools || onAnalysis ? ` ${styles.navigationLinkActive} active` : ""}`}>
              {t("allTools")}
            </summary>
            <div className={styles.toolsDropdownPanel}>
              <Link href="/tools" className={styles.toolsDropdownLink} aria-current={onTools ? "page" : undefined}>
                {locale === "tr" ? "Tüm Araçlar" : "All tools"}
              </Link>
              <Link href="/analysis" className={styles.toolsDropdownLink} aria-current={onAnalysis ? "page" : undefined}>
                {t("analysis")}
              </Link>
            </div>
          </details>
        </nav>
          <details
            className="language-menu"
            onKeyDown={(event) => {
              if (event.key === "Escape") event.currentTarget.open = false;
            }}
          >
            <summary
              className={`${styles.actionControl} language-switch language-switch-button`}
              aria-label={locale === "tr" ? "Dil seç" : "Choose language"}
            >
              <span className="language-switch-flag">
                <LanguageFlag code={locale} />
              </span>
            </summary>
            <nav
              className="language-menu-popover"
              aria-label={locale === "tr" ? "Dil seçimi" : "Language selection"}
            >
              {languages.map((lang) => (
                <Link
                  key={lang.code}
                  href={pathname}
                  locale={lang.code}
                  hrefLang={lang.code}
                  className={lang.code === locale ? "active" : ""}
                >
                  <span className="language-option-flag">
                    <LanguageFlag code={lang.code} />
                  </span>
                  <span>{lang.name}</span>
                  {lang.code === locale ? <span className="language-current-mark">✓</span> : null}
                </Link>
              ))}
            </nav>
          </details>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
