import styles from './index.module.css'

import { BaseButton } from '~/components/ui/buttons/BaseButton'
import { LayoutInner } from '~/components/ui/layouts/LayoutInner'
import { LayoutSection } from '~/components/ui/layouts/LayoutSection'
import { ReplaceNewLineText } from '~/components/ui/typographies/ReplaceNewLineText'

// ページを表示できないときの案内文と、戻り先へのボタン。404 のページ
// （`src/app/[locale]/not-found.tsx`）とエラーのページ（`src/app/[locale]/error.tsx`、
// クライアントコンポーネント）で使うため、文言は呼び出し側で翻訳して渡す
type Props = {
  text: string
  buttonText: string
  buttonUrl: string
}

export const ErrorMessage = ({ text, buttonText, buttonUrl }: Props) => {
  return (
    <LayoutSection isFirst tag='div'>
      <LayoutInner size='small'>
        <div className={styles.ErrorMessage__contents}>
          <p className={styles.ErrorMessage__text}>
            <ReplaceNewLineText text={text} />
          </p>

          <div className={styles.ErrorMessageButton}>
            <BaseButton
              url={buttonUrl}
              text={buttonText}
              isRightArrow
              className={styles.ErrorMessageButton__button}
            />
          </div>
        </div>
      </LayoutInner>
    </LayoutSection>
  )
}
