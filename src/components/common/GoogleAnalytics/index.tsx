'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import Script from 'next/script'
import { useEffect, useRef } from 'react'

import { GOOGLE_ANALYTICS_ID } from '~/config/env'
import { isActiveGA, pageview } from '~/libs/ga/gtag'

export const GoogleAnalytics = () => {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const query = searchParams.toString()
  const lastPathRef = useRef<string | null>(null)

  useEffect(() => {
    // 初期化スクリプトと同じ取り方にして、同じURLの表記が分かれないようにする
    const path = window.location.pathname + window.location.search

    if (!isActiveGA || lastPathRef.current === path) {
      return
    }

    const isFirstPage = lastPathRef.current === null
    lastPathRef.current = path

    // 最初のページの計測は、下のgtag-initのconfigが送る
    if (isFirstPage) {
      return
    }

    return pageview(path)
  }, [pathname, query])

  if (!isActiveGA) {
    return null
  }

  return (
    <>
      <Script
        strategy='lazyOnload'
        src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}`}
      />
      <Script id='gtag-init' strategy='afterInteractive'>
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GOOGLE_ANALYTICS_ID}', {
            page_path: window.location.pathname + window.location.search,
            page_location: window.location.href,
          });
        `}
      </Script>
    </>
  )
}
