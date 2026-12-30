/**
 * 記事の説明文。CMS の `description` を使い、空なら記事名から作った文にする。
 * メタ情報と構造化データの両方が使うので、2 つの文は必ず同じになる。
 */
export const toArticleDescription = (
  info: { subject: string; description: string | null },
  scopedT: (key: 'description', params: { title: string }) => string,
): string => info.description || scopedT('description', { title: info.subject })
