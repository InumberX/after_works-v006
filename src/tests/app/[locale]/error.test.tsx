import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import ErrorPage from '~/app/[locale]/error'
import { SITE_NAME } from '~/config/env'
import type { Locale } from '~/consts/locale'
import en from '~/locales/en'
import ja from '~/locales/ja'
import { LocaleProvider } from '~/providers/LocaleProvider'

// 本番と同じく LocaleProvider で包み、辞書は next-international のフックで引く。
// useCurrentLocale だけは Context ではなく URL のパラメータ（next/navigation の
// useParams）を読むので、言語を返す実装に差し替える。next-international は
// CommonJS として読み込まれ、その中の next/navigation は vi.mock で差し替わらない
const i18n = vi.hoisted(() => ({ locale: 'ja' as Locale }))

vi.mock('~/locales/client', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useCurrentLocale: () => i18n.locale,
}))

const MESSAGES = { ja, en } as const

describe('エラーのページ', () => {
  beforeEach(() => {
    // 見出しなどのアニメーション（useAnimelm）が使う。jsdom にはないので空の実装を置く
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    )
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it.each([
    [
      'ja',
      'ページを表示できませんでした',
      '時間をおいて、もう一度お試しください。',
      'トップに戻る',
      '/',
    ],
    [
      'en',
      'The Page Could Not Be Displayed',
      'Please wait a moment and try again.',
      'Return to Top',
      '/en',
    ],
  ] as const)(
    '%s: 404 のページと同じ構成で、見出し・案内文・トップへのリンクを表示する',
    (locale, pageTitle, text, buttonText, homeUrl) => {
      i18n.locale = locale

      render(
        <LocaleProvider locale={locale} messages={MESSAGES[locale]}>
          <ErrorPage />
        </LocaleProvider>,
      )

      expect(
        screen.getByRole('heading', { name: new RegExp(pageTitle) }),
      ).toBeInTheDocument()
      expect(screen.getByText(new RegExp(text))).toBeInTheDocument()
      expect(screen.getByRole('link', { name: buttonText })).toHaveAttribute(
        'href',
        homeUrl,
      )
      expect(document.title).toBe(`${pageTitle} | ${SITE_NAME}`)
    },
  )
})
