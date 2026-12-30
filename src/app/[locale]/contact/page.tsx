import type { Metadata } from 'next'

import { Index } from './_components'

import { AppHead } from '~/components/common/AppHead'
import { routes } from '~/config/routes'
import { getScopedI18n, getCurrentLocale } from '~/locales/server'
import { toLanguageUrls } from '~/utils/to-language-urls'

export const generateMetadata = async (): Promise<Metadata> => {
  const [locale, scopedT] = await Promise.all([
    getCurrentLocale(),
    getScopedI18n('contact'),
  ])

  return AppHead({
    title: scopedT('title'),
    description: scopedT('description'),
    canonical: routes.contact.url({
      isFullPath: true,
      locale,
    }),
    languages: toLanguageUrls(routes.contact),
  })
}

const ContactPage = () => {
  return <Index />
}

export default ContactPage
