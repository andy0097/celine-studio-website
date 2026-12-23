import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { TEXTS_QUERY } from "@/sanity/lib/queries";
import { withSavedTexts, type SavedTexts } from "@/sanity/texts";
import { routing } from "./routing";

/** Messages (the site's own words) for the request's language, with the ones edited in Site settings → Website texts. */
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const [{ default: messages }, saved] = await Promise.all([
    import(`../../messages/${locale}.json`),
    getContent<SavedTexts>(TEXTS_QUERY, locale, await getFetchMode()),
  ]);
  return { locale, messages: withSavedTexts(messages, saved, locale) };
});
