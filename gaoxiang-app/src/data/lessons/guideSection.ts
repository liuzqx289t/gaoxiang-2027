import type { GuidePoint } from '../../types';

// 课程、朗读、自测与专项复习共用同一组考点，后两个入口需要分条文本。
export function guideSection(heading: string, points: GuidePoint[]) {
  const bullets = points.map((point) => [
    point.title + '。' + point.text.replace(/[【】]/g, ''),
    ...(point.rows ?? []).map(([name, detail]) => name + ' · ' + detail),
    point.formula,
    point.note,
    point.memory,
  ].filter(Boolean).join('\n'));
  return { heading, points, body: bullets.join('\n\n'), bullets };
}
