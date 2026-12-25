"use client";

import { useEffect } from "react";
import { usePathname } from "@/i18n/navigation";

const SPOTLIGHT_SELECTOR = ".el-tool-card, .el-cat-card, .gt4-chip, .el-privacy-bar";

export function PolarMotion() {
  const pathname = usePathname();

  // Cursor-tracking radial edge glow inspired by polar.sh cards (no React re-renders).
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let raf = 0;
    let activeCard: HTMLElement | null = null;

    const handleMove = (event: PointerEvent) => {
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>(SPOTLIGHT_SELECTOR)
          : null;
      if (!target) {
        if (activeCard) {
          activeCard.style.removeProperty("--mx");
          activeCard.style.removeProperty("--my");
          activeCard = null;
        }
        return;
      }
      if (activeCard && activeCard !== target) {
        activeCard.style.removeProperty("--mx");
        activeCard.style.removeProperty("--my");
      }
      activeCard = target;
      const clientX = event.clientX;
      const clientY = event.clientY;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = target.getBoundingClientRect();
        target.style.setProperty("--mx", `${clientX - rect.left}px`);
        target.style.setProperty("--my", `${clientY - rect.top}px`);
      });
    };

    const handleLeave = () => {
      if (activeCard) {
        activeCard.style.removeProperty("--mx");
        activeCard.style.removeProperty("--my");
        activeCard = null;
      }
    };

    document.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("pointerleave", handleLeave);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      document.removeEventListener("pointermove", handleMove);
      document.removeEventListener("pointerleave", handleLeave);
    };
  }, []);

  // Re-trigger subtle enter class on <main> smoothly without ever hiding content at opacity 0.
  useEffect(() => {
    const main = document.querySelector("main");
    if (!main) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    main.classList.remove("pl-page-enter");
    void main.offsetWidth;
    main.classList.add("pl-page-enter");
  }, [pathname]);

  return <div key={pathname} className="pl-route-bar" aria-hidden="true" />;
}
