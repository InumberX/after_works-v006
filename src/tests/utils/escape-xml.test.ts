import { describe, expect, it } from 'vitest'

import { escapeXml } from '~/utils/escape-xml'

describe('escapeXml', () => {
  it('XML で意味を持つ文字をエスケープする', () => {
    expect(escapeXml(`HOP & <b>"ESCAPE"</b> 'x'`)).toBe(
      'HOP &amp; &lt;b&gt;&quot;ESCAPE&quot;&lt;/b&gt; &apos;x&apos;',
    )
  })

  it('XML で使えない制御文字を取り除き、改行とタブは残す', () => {
    expect(escapeXml('a\u0008b\n\tc')).toBe('ab\n\tc')
  })
})
