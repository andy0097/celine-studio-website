import { useTranslations } from "next-intl";
import { NAV } from "@/i18n/links";
import MobileMenu from "./MobileMenu";
import NavItem from "./NavItem";

/** Data attributes that let the header around it animate the nav. */
type Hooks = Record<`data-${string}`, string | boolean>;

/**
 * The main nav, top right on every page: Home's header (Hero) and the inner
 * pages' (SiteHeader). A vertical list from 1024px, below that the word MENU
 * and its full-screen menu.
 */
export default function MainNav({ itemProps, ...hooks }: { itemProps?: Hooks } & Hooks) {
  const t = useTranslations("Nav");
  return (
    <nav
      aria-label={t("main")}
      {...hooks}
      className="pointer-events-auto absolute top-[calc(var(--section-border-offset)+var(--spacing-space-xs))] right-[calc(var(--page-guide)+var(--spacing-space-sm))]"
    >
      <MobileMenu buttonProps={itemProps} />
      <ul className="hidden flex-col items-end gap-space-md lg:flex">
        {NAV.map((item) => (
          <NavItem key={item.key} item={item} linkProps={itemProps} />
        ))}
      </ul>
    </nav>
  );
}
