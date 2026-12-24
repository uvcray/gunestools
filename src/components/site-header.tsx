"use client";

import { useEffect, useRef, type KeyboardEvent, type MouseEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowUpRight, Menu, X } from "lucide-react";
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

export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={styles.brandSvg}
    >
      <rect
        x="0.5"
        y="0.5"
        width="31"
        height="31"
        rx="7.5"
        fill="#16233B"
        stroke="rgba(217, 185, 126, 0.35)"
      />
      <path d="M8 20.5h16" stroke="#D9B97E" strokeWidth="2" strokeLinecap="round" />
      <path d="M11 20.5a5 5 0 0 1 10 0" fill="#D9B97E" />
      <path
        d="M16 9.5v2.2M10.4 11.9l1.55 1.55M21.6 11.9l-1.55 1.55M7.8 16.5h2M22.2 16.5h2"
        stroke="#D9B97E"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SiteHeader() {
  const t = useTranslations("Navigation");
  const th = useTranslations("Home");
  const locale = useLocale();
  const pathname = usePathname();
  const onTools =
    pathname === "/tools" ||
    pathname.startsWith("/tools/") ||
    pathname.startsWith("/analysis") ||
    pathname.startsWith("/pdf") ||
    pathname.startsWith("/images") ||
    pathname.startsWith("/developer") ||
    pathname.startsWith("/calculators");

  const headerRef = useRef<HTMLElement>(null);
  const mobileMenuRef = useRef<HTMLDetailsElement>(null);
  const languageMenuRef = useRef<HTMLDetailsElement>(null);

  const closeAllMenus = () => {
    if (mobileMenuRef.current) mobileMenuRef.current.open = false;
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
      for (const ref of [mobileMenuRef, languageMenuRef]) {
        if (ref.current?.open && !ref.current.contains(event.target)) {
          ref.current.open = false;
        }
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDetailsElement>) => {
    const menu = event.currentTarget;
    if (event.key === "Escape") {
      if (!menu.open) return;
      event.preventDefault();
      event.stopPropagation();
      menu.open = false;
      menu.querySelector<HTMLElement>(":scope > summary")?.focus();
      return;
    }

    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    if (!menu.open) {
      if (event.key === "ArrowDown" && document.activeElement === menu.querySelector("summary")) {
        event.preventDefault();
        menu.open = true;
        menu.querySelector<HTMLElement>("a[href]")?.focus();
      }
      return;
    }

    const items = Array.from(menu.querySelectorAll<HTMLElement>("a[href]"));
    if (!items.length) return;
    const currentIndex = items.findIndex((item) => item === document.activeElement);
    event.preventDefault();
    if (event.key === "Home") {
      items[0].focus();
    } else if (event.key === "End") {
      items[items.length - 1].focus();
    } else if (event.key === "ArrowDown") {
      items[(currentIndex + 1) % items.length].focus();
    } else if (event.key === "ArrowUp") {
      items[(currentIndex - 1 + items.length) % items.length].focus();
    }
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
          <BrandMark size={28} />
          <span className={styles.wordmark}>
            g<span className={styles.wordmarkAccent}>tools</span>
          </span>
        </Link>

        <div className={styles.actions}>
          <nav
            data-testid="desktop-navigation"
            className={styles.navigation}
            aria-label={t("mainNav")}
          >
            <Link
              href="/tools"
              aria-current={pathname === "/tools" ? "page" : undefined}
              className={`${styles.navigationLink} nav-link-discover${onTools ? ` ${styles.navigationLinkActive}` : ""}`}
            >
              {t("allTools")}
            </Link>
          </nav>

          <details
            ref={languageMenuRef}
            className={`${styles.languageMenu} language-menu`}
            onKeyDown={handleMenuKeyDown}
          >
            <summary
              className={`${styles.actionControl} language-switch language-switch-button`}
              aria-label={t("chooseLanguage")}
            >
              <span className={styles.languageFlag}>
                <LanguageFlag code={locale} />
              </span>
            </summary>
            <nav className="language-menu-popover" aria-label={t("languageSelection")}>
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

          <details
            ref={mobileMenuRef}
            data-testid="mobile-navigation"
            className={styles.mobileMenu}
            onKeyDown={handleMenuKeyDown}
          >
            <summary className={styles.mobileMenuTrigger} aria-label={t("mobileMenu")}>
              <Menu size={19} className={styles.iconOpen} aria-hidden="true" />
              <X size={19} className={styles.iconClose} aria-hidden="true" />
            </summary>
            <nav className={styles.mobileMenuPanel} aria-label={t("mainNav")}>
              <Link
                href="/tools"
                className={`${styles.mobileNavigationLink}${onTools ? ` ${styles.mobileNavigationLinkActive}` : ""}`}
                aria-current={pathname === "/tools" ? "page" : undefined}
                onClick={handleMenuLinkClick}
              >
                <span>{t("allTools")}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
              <div className={styles.mobileDivider} aria-hidden="true" />
              <Link
                href="/about"
                className={styles.mobileSecondaryLink}
                onClick={handleMenuLinkClick}
              >
                {th("footerAbout")}
              </Link>
              <Link
                href="/privacy"
                className={styles.mobileSecondaryLink}
                onClick={handleMenuLinkClick}
              >
                {th("footerPrivacy")}
              </Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
