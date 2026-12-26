import { QUIZ_QUESTIONS } from '../data/questions';
import { guidePriority } from '../data/reviewStars';
import { studyFocus } from '../data/reviewTopics';
import { renderStars } from '../data/sectionImportance';

export function ChapterFocus({ chapter }: { chapter: number }) {
  const [modes,plan]=studyFocus[chapter];
  const group=QUIZ_QUESTIONS.filter(q=>q.chapterId===chapter);
  return <details className="text-sm leading-6">
   <summary className="cursor-pointer text-indigo-700 dark:text-indigo-300">本章考情与学法 · {modes}</summary>
   <p>{plan}</p>
   <p>{group.length?'配套练习 '+group.length+' 题，其中标注真题 '+group.filter(q=>q.source).length+' 题。':'本章暂无配套题。'}</p>
  </details>;
}

export function PointPriority({ location, fallback }: { location: string; fallback: number }) {
  const ref = location.slice(0, location.lastIndexOf('.'));
  const own = guidePriority[location];
  const parent = guidePriority[ref];
  const stars = own ?? parent ?? fallback;
  const task =
    stars === 0 ? '选读' : stars <= 2 ? '了解' : stars === 3 ? '理解' : stars === 4 ? '掌握' : '重点掌握';
  return (
    <span
      data-point={location}
      className="ml-2 inline-flex gap-1 items-center text-[11px] font-normal whitespace-nowrap"
    >
      {stars > 0 && <span className="text-amber-700 dark:text-amber-300">{renderStars(stars)}</span>}
      <span className="text-slate-600 dark:text-slate-300">{task}</span>
    </span>
  );
}
