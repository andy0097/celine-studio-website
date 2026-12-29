"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { useGSAP } from "@gsap/react";
import { Link, usePathname } from "@/i18n/navigation";
import { NAV, NO_BOOK_BUTTON, ROUTES } from "@/i18n/links";
import { ButtonLink } from "@/components/elements/links";
import { prefersReducedMotion } from "@/components/motion/compact";

gsap.registerPlugin(ScrambleTextPlugin, useGSAP);

/** From this width the header shows the full nav instead (Tailwind's lg). */
const DESKTOP_NAV = "(min-width: 1024px)";

/** Everything on the page beside `menu`, at every level up to the body (Home's header sits inside its main). The cookie banner stays usable. */
function pageBehind(menu: HTMLElement) {
  const behind: HTMLElement[] = [];
  for (let el = menu; el !== document.body && el.parentElement; el = el.parentElement) {
    for (const other of el.parentElement.children) {
      if (other !== el && other instanceof HTMLElement && !other.inert && !other.matches("[role=dialog], script, style")) behind.push(other);
    }
  }
  return behind;
}

/** Each line rises a little after the one before it. */
const rise = (open: boolean) =>
  `transition-[translate,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${open ? "" : "translate-y-space-xl opacity-0"}`;
const after = (i: number, open: boolean) => ({ transitionDelay: open ? `${200 + i * 60}ms` : "0ms" });

/**
 * The nav below 1024px: the word MENU at the top right, which opens a
 * full-screen menu and turns into CLOSE. Inside: the wordmark, the pages in
 * large type with Residential and HORECA under Projects, and the booking
 * button. Escape, CLOSE or choosing a page closes it. While it is open the
 * page behind it neither scrolls nor takes focus.
 */
export default function MobileMenu({ buttonProps }: { /** data-* hooks the header's intro uses on the word MENU. */ buttonProps?: Record<`data-${string}`, string | boolean> }) {
  const t = useTranslations("Nav");
  const common = useTranslations("Common");
  const bookButton = !NO_BOOK_BUTTON.includes(usePathname());
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const shown = useRef(open);
  const id = useId();
  const close = () => setOpen(false);
  const label = open ? t("close") : t("menu");

  useEffect(() => {
    if (!open) return;
    const page = document.documentElement;
    const behind = pageBehind(root.current!);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const wide = window.matchMedia(DESKTOP_NAV);
    page.classList.add("is-menu-open");
    behind.forEach((el) => (el.inert = true));
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", close);
    return () => {
      page.classList.remove("is-menu-open");
      behind.forEach((el) => (el.inert = false));
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", close);
    };
  }, [open]);

  // MENU scrambles into CLOSE and back
  useGSAP(
    () => {
      if (shown.current === open) return;
      shown.current = open;
      gsap.to(button.current, {
        duration: prefersReducedMotion() ? 0 : 0.5,
        ease: "none",
        overwrite: true,
        scrambleText: { text: label, chars: "upperCase", speed: 0.6 },
      });
    },
    { dependencies: [open, label] },
  );

  let line = 0;
  return (
    <div ref={root} className="lg:hidden">
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        {...buttonProps}
        className={`type-label relative z-30 -m-space-md block min-h-[calc(1lh+2*var(--spacing-space-md))] cursor-pointer p-space-md whitespace-nowrap ${open ? "text-ink" : ""}`}
      >
        {label}
      </button>

      <div
        id={id}
        inert={!open}
        className={`fixed inset-x-0 top-0 z-20 flex h-dvh flex-col overflow-y-auto overscroll-contain bg-surface text-ink transition-[clip-path,visibility] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none ${
          open ? "visible [clip-path:inset(0)]" : "invisible [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <Link
          href={ROUTES.home}
          onClick={close}
          aria-label={t("home")}
          className="type-nav-logo absolute top-[calc(var(--section-border-offset)+var(--spacing-space-xs))] left-[calc(var(--page-guide)+var(--spacing-space-sm))] block"
        >
          <span aria-hidden className="block">Celine</span>
          <span aria-hidden className="block">Studio</span>
        </Link>

        <div className="container-page flex grow flex-col justify-between gap-space-2xl pt-[calc(var(--header-h)+var(--spacing-space-md))] pb-space-2xl">
          <ul className="flex flex-col gap-space-lg">
            {NAV.map((item) => (
              <li key={item.key} className={rise(open)} style={after(line++, open)}>
                {"children" in item ? (
                  <>
                    <span className="type-heading block">{t(item.key)}</span>
                    <ul className="flex flex-col pt-space-sm">
                      {item.children.map((child) => (
                        <li key={child.key}>
                          <Link href={child.href} onClick={close} className="type-lead block py-space-xs">
                            {t(child.key)}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <Link href={item.href} onClick={close} className="type-heading block">
                    {t(item.key)}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          {bookButton && (
            <div className={rise(open)} style={after(line, open)}>
              <ButtonLink href={ROUTES.book} onClick={close}>{common("bookConsultation")}</ButtonLink>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
