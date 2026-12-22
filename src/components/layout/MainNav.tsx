import { useTranslations } from "next-intl";
import { NAV } from "@/i18n/links";
import NavItem from "./NavItem";

/** Data attributes that let the header around it animate the nav. */
type Hooks = Record<`data-${string}`, string | boolean>;

/** The main nav, top right on every page: Home's header (Hero) and the inner pages' (SiteHeader). */
export default function MainNav({ itemProps, ...hooks }: { itemProps?: Hooks } & Hooks) {
  const t = useTranslations("Nav");
  return (
    <nav
      aria-label={t("main")}
      {...hooks}
      className="pointer-events-auto absolute top-[calc(var(--section-border-offset)+var(--spacing-space-xs))] right-[calc(var(--page-guide)+var(--spacing-space-sm))]"
    >
      <ul className="flex flex-col items-end gap-space-md">
        {NAV.map((item) => (
          <NavItem key={item.key} item={item} linkProps={itemProps} />
        ))}
      </ul>
    </nav>
  );
}
