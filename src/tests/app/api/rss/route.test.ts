import { afterEach, describe, expect, it, vi } from 'vitest'

import { GET } from '~/app/api/rss/route'

const getAllArticles = vi.hoisted(() => vi.fn())

vi.mock('~/apis/fetch/all-articles', () => ({ getAllArticles }))
vi.mock('~/locales/server', () => ({ getCurrentLocale: async () => 'ja' }))

afterEach(() => {
  vi.clearAllMocks()
})

describe('RSS', () => {
  it('記事名に & や < があっても XML として読め、元の記事名が出る', async () => {
    const subject = `HOP & ESCAPE <b>"x"</b>`
    const list = [{ topics_id: 1, subject, ymd: '2026-12-24' }]
    getAllArticles.mockResolvedValue({ blogs: list, works: list, hobby: list })

    const xml = new DOMParser().parseFromString(
      await (await GET()).text(),
      'application/xml',
    )

    expect(xml.querySelector('parsererror')).toBeNull()
    const titles = [...xml.querySelectorAll('item > title')]
    expect(titles).toHaveLength(6)
    expect(titles.every((title) => title.textContent === subject)).toBe(true)
    expect(xml.querySelector('item > description')?.textContent).toContain(
      subject,
    )
  })
})
