import { GOOGLE_ANALYTICS_ID } from '~/config/env'

// タイトルが入るのを待つ上限。過ぎたら空のまま送る
const TITLE_TIMEOUT_MS = 2000

export const isActiveGA = GOOGLE_ANALYTICS_ID !== ''

type GtagWindow = Window &
  typeof globalThis & {
    gtag: (
      command: string,
      action: string,
      params: Record<string, unknown>,
    ) => void
  }

const sendPageview = (path: string, location: string) => {
  ;(window as GtagWindow).gtag('config', GOOGLE_ANALYTICS_ID, {
    page_path: path,
    page_location: location,
  })
}

/**
 * 今のURLのページビューを送る。
 * クエリだけが変わる遷移では、Next.jsがタイトルを差し替える間document.titleが空になるため、
 * 空のときはタイトルが入ってから送る。
 * 戻り値は後始末の関数で、待っている間に次のページへ移ったときは、その場で送る。
 */
export const pageview = (path: string) => {
  const location = window.location.href

  if (document.title) {
    sendPageview(path, location)
    return () => {}
  }

  let isSent = false

  const send = () => {
    if (isSent) {
      return
    }

    isSent = true
    observer.disconnect()
    clearTimeout(timer)
    sendPageview(path, location)
  }

  const observer = new MutationObserver(() => {
    if (document.title) {
      send()
    }
  })
  observer.observe(document.head, {
    childList: true,
    characterData: true,
    subtree: true,
  })
  const timer = setTimeout(send, TITLE_TIMEOUT_MS)

  return send
}
