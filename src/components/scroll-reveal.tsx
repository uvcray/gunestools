"use client";

import { useEffect } from "react";

export function ScrollReveal() {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!elements.length) return;

    // Never hide content behind opacity: 0 on fast scrolls, anchors, or static snapshots.
    elements.forEach((element) => element.classList.add("is-visible"));
  }, []);

  return null;
}
