import { QUIZ_QUESTIONS } from '../data/questions';
import { guidePriority } from '../data/reviewStars';
import { studyFocus } from '../data/reviewTopics';
import { renderStars } from '../data/sectionImportance';

const sessions = ['2023上', '2023下', '2024上', '2025上'];

export function ChapterFocus({ chapter }: { chapter: number }) {
  const [modes, plan] = studyFocus[chapter];
  const samples = QUIZ_QUESTIONS.filter(
    (q) => q.chapterId === chapter && !!q.source && sessions.includes(q.examSession ?? ''),
  );
  return (
    <details className="text-sm leading-6">
      <summary className="cursor-pointer text-indigo-700 dark:text-indigo-300">本章考情与学法 · {modes}</summary>
      <div className="mt-2 space-y-2 border-l-2 border-indigo-300 pl-3">
        <p>{plan}</p>
        <p className="font-medium">综合题库收录样本 · {samples.length} 题</p>
        <div className="grid grid-cols-4 gap-1 text-center">
          {sessions.map((s) => {
            const count = samples.filter((q) => q.examSession === s).length;
            return (
              <div className="rounded-lg bg-slate-50 dark:bg-slate-800 py-1" key={s}>
                <span className="block text-xs">{s}</span>
                <b>{count ? count + ' 题' : '—'}</b>
              </div>
            );
          })}
        </div>
        <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
          仅列题库标注的 2023 至 2025
          年四个考期，含回忆题，未逐题核验真题出处，排除同源改编题。横线表示暂无样本。题数仅反映收录量，题型为练习建议，不能推算考试分值。
        </p>
        {samples.length > 0 && (
          <details>
            <summary className="cursor-pointer">查看样本与来源标注</summary>
            <ul className="max-h-52 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-700">
              {samples.map((q) => (
                <li className="py-2" key={q.id}>
                  <small>
                    {q.source} · {q.id}
                  </small>
                  <p>{q.stem}</p>
                </li>
              ))}
            </ul>
          </details>
        )}
        <p className="text-xs leading-5">
          小节优先级参考蜗牛老师《综合考点一本通》2026年5月版目录。未单独评级时依次采用该节标注或 App
          建议。选读仍保留正文。星级只用于安排复习。
        </p>
      </div>
    </details>
  );
}

export function PointPriority({ location, fallback }: { location: string; fallback: number }) {
  const ref = location.slice(0, location.lastIndexOf('.'));
  const own = guidePriority[location];
  const parent = guidePriority[ref];
  const stars = own ?? parent ?? fallback;
  const label = own !== undefined ? '一本通' : parent !== undefined ? '一本通·节级' : 'App 建议';
  const task =
    stars === 0 ? '选读' : stars <= 2 ? '了解' : stars === 3 ? '理解' : stars === 4 ? '掌握' : '重点掌握';
  return (
    <span
      data-point={location}
      className="ml-2 inline-flex gap-1 items-center text-[11px] font-normal whitespace-nowrap"
    >
      <span className="text-slate-500 dark:text-slate-400">{label}</span>
      {stars > 0 && <span className="text-amber-700 dark:text-amber-300">{renderStars(stars)}</span>}
      <span className="text-slate-600 dark:text-slate-300">{task}</span>
    </span>
  );
}
