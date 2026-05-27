import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const raw = cookieStore.get("NEXT_LOCALE")?.value ?? "en";
  const locale = raw === "fr" ? "fr" : "en"; // whitelist

  const messages = (await import(`../messages/${locale}.json`)).default;

  return { locale, messages };
});
