import { describe, expect, it } from 'vitest'

import { SITE_URL } from '~/config/env'
import { routes } from '~/config/routes'
import { toLanguageUrls } from '~/utils/to-language-urls'

describe('toLanguageUrls', () => {
  it('トップの日本語版・英語版の URL を返し、x-default は日本語版にする', () => {
    expect(toLanguageUrls(routes.home)).toEqual({
      ja: `${SITE_URL}/`,
      en: `${SITE_URL}/en`,
      'x-default': `${SITE_URL}/`,
    })
  })

  it('詳細ページは id 付きの URL を返す', () => {
    expect(toLanguageUrls(routes.worksDetail, '12')).toEqual({
      ja: `${SITE_URL}/works/12`,
      en: `${SITE_URL}/en/works/12`,
      'x-default': `${SITE_URL}/works/12`,
    })
  })
})
