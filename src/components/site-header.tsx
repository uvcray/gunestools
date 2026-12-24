"use client";

import { useEffect, useRef, type KeyboardEvent, type MouseEvent } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ChevronDown, Menu, X } from "lucide-react";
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
  const tr = locale === "tr";
  const onTools = pathname === "/tools";
  const onAnalysis = pathname.startsWith("/analysis");
  const navigationLabel = tr ? "Ana navigasyon" : "Main navigation";
  const mobileMenuLabel = tr ? "Menüyü aç veya kapat" : "Open or close menu";
  const mobileToolsLabel = tr ? "Araçlar" : "Tools";

  const headerRef = useRef<HTMLElement>(null);
  const mobileMenuRef = useRef<HTMLDetailsElement>(null);
  const desktopMenuRef = useRef<HTMLDetailsElement>(null);
  const languageMenuRef = useRef<HTMLDetailsElement>(null);

  const closeAllMenus = () => {
    if (mobileMenuRef.current) mobileMenuRef.current.open = false;
    if (desktopMenuRef.current) desktopMenuRef.current.open = false;
    if (languageMenuRef.current) languageMenuRef.current.open = false;
  };

  useEffect(() => {
    closeAllMenus();
  }, [pathname]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      if (!headerRef.current?.contains(event.target)) {
        closeAllMenus();
        return;
      }
      for (const ref of [mobileMenuRef, desktopMenuRef, languageMenuRef]) {
        if (ref.current?.open && !ref.current.contains(event.target)) {
          ref.current.open = false;
        }
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  const handleMenuEscape = (event: KeyboardEvent<HTMLDetailsElement>) => {
    if (event.key !== "Escape") return;
    if (!event.currentTarget.open) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.open = false;
    event.currentTarget.querySelector<HTMLElement>(":scope > summary")?.focus();
  };

  const handleMenuLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const rootMenu = event.currentTarget.closest("details");
    if (rootMenu) rootMenu.open = false;
    closeAllMenus();
  };

  return (
    <header ref={headerRef} className={`${styles.header} site-header`}>
      <div className={styles.headerInner}>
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
          ref={mobileMenuRef}
          data-testid="mobile-navigation"
          className={styles.mobileMenu}
          onKeyDown={handleMenuEscape}
        >
          <summary className={styles.mobileMenuTrigger} aria-label={mobileMenuLabel}>
            <Menu size={20} className={styles.iconOpen} aria-hidden="true" />
            <X size={20} className={styles.iconClose} aria-hidden="true" />
          </summary>
          <nav className={styles.mobileMenuPanel} aria-label={navigationLabel}>
            <details className={styles.mobileToolsGroup} open>
              <summary
                className={`${styles.mobileNavigationLink}${onTools || onAnalysis ? ` ${styles.mobileNavigationLinkActive}` : ""}`}
              >
                {mobileToolsLabel}
              </summary>
              <div className={styles.mobileSubmenu}>
                <Link
                  href="/tools"
                  className={styles.mobileSubmenuLink}
                  aria-current={onTools ? "page" : undefined}
                  onClick={handleMenuLinkClick}
                >
                  {t("allTools")}
                </Link>
                <Link
                  href="/analysis"
                  className={styles.mobileSubmenuLink}
                  aria-current={onAnalysis ? "page" : undefined}
                  onClick={handleMenuLinkClick}
                >
                  {t("analysis")}
                </Link>
              </div>
            </details>
          </nav>
        </details>

        <div className={styles.actions}>
          <nav
            data-testid="desktop-navigation"
            className={styles.navigation}
            aria-label={navigationLabel}
          >
            <details
              ref={desktopMenuRef}
              className={styles.toolsDropdown}
              onKeyDown={handleMenuEscape}
            >
              <summary
                className={`${styles.navigationLink} nav-link-discover${onTools || onAnalysis ? ` ${styles.navigationLinkActive}` : ""}`}
              >
                {t("allTools")}
                <ChevronDown size={14} className={styles.chevron} aria-hidden="true" />
              </summary>
              <div className={styles.toolsDropdownPanel}>
                <Link
                  href="/tools"
                  className={styles.toolsDropdownLink}
                  aria-current={onTools ? "page" : undefined}
                  onClick={handleMenuLinkClick}
                >
                  {t("allTools")}
                </Link>
                <Link
                  href="/analysis"
                  className={styles.toolsDropdownLink}
                  aria-current={onAnalysis ? "page" : undefined}
                  onClick={handleMenuLinkClick}
                >
                  {t("analysis")}
                </Link>
              </div>
            </details>
          </nav>

          <details
            ref={languageMenuRef}
            className={`${styles.languageMenu} language-menu`}
            onKeyDown={handleMenuEscape}
          >
            <summary
              className={`${styles.actionControl} language-switch language-switch-button`}
              aria-label={tr ? "Dil seç" : "Choose language"}
            >
              <span className={styles.languageFlag}>
                <LanguageFlag code={locale} />
              </span>
            </summary>
            <nav
              className="language-menu-popover"
              aria-label={tr ? "Dil seçimi" : "Language selection"}
            >
              {languages.map((lang) => (
                <Link
                  key={lang.code}
                  href={pathname}
                  locale={lang.code}
                  hrefLang={lang.code}
                  className={lang.code === locale ? "active" : ""}
                  onClick={handleMenuLinkClick}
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
