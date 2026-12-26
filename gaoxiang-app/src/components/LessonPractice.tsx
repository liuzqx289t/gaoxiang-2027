import {OptionNotes} from "./OptionNotes";
import { comparisonsFor } from '../data/comparisons';
import { useState } from 'react';
import type { ChapterLessonSection, LessonMiniQuiz } from '../types';
import { SECTION_IMPORTANCE } from '../data/sectionImportance';

type Exercise = Omit<LessonMiniQuiz, 'options' | 'answer'> & {
  options?: string[];
  answer?: number;
};

export function exercisesFor(lesson: ChapterLessonSection): Exercise[] {
  const items: Exercise[] = [...(lesson.miniQuizzes || [])];
  const target = [0, 2, 3, 5, 8, 10][SECTION_IMPORTANCE[lesson.id]?.stars || 3];
  const tables = comparisonsFor(lesson);
  const source = '课程自测 · 对照要点自评';
  for (let i = 0; i < Math.max(0, ...tables.map((t) => t.rows.length)) && items.length < target; i++) {
    for (const table of tables) {
      const row = table.rows[i];
      if (!row) continue;
      if (items.length >= target) break;
      const repeated = table.rows.filter((r) => r[0] === row[0]).length > 1;
      const split = repeated && row.length > 2 ? 2 : 1;
      const topic = row.slice(0, split).join(' · ');
      items.push({
        question: '结合「' + topic + '」，说明' + table.headers.slice(split).join('、') + '。',
        knowledgePoint: topic,
        source,
        explanation: row
          .slice(split)
          .map((v, i) => table.headers[split + i] + '：' + v)
          .join('\n'),
      });
    }
  }
  for (const p of lesson.paragraphs) {
    if (items.length >= target) break;
    items.push({
      question: '围绕「' + lesson.title + '」，用自己的话概括「' + p.heading + '」的主要内容。',
      knowledgePoint: p.heading,
      explanation: p.body || (p.bullets ?? []).join('\n'),
      source,
    });
  }
  if (items.length < target && lesson.storyCase)
    items.push({
      question: lesson.storyCase.scenario,
      knowledgePoint: lesson.storyCase.title,
      source,
      explanation: lesson.storyCase.takeaway,
    });
  return items;
}

export function LessonPractice({
  items,
  review,
  title = '本节习题',
}: {
  items: Exercise[];
  review: () => void;
  title?: string;
}) {
  const [order, setOrder] = useState(() => items.map((_, i) => i));
  const [idx, go] = useState(0);
  const [answers, save] = useState<Record<number, number>>({});
  const [draft, choose] = useState<number>();
  const [reveal, show] = useState(false);
  const [notes, write] = useState<Record<number, string>>({});
  const n = order[idx],
    q = items[n];
  if (!q) return null;
  const done = answers[n] !== undefined;
  const tried = order.filter((i) => answers[i] !== undefined);
  const correct = (i: number) => answers[i] === (items[i].answer ?? 1);
  const wrong = tried.filter((i) => !correct(i));
  const auto = tried.filter((i) => items[i].options);
  const self = tried.filter((i) => !items[i].options);
  const jump = (i: number) => {
    go(i);
    choose(undefined);
    show(false);
  };
  const restart = (ids: number[]) => {
    setOrder(ids);
    save({});
    write({});
    jump(0);
  };
  const btn = 'rounded-lg border border-slate-300 px-3 py-2 text-sm cursor-pointer disabled:opacity-40';
  const primary = btn + ' bg-indigo-600 text-white';
  return (
    <section className="space-y-4 border-t border-slate-200 pt-6 text-sm">
      <h2 className="text-lg font-bold text-indigo-700 dark:text-indigo-300">
        {title}{' '}
        <span className="font-normal text-xs">
          已答 {tried.length}/{order.length} · {q.options ? '选择题' : '自评题'}
        </span>
      </h2>
      <div className="flex flex-wrap gap-2">
        {order.map((id, i) => (
          <button
            key={id}
            onClick={() => jump(i)}
            aria-label={'第' + (i + 1) + '题'}
            className={
              'h-8 min-w-8 rounded-lg border ' +
              (i === idx ? 'ring-2 ring-indigo-400 ' : '') +
              (answers[id] === undefined
                ? 'border-slate-300'
                : correct(id)
                  ? 'bg-emerald-100 text-emerald-900'
                  : 'bg-orange-100 text-orange-900')
            }
          >
            {i + 1}
          </button>
        ))}
      </div>
      <p className="font-semibold leading-7">
        {idx + 1}. {q.question}
      </p>
      {q.options ? (
        q.options.map((opt, i) => (
          <button
            key={i}
            disabled={done}
            aria-pressed={(done ? answers[n] : draft) === i}
            onClick={() => choose(i)}
            className={
              'block w-full text-left p-3 border rounded-xl ' +
              (done && i === q.answer
                ? 'bg-emerald-50 text-emerald-900 border-emerald-500'
                : done && answers[n] === i
                  ? 'bg-orange-50 text-orange-900 border-orange-500'
                  : !done && draft === i
                    ? 'bg-indigo-50 text-indigo-900 border-indigo-500'
                    : 'border-slate-300')
            }
          >
            {'ABCD'[i]}. {opt}
          </button>
        ))
      ) : (
        <textarea
          className="w-full p-3 rounded-lg border bg-transparent"
          placeholder="写下要点，或先口头作答"
          value={notes[n] || ''}
          disabled={done || reveal}
          onChange={(e) => write({ ...notes, [n]: e.target.value })}
        />
      )}
      {!done && !reveal && (
        <button
          className={primary}
          disabled={!!q.options && draft === undefined}
          onClick={() => (q.options ? save({ ...answers, [n]: draft! }) : show(true))}
        >
          {q.options ? '提交答案' : '查看参考要点'}
        </button>
      )}
      {(done || reveal) && (
        <div className="space-y-2 leading-7 border-l-2 border-indigo-400 pl-4">
          <strong>
            {done ? (correct(n) ? '回答正确' : '需要复习') : '对照自评'}{' '}
            {q.answer !== undefined && ' · 正确答案 ' + 'ABCD'[q.answer]}
          </strong>
          <p className="whitespace-pre-line">{q.explanation}</p>
          <OptionNotes stem={q.question} options={q.options} answer={q.answer}/>
          <p className="text-xs opacity-75">
            {q.source?.includes('自评')?'课程自测':'随堂练习'} {q.knowledgePoint && ' · ' + q.knowledgePoint}
          </p>
          {!done &&
            [0, 1].map((i) => (
              <button key={i} onClick={() => save({ ...answers, [n]: i })} className={btn + ' mr-2'}>
                {i ? '已掌握' : '需要复习'}
              </button>
            ))}
        </div>
      )}
      {done && tried.length < order.length && (
        <button className={primary} onClick={() => jump(order.findIndex((i) => answers[i] === undefined))}>
          继续答题
        </button>
      )}
      {tried.length === order.length && (
        <div className="space-y-3">
          {!!auto.length && (
            <p>
              <b>
                选择题答对 {auto.filter(correct).length}/{auto.length} · 正确率{' '}
                {Math.round((100 * auto.filter(correct).length) / auto.length)}%
              </b>
            </p>
          )}
          {!!self.length && (
            <p>
              自评掌握 {self.filter(correct).length}/{self.length}
            </p>
          )}
          {wrong.length > 0 && (
            <p>
              重点复习 · {[...new Set(wrong.map((i) => items[i].knowledgePoint || items[i].question))].join('、')}
            </p>
          )}
          <div className="flex gap-2 flex-wrap">
            {!!wrong.length && (
              <button className={primary} onClick={() => restart(wrong)}>
                重做错题
              </button>
            )}
            <button className={btn} onClick={review}>
              回看知识点
            </button>
            <button className={btn} onClick={() => restart(items.map((_, i) => i))}>
              全部重练
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
