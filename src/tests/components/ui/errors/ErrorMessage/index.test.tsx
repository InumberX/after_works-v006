import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { ErrorMessage } from '~/components/ui/errors/ErrorMessage'

describe('ErrorMessage', () => {
  afterEach(() => {
    cleanup()
  })

  it('案内文と、戻り先へのリンクを表示する', () => {
    render(
      <ErrorMessage
        text={'お探しのページは見つかりませんでした。\nURL をご確認ください。'}
        buttonText='トップに戻る'
        buttonUrl='/en'
      />,
    )

    expect(
      screen.getByText(/お探しのページは見つかりませんでした。/),
    ).toBeInTheDocument()
    expect(screen.getByText(/URL をご確認ください。/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'トップに戻る' })).toHaveAttribute(
      'href',
      '/en',
    )
  })
})
