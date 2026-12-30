import { SITE_NAME, SITE_URL } from '~/config/env'
import { routes } from '~/config/routes'
import type { Locale } from '~/consts/locale'

type Props = {
  type: 'BlogPosting' | 'Article'
  locale: Locale
  url: string
  title: string
  description: string
  image?: string
  /** 公開日（`2026-12-24`） */
  publishedAt: Date | string
  /** 更新日時（ISO 8601） */
  updatedAt: Date | string
}

/**
 * 記事の構造化データ（JSON-LD）。パンくずの構造化データは、BaseBreadcrumb が
 * microdata で出しているので、ここには入れない。
 */
export const ArticleJsonLd = ({
  type,
  locale,
  url,
  title,
  description,
  image,
  publishedAt,
  updatedAt,
}: Props) => {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': type,
    mainEntityOfPage: url,
    headline: title,
    description,
    ...(image && { image }),
    // CMS の公開日は日付だけなので、日本時間の 0 時として出す
    datePublished:
      typeof publishedAt === 'string'
        ? `${publishedAt}T00:00:00+09:00`
        : publishedAt,
    dateModified: updatedAt,
    inLanguage: locale,
    author: {
      '@type': 'Person',
      name: 'NiNE',
      url: routes.about.url({ isFullPath: true, locale }),
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
    },
  }

  return (
    <script
      type='application/ld+json'
      dangerouslySetInnerHTML={{
        // 記事名などに `</script>` があっても、ここで script が閉じないようにする
        __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
      }}
    />
  )
}
