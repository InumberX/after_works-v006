import type { Metadata } from 'next'

import { AppHead } from '~/components/common/AppHead'
import { Contact } from '~/components/common/Contact'
import { ErrorMessage } from '~/components/ui/errors/ErrorMessage'
import { LayoutPageWrapper } from '~/components/ui/layouts/LayoutPageWrapper'
import { PageTitle } from '~/components/ui/typographies/PageTitle'
import { routes } from '~/config/routes'
import { getScopedI18n, getCurrentLocale } from '~/locales/server'

export const generateMetadata = async (): Promise<Metadata> => {
  const scopedT = await getScopedI18n('notFound')
  const locale = await getCurrentLocale()

  return AppHead({
    title: scopedT('title'),
    canonical: routes.notFound.url({
      isFullPath: true,
      locale,
    }),
    robots: 'noindex, nofollow',
  })
}

// 存在しないページの画面。notFound() を呼んだときと、どのルートにも当たらない
// パス（[...not-found]/page.tsx）で、ステータス 404 で表示する。エラーのページ
// （error.tsx）と同じ見た目にする
const NotFoundPage = async () => {
  const [scopedT, locale] = await Promise.all([
    getScopedI18n('notFound'),
    getCurrentLocale(),
  ])

  return (
    <LayoutPageWrapper>
      <PageTitle
        title={scopedT('pageTitle')}
        subTitle={scopedT('pageSubTitle')}
      />

      <ErrorMessage
        text={scopedT('message.text')}
        buttonText={scopedT('message.buttonText')}
        buttonUrl={routes.home.url({
          locale,
        })}
      />

      <Contact />
    </LayoutPageWrapper>
  )
}

export default NotFoundPage
