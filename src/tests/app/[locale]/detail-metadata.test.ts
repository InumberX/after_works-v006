import { afterEach, describe, expect, it, vi } from 'vitest'

import { generateMetadata as blogs } from '~/app/[locale]/blogs/[id]/page'
import { generateMetadata as hobby } from '~/app/[locale]/hobby/[id]/page'
import { generateMetadata as works } from '~/app/[locale]/works/[id]/page'
import { SITE_URL } from '~/config/env'

vi.mock('~/locales/server', () => ({
  getCurrentLocale: async () => 'ja',
  getScopedI18n: async () => (key: string, params?: { title: string }) =>
    params ? `${key}:${params.title}` : key,
}))

// 画面の部品はここでは使わないので読み込まない
vi.mock('~/app/[locale]/blogs/[id]/_components', () => ({ Index: () => null }))
vi.mock('~/app/[locale]/works/[id]/_components', () => ({ Index: () => null }))
vi.mock('~/app/[locale]/hobby/[id]/_components', () => ({ Index: () => null }))

/** `langs` の言語の版だけがある記事を、Kuroco の代わりに返す */
const mockArticle = (langs: string[], description = '説明') =>
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const lang = new URL(String(input), SITE_URL).searchParams.get('_lang')!

    return langs.includes(lang)
      ? Response.json({
          details: { subject: '記事', description, main_visual: {} },
        })
      : new Response(null, { status: 404 })
  })

const getMetadata = (generateMetadata: typeof blogs) =>
  generateMetadata({ params: Promise.resolve({ id: '1' }) } as never)

afterEach(() => {
  vi.restoreAllMocks()
})

describe.each([
  ['blogs', blogs],
  ['works', works],
  ['hobby', hobby],
])('%s の詳細ページのメタ情報', (path, generateMetadata) => {
  it('og:type を article にし、両方の言語の版があれば hreflang を出す', async () => {
    mockArticle(['ja', 'en'])
    const metadata = await getMetadata(generateMetadata)

    expect(metadata.openGraph).toMatchObject({ type: 'article' })
    expect(metadata.description).toBe('説明')
    expect(metadata.alternates?.languages).toEqual({
      ja: `${SITE_URL}/${path}/1`,
      en: `${SITE_URL}/en/${path}/1`,
      'x-default': `${SITE_URL}/${path}/1`,
    })
  })

  it('もう一方の言語の版がなければ hreflang を出さない', async () => {
    mockArticle(['ja'])

    expect((await getMetadata(generateMetadata)).alternates).not.toHaveProperty(
      'languages',
    )
  })

  it('CMS の description が空なら、記事名から作った文にする', async () => {
    mockArticle(['ja', 'en'], '')

    expect((await getMetadata(generateMetadata)).description).toBe(
      'description:記事',
    )
  })
})
