import { notFound } from 'next/navigation'
import { StrictMode, type ReactNode } from 'react'

import { isLocale } from '~/consts/locale'
import { MESSAGES } from '~/locales/messages'
import { BreakpointsProvider } from '~/providers/BreakpointsProvider'
import { JotaiProvider } from '~/providers/JotaiProvider'
import { LocaleProvider } from '~/providers/LocaleProvider'
import { ZodProvider } from '~/providers/ZodProvider'

// 辞書はサーバーで読み、表示する言語の分だけを LocaleProvider に props で渡す。
// クライアントで辞書を読み込むことはない（~/locales/client の動的 import は
// createI18nClient に渡すためだけに残していて、呼ばれない）。その代わり、辞書は
// 毎回の HTML の RSC ペイロード（self.__next_f）に入る。同じ言語の中の
// クライアント遷移ではレイアウトを取り直さないので、増えるのは最初の表示だけ
export const AppProvider = ({
  children,
  locale,
}: {
  children: ReactNode
  locale: string
}) => {
  // next-international の I18nProviderClient と同じく、対応しない言語は 404 にする
  if (!isLocale(locale)) {
    notFound()
  }

  return (
    <StrictMode>
      <LocaleProvider locale={locale} messages={MESSAGES[locale]}>
        <JotaiProvider>
          <ZodProvider>
            <BreakpointsProvider>{children}</BreakpointsProvider>
          </ZodProvider>
        </JotaiProvider>
      </LocaleProvider>
    </StrictMode>
  )
}
