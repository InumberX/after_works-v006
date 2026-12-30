export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

export const SITE_ROOT = process.env.NEXT_PUBLIC_SITE_ROOT || ''

export const STATIC_IMAGE_DIR =
  process.env.NEXT_PUBLIC_STATIC_IMAGE_DIR || '/assets/img'

export const SITE_NAME =
  process.env.NEXT_PUBLIC_SITE_NAME || 'AfterWorks.（開発）'

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  'https://afterworks.g.kuroco.app/rcms-api/6'

// 既定値は置かない。IDを渡したビルドだけが計測タグを出す
export const GOOGLE_ANALYTICS_ID =
  process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID || ''

// 検索エンジンに載せないサイト（ステージング）なら true。本番だけは設定しない
export const NO_INDEX = process.env.NEXT_PUBLIC_NO_INDEX === 'true'

export const CACHE_BUSTER =
  process.env.NEXT_PUBLIC_CACHE_BUSTER || `ver=${new Date().toISOString()}`

export const LASTMOD =
  process.env.NEXT_PUBLIC_LASTMOD || new Date().toISOString()
