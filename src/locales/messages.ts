import en from './en'
import ja from './ja'

import type { Locale } from '~/consts/locale'

/**
 * 言語ごとの辞書。サーバーで読み、表示する言語の分だけを LocaleProvider に渡す
 * （src/providers/AppProvider）。クライアントのコンポーネントからは型だけを import する
 */
export const MESSAGES = { ja, en } as const satisfies Record<Locale, unknown>

/** 1 つの言語の辞書 */
export type Messages = (typeof MESSAGES)[Locale]
