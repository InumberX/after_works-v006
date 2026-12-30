import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('~/locales/server', () => ({ getCurrentLocale: async () => 'ja' }))

// NO_INDEX はモジュールの読み込み時に決まるため、環境変数を差し替えてから読み込む
const load = async (noIndex: string) => {
  vi.stubEnv('NEXT_PUBLIC_NO_INDEX', noIndex)
  vi.resetModules()
  const [{ AppHead, baseDescriptions }, { default: robots }] =
    await Promise.all([
      import('~/components/common/AppHead'),
      import('~/app/robots'),
    ])

  return { AppHead, baseDescriptions, robots }
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('AppHead', () => {
  it('languages を渡したときだけ hreflang を出す', async () => {
    const { AppHead } = await load('')
    const languages = { ja: '/a', en: '/en/a', 'x-default': '/a' }

    expect((await AppHead({ languages })).alternates?.languages).toEqual(
      languages,
    )
    expect((await AppHead({})).alternates).not.toHaveProperty('languages')
  })

  it('空文字の description と ogImage は既定の値にする', async () => {
    const { AppHead, baseDescriptions } = await load('')
    const metadata = await AppHead({ description: '', ogImage: '' })

    expect(metadata.description).toBe(baseDescriptions.ja)
    expect(metadata.openGraph?.images).toMatchObject({
      url: expect.stringContaining('/assets/img/img-ogp.png'),
    })
  })
})

describe('検索エンジンに載せるかどうか', () => {
  it('NEXT_PUBLIC_NO_INDEX が true なら、noindex にして robots.txt で全体を拒否する', async () => {
    const { AppHead, robots } = await load('true')

    expect((await AppHead({})).robots).toBe('noindex, nofollow')
    expect(robots().rules).toEqual([{ userAgent: '*', disallow: '/' }])
  })

  it.each(['', 'false'])(
    'NEXT_PUBLIC_NO_INDEX が %j なら、ページの指定に従い、robots.txt で拒否しない',
    async (value) => {
      const { AppHead, robots } = await load(value)

      expect(await AppHead({})).not.toHaveProperty('robots')
      expect((await AppHead({ robots: 'noindex' })).robots).toBe('noindex')
      expect(robots().rules).toEqual([{ userAgent: '*' }])
    },
  )
})
