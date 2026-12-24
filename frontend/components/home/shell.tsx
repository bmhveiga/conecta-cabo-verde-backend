"use client";

import { useEffect, useRef, type FocusEvent, type ReactNode } from "react";
import { LateContent } from "./late-content";

/**
 * Homepage frame. The banner stays still while the content slides over it, and that content then uncovers the last block:
 * islands, vision and the site footer. CSS does the movement (position: sticky in home.css); this only measures the
 * heights and brings links and keyboard focus out from behind the sliding content.
 */
export function HomeShell({ children, end }: { children: ReactNode; end: ReactNode }) {
  const slide = useRef<HTMLDivElement>(null), last = useRef<HTMLDivElement>(null);

  /** Scrolls until the sliding content has uncovered this part of the last block. */
  function reveal(element: Element) {
    if (!slide.current || !last.current) return;
    const start = slide.current.getBoundingClientRect().bottom + scrollY;
    const inside = element.getBoundingClientRect().top - last.current.getBoundingClientRect().top;
    scrollTo({ top: start + Math.max(0, inside - innerHeight / 3) });
  }

  useEffect(() => {
    const root = document.documentElement, footer = document.querySelector<HTMLElement>(".site-footer"), banner = slide.current?.querySelector<HTMLElement>(".inicio-banner");
    function measure() {
      root.style.setProperty("--home-end", (last.current?.offsetHeight ?? 0) + "px");
      root.style.setProperty("--home-footer", (footer?.offsetHeight ?? 0) + "px");
      banner?.toggleAttribute("data-tall", banner.offsetHeight > innerHeight);
    }
    const sizes = new ResizeObserver(measure);
    for (const element of [last.current, footer, banner]) if (element) sizes.observe(element);
    addEventListener("resize", measure);

    const target = (hash: string) => { const element = hash.length > 1 ? document.getElementById(hash.slice(1)) : null; return element && last.current?.contains(element) ? element : null; };
    function follow(event: MouseEvent) {
      const link = (event.target as Element).closest?.<HTMLAnchorElement>("a[href*='#']");
      if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || link.pathname !== location.pathname) return;
      const element = target(link.hash);
      if (!element) return;
      event.preventDefault();
      history.pushState(null, "", link.hash);
      reveal(element);
    }
    const arrive = () => { const element = target(location.hash); if (element) requestAnimationFrame(() => reveal(element)); };
    // The footer belongs to the site layout, but on this page the content slides over it too.
    const focusFooter = (event: globalThis.FocusEvent) => {
      if (slide.current && (event.target as Element).matches(":focus-visible") && slide.current.getBoundingClientRect().bottom > (event.target as Element).getBoundingClientRect().top) scrollTo({ top: root.scrollHeight });
    };
    footer?.addEventListener("focusin", focusFooter);
    document.addEventListener("click", follow);
    addEventListener("hashchange", arrive);
    measure();
    arrive();
    return () => {
      sizes.disconnect(); footer?.removeEventListener("focusin", focusFooter); removeEventListener("resize", measure); document.removeEventListener("click", follow); removeEventListener("hashchange", arrive);
      root.style.removeProperty("--home-end"); root.style.removeProperty("--home-footer");
    };
  }, []);

  // Only for the keyboard: moving the page during a mouse click would lose the click.
  function focusSlide({ target }: FocusEvent) {
    if (!slide.current || !target.matches(":focus-visible")) return;
    const content = slide.current.querySelector(".inicio-content");
    if (target.closest(".inicio-banner")) {
      if (content && target.getBoundingClientRect().bottom > content.getBoundingClientRect().top) scrollTo({ top: slide.current.getBoundingClientRect().top + scrollY });
    } else if (target.closest(".inicio-panel,.inicio-chips,.inicio-cards")) target.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  function focusEnd({ target }: FocusEvent) {
    if (!slide.current || !target.matches(":focus-visible")) return;
    const box = target.getBoundingClientRect();
    if (slide.current.getBoundingClientRect().bottom > box.top || box.bottom > innerHeight) reveal(target);
  }

  return <div className="inicio">
    <div className="inicio-slide" ref={slide} onFocus={focusSlide}><LateContent>{children}</LateContent></div>
    <div className="inicio-end" ref={last} onFocus={focusEnd}><LateContent>{end}</LateContent></div>
  </div>;
}
