import { act, cleanup, render } from '@testing-library/react'
import { StrictMode, type ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

const navigation = vi.hoisted(() => ({ pathname: '/', search: '' }))

vi.mock('next/navigation', () => ({
  usePathname: () => navigation.pathname,
  useSearchParams: () => new URLSearchParams(navigation.search),
}))

vi.mock('next/script', () => ({
  default: ({ id, children }: { id?: string; children?: ReactNode }) => (
    <span data-testid={id ?? 'gtag-loader'}>{children}</span>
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
  window.history.pushState(
    null,
    '',
    search ? `${pathname}?${search}` : pathname,
  )
}

const toPageview = (path: string) => [
  'config',
  TEST_ID,
  { page_path: path, page_location: `${window.location.origin}${path}` },
]

describe('GoogleAnalytics', () => {
  beforeEach(() => {
    navigate('/')
    document.title = 'タイトル'
    vi.stubGlobal('gtag', gtag)
  })

  afterEach(() => {
    cleanup()
    gtag.mockClear()
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  test('最初のページでは、初期化スクリプトに任せて送信しない', async () => {
    const GoogleAnalytics = await loadGoogleAnalytics(TEST_ID)
    const { getByTestId } = render(<GoogleAnalytics />)

    expect(getByTestId('gtag-loader')).toBeInTheDocument()
    expect(gtag).not.toHaveBeenCalled()
  })

  test('初期化スクリプトが、最初のページをクエリ付きで1回だけ送信する', async () => {
    navigate('/blogs', 'foo=1')
    vi.stubGlobal('dataLayer', [])
    const GoogleAnalytics = await loadGoogleAnalytics(TEST_ID)
    const { getByTestId } = render(<GoogleAnalytics />)

    new Function(getByTestId('gtag-init').textContent)()

    const { dataLayer } = window as unknown as { dataLayer: IArguments[] }
    const configs = dataLayer
      .map((args) => Array.from(args))
      .filter(([command]) => command === 'config')
    expect(configs).toEqual([toPageview('/blogs?foo=1')])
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

    expect(gtag.mock.calls).toEqual([toPageview('/blogs'), toPageview('/')])
  })

  test('クエリは「?」を付け、URLの表記のまま送信する', async () => {
    const GoogleAnalytics = await loadGoogleAnalytics(TEST_ID)
    const { rerender } = render(<GoogleAnalytics />)

    navigate('/blogs', 'q=a%20b')
    rerender(<GoogleAnalytics />)

    expect(gtag.mock.calls).toEqual([toPageview('/blogs?q=a%20b')])
  })

  test('タイトルが空のときは、入ってから1回だけ送信する', async () => {
    const GoogleAnalytics = await loadGoogleAnalytics(TEST_ID)
    const { rerender } = render(<GoogleAnalytics />)

    document.title = ''
    navigate('/blogs', 'page=2')
    rerender(<GoogleAnalytics />)
    expect(gtag).not.toHaveBeenCalled()

    await act(async () => {
      document.title = 'ブログ'
    })
    await vi.waitFor(() => expect(gtag).toHaveBeenCalled())

    // 送信済みのページを、次のページへ移るときの後始末でもう一度送らない
    navigate('/works')
    rerender(<GoogleAnalytics />)

    expect(gtag.mock.calls).toEqual([
      toPageview('/blogs?page=2'),
      toPageview('/works'),
    ])
  })

  test('タイトルを待つ間に次のページへ移ったら、前のページを先に送信する', async () => {
    const GoogleAnalytics = await loadGoogleAnalytics(TEST_ID)
    const { rerender } = render(<GoogleAnalytics />)

    document.title = ''
    navigate('/blogs', 'page=2')
    rerender(<GoogleAnalytics />)
    document.title = '実績'
    navigate('/works')
    rerender(<GoogleAnalytics />)

    expect(gtag.mock.calls).toEqual([
      toPageview('/blogs?page=2'),
      toPageview('/works'),
    ])
  })

  test('タイトルが入らないままなら、待つのをやめて送信する', async () => {
    const GoogleAnalytics = await loadGoogleAnalytics(TEST_ID)
    const { rerender } = render(<GoogleAnalytics />)

    vi.useFakeTimers()
    document.title = ''
    navigate('/blogs', 'page=2')
    rerender(<GoogleAnalytics />)
    vi.runAllTimers()

    expect(gtag.mock.calls).toEqual([toPageview('/blogs?page=2')])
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
