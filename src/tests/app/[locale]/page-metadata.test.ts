import { describe, expect, it, vi } from 'vitest'

import { generateMetadata as about } from '~/app/[locale]/about/page'
import { generateMetadata as blogs } from '~/app/[locale]/blogs/page'
import { generateMetadata as contact } from '~/app/[locale]/contact/page'
import { generateMetadata as hobby } from '~/app/[locale]/hobby/page'
import { generateMetadata as notFound } from '~/app/[locale]/not-found'
import { generateMetadata as home } from '~/app/[locale]/page'
import { generateMetadata as works } from '~/app/[locale]/works/page'
import { SITE_URL } from '~/config/env'

vi.mock('~/locales/server', () => ({
  getCurrentLocale: async () => 'en',
  getScopedI18n: async () => (key: string) => key,
}))

// 画面の部品はここでは使わないので読み込まない
vi.mock('~/app/[locale]/_components', () => ({ Index: () => null }))
vi.mock('~/app/[locale]/about/_components', () => ({ Index: () => null }))
vi.mock('~/app/[locale]/blogs/_components', () => ({ Index: () => null }))
vi.mock('~/app/[locale]/contact/_components', () => ({ Index: () => null }))
vi.mock('~/app/[locale]/hobby/_components', () => ({ Index: () => null }))
vi.mock('~/app/[locale]/works/_components', () => ({ Index: () => null }))
vi.mock('~/components/common/Contact', () => ({ Contact: () => null }))

describe('hreflang', () => {
  it.each([
    ['トップ', home, '/', '/en'],
    ['経歴', about, '/about', '/en/about'],
    ['ブログ一覧', blogs, '/blogs', '/en/blogs'],
    ['実績一覧', works, '/works', '/en/works'],
    ['趣味一覧', hobby, '/hobby', '/en/hobby'],
    ['お問い合わせ', contact, '/contact', '/en/contact'],
  ])('%s に、同じページの日英の URL を出す', async (_, getMetadata, ja, en) => {
    expect((await getMetadata()).alternates).toEqual({
      canonical: `${SITE_URL}${en}`,
      languages: {
        ja: `${SITE_URL}${ja}`,
        en: `${SITE_URL}${en}`,
        'x-default': `${SITE_URL}${ja}`,
      },
    })
  })

  it('404 には出さない', async () => {
    expect((await notFound()).alternates).not.toHaveProperty('languages')
  })
})
