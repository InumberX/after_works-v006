import { cleanup, render } from '@testing-library/react'
import { StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

const navigation = vi.hoisted(() => ({ pathname: '/', search: '' }))

vi.mock('next/navigation', () => ({
  usePathname: () => navigation.pathname,
  useSearchParams: () => new URLSearchParams(navigation.search),
}))

vi.mock('next/script', () => ({
  default: ({ id, src }: { id?: string; src?: string }) => (
    <span data-testid='script' data-id={id} data-src={src} />
  ),
}))

const TEST_ID = 'G-TEST'
const gtag = vi.fn()

// 測定IDはモジュールの読み込み時に決まるため、環境変数を差し替えてから読み込む
const loadGoogleAnalytics = async (id: string) => {
  vi.stubEnv('NEXT_PUBLIC_GOOGLE_ANALYTICS_ID', id)
  vi.resetModules()
  const { GoogleAnalytics } =
    await import('~/components/common/GoogleAnalytics')
  return GoogleAnalytics
}

const navigate = (pathname: string, search = '') => {
  navigation.pathname = pathname
  navigation.search = search
}

describe('GoogleAnalytics', () => {
  beforeEach(() => {
    navigate('/')
    vi.stubGlobal('gtag', gtag)
  })

  afterEach(() => {
    cleanup()
    gtag.mockClear()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  test('最初のページでは、初期化スクリプトに任せて送信しない', async () => {
    const GoogleAnalytics = await loadGoogleAnalytics(TEST_ID)
    const { getAllByTestId } = render(<GoogleAnalytics />)

    expect(getAllByTestId('script')).toHaveLength(2)
    expect(gtag).not.toHaveBeenCalled()
  })

  test('StrictModeでeffectが2回走っても、最初のページを送信しない', async () => {
    const GoogleAnalytics = await loadGoogleAnalytics(TEST_ID)
    render(<GoogleAnalytics />, { wrapper: StrictMode })

    expect(gtag).not.toHaveBeenCalled()
  })

  test('ページを移るたびに1回だけ送信する', async () => {
    const GoogleAnalytics = await loadGoogleAnalytics(TEST_ID)
    const { rerender } = render(<GoogleAnalytics />)

    navigate('/blogs')
    rerender(<GoogleAnalytics />)
    rerender(<GoogleAnalytics />)
    navigate('/')
    rerender(<GoogleAnalytics />)

    expect(gtag.mock.calls).toEqual([
      ['config', TEST_ID, { page_path: '/blogs' }],
      ['config', TEST_ID, { page_path: '/' }],
    ])
  })

  test('クエリは「?」を付けて送信する', async () => {
    const GoogleAnalytics = await loadGoogleAnalytics(TEST_ID)
    const { rerender } = render(<GoogleAnalytics />)

    navigate('/blogs', 'foo=1')
    rerender(<GoogleAnalytics />)

    expect(gtag.mock.calls).toEqual([
      ['config', TEST_ID, { page_path: '/blogs?foo=1' }],
    ])
  })

  test('測定IDが無ければ、タグを出さず送信もしない', async () => {
    const GoogleAnalytics = await loadGoogleAnalytics('')
    const { container, rerender } = render(<GoogleAnalytics />)

    navigate('/blogs')
    rerender(<GoogleAnalytics />)

    expect(container).toBeEmptyDOMElement()
    expect(gtag).not.toHaveBeenCalled()
  })
})
