import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ArticleJsonLd } from '~/components/common/ArticleJsonLd'

const props = {
  type: 'BlogPosting',
  locale: 'en',
  url: 'https://example.com/en/blogs/1',
  title: 'Title',
  description: 'Description',
  publishedAt: '2026-12-24',
  updatedAt: '2026-12-24T15:01:02+09:00',
} as const

const renderScript = (element: React.ReactElement) =>
  render(element).container.querySelector('script[type="application/ld+json"]')!
    .innerHTML

describe('ArticleJsonLd', () => {
  it('記事の情報を JSON-LD で出す', () => {
    const jsonLd = JSON.parse(
      renderScript(<ArticleJsonLd {...props} image='https://example.com/a' />),
    )

    expect(jsonLd).toMatchObject({
      '@type': 'BlogPosting',
      mainEntityOfPage: props.url,
      headline: 'Title',
      description: 'Description',
      image: 'https://example.com/a',
      datePublished: '2026-12-24T00:00:00+09:00',
      dateModified: props.updatedAt,
      inLanguage: 'en',
      author: { url: expect.stringMatching(/\/en\/about$/) },
    })
  })

  it('Date を渡しても、公開日を ISO 8601 で出す', () => {
    const publishedAt = new Date('2026-12-24T00:00:00+09:00')
    const jsonLd = JSON.parse(
      renderScript(<ArticleJsonLd {...props} publishedAt={publishedAt} />),
    )

    expect(jsonLd.datePublished).toBe('2026-12-23T15:00:00.000Z')
  })

  it('画像がなければ image を出さない', () => {
    expect(
      JSON.parse(renderScript(<ArticleJsonLd {...props} />)),
    ).not.toHaveProperty('image')
  })

  it('記事名に </script> があっても、script が途中で閉じない', () => {
    const title = '</script><script>alert(1)</script>'
    const html = renderScript(<ArticleJsonLd {...props} title={title} />)

    expect(html).not.toContain('<')
    expect(JSON.parse(html).headline).toBe(title)
  })
})
