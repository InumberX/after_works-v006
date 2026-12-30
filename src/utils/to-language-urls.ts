import type { routes } from '~/config/routes'
import { LOCALES, type Locale } from '~/consts/locale'

type Route = (typeof routes)[keyof typeof routes]

/** hreflang に出す、言語版ごとの URL。`x-default` は日本語版 */
export type LanguageUrls = Record<Locale | 'x-default', string>

/** 同じページの日本語版と英語版の URL。両方の言語にあるページだけで使う */
export const toLanguageUrls = (route: Route, id?: string): LanguageUrls => {
  const [ja, en] = LOCALES.map((locale) =>
    route.url({ isFullPath: true, locale, id }),
  )

  return { ja, en, 'x-default': ja }
}
