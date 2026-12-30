import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import blogsPage, {
  generateMetadata as blogs,
} from '~/app/[locale]/blogs/[id]/page'
import hobbyPage, {
  generateMetadata as hobby,
} from '~/app/[locale]/hobby/[id]/page'
import worksPage, {
  generateMetadata as works,
} from '~/app/[locale]/works/[id]/page'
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
          // 一覧とタグの問い合わせには空の list で答える
          list: [],
          pageInfo: {},
          details: {
            topics_id: 1,
            subject: '記事',
            description,
            main_visual: { url: 'https://example.com/a.jpg' },
            tags: [],
            ymd: '2026-12-24',
            update_ymdhi: '2026-12-25T10:00:00+09:00',
          },
        })
      : new Response(null, { status: 404 })
  })

const props = { params: Promise.resolve({ id: '1' }) } as never

const getMetadata = (generateMetadata: typeof blogs) => generateMetadata(props)

afterEach(() => {
  vi.restoreAllMocks()
})

describe.each([
  ['blogs', 'BlogPosting', blogs, blogsPage],
  ['works', 'Article', works, worksPage],
  ['hobby', 'Article', hobby, hobbyPage],
])('%s の詳細ページ', (path, type, generateMetadata, Page) => {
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

  it('記事の構造化データを、メタ情報と同じ説明文で出す', async () => {
    mockArticle(['ja', 'en'], '')
    const metadata = await getMetadata(generateMetadata)
    const container = document.createElement('div')
    container.innerHTML = renderToStaticMarkup(await Page(props))
    const script = container.querySelector('script[type="application/ld+json"]')

    expect(JSON.parse(script!.innerHTML)).toMatchObject({
      '@type': type,
      mainEntityOfPage: `${SITE_URL}/${path}/1`,
      headline: '記事',
      description: metadata.description,
      image: 'https://example.com/a.jpg',
      datePublished: '2026-12-24T00:00:00+09:00',
      dateModified: '2026-12-25T10:00:00+09:00',
    })
  })
})
