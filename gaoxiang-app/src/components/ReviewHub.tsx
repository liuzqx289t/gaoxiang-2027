import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, Search, X } from 'lucide-react';
import { CHAPTER_LESSONS } from '../catalog';
import { MANAGEMENT_PROCESSES, PROCESS_MNEMONICS } from '../data/processesAndDomains';
import { distinctions, levels, fiveSteps, terms, timing, topics, processEnglish } from '../data/reviewTopics';
import { reviewTools } from '../data/reviewTools';
import { BookFigures } from './BookFigures';

const groups = ['启动', '规划', '执行', '监控', '收尾'];
const areas = Object.entries(PROCESS_MNEMONICS).map(([area, memory]) => {
  const processes = MANAGEMENT_PROCESSES.filter((p) => p.areaShort === area);
  const chapter = Number(
    Object.keys(CHAPTER_LESSONS).find((c) =>
      CHAPTER_LESSONS[Number(c)].some((l) => l.title.replaceAll(' ', '') === processes[0].name),
    ),
  );
  const lessons = CHAPTER_LESSONS[chapter];
  const rows = processes.map((p) => {
    const lesson = lessons.find((l) => l.title.replaceAll(' ', '') === p.name)!;
    const ref = chapter + '.' + lesson.sectionNo;
    const [when, note] = timing[ref] ?? ['贯穿项目', ''];
    return { ...p, lesson, ref, when, note };
  });
  return { area, chapter, memory, rows, tailoring: lessons[1].paragraphs[1] };
});
const all = areas.flatMap((a) => a.rows);
const line = 'border-b border-slate-200 dark:border-slate-700 py-3';
const link = 'text-indigo-700 dark:text-indigo-300 font-medium py-1.5 hover:underline cursor-pointer';
const hint = 'text-xs leading-5 text-slate-500 dark:text-slate-400';
const plain = (s: string) => s.replace(/[【】]/g, '');

export function ReviewHub({
  close,
  openLesson,
}: {
  close: () => void;
  openLesson: (c: number, i: number) => void;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const [topic, setTopic] = useState(-1);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  useEffect(() => {
    const dialog = modal.current!;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = old;
    };
  }, []);
  function navigate(i: number) {
    setQuery('');
    setCategory('');
    setTopic(i);
    scroll.current?.scrollTo(0, 0);
  }
  const match = (...values: string[]) => values.join(' ').toLowerCase().includes(query.trim().toLowerCase());
  function jump(ref: string, title?: string) {
    const [c, s] = ref.split('.').map(Number);
    return (
      <button
        className={link}
        onClick={() => {
          close();
          openLesson(c, s - 1);
        }}
      >
        {title ?? ref + ' ↗'}
      </button>
    );
  }
  const options =
    topic === 3
      ? [...new Set(reviewTools.map((t) => t[0]))]
      : topic === 4
        ? [...new Set(all.map((r) => r.when))]
        : topic === 2
          ? areas.map((a) => a.area)
          : topic === 8
            ? ['过程名称', '术语缩写']
            : [];
  function content() {
    const matchingAreas = areas.filter((a) =>
      topic === 5
        ? match(a.memory.area, ...(a.tailoring.bullets ?? []))
        : match(
            a.memory.area,
            topic === 1 ? a.memory.mnemonic : '',
            ...a.rows.flatMap((r) => [r.name, r.group, r.ref]),
          ),
    );
    if ([0, 1, 5].includes(topic) && !matchingAreas.length) return null;
    if (topic === 7 && ![...levels, ...fiveSteps].some((row) => match(...row))) return null;
    switch (topic) {
      case 0:
        return (
          <div className="overflow-auto">
            <table className="min-w-[620px] w-full text-sm text-left">
              <caption className={hint + ' pb-3 text-left'}>
                横向滑动查看五组，点击过程名称进入课程。
              </caption>
              <thead>
                <tr>
                  <th>领域</th>
                  {groups.map((g) => (
                    <th className="p-2" key={g}>
                      {g} · {all.filter((r) => r.group === g).length}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matchingAreas.map((a) => (
                  <tr className={line} key={a.area}>
                    <th className="sticky left-0 bg-white dark:bg-slate-900 pr-2 whitespace-nowrap">
                      {a.area} {a.rows.length}
                    </th>
                    {groups.map((g) => (
                      <td className="p-2 align-top" key={g}>
                        {a.rows
                          .filter((r) => r.group === g)
                          .map((r) => (
                            <div key={r.id} className="mb-1 text-left [&_button]:text-left">
                              {jump(r.ref, r.name)}
                            </div>
                          ))}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case 1:
        return (
          <>
            <p className={hint}>按启动、规划、执行、监控、收尾回忆数量，再按领域背顺序。</p>
            <details className={line}>
              <summary>五大过程组 · 先写出各组过程数</summary>
              <p className="mt-2 font-bold">
                {groups.map((g) => g + ' ' + all.filter((r) => r.group === g).length).join('　')}
              </p>
            </details>
            {matchingAreas.map((a) => (
              <details className={line} key={a.area}>
                <summary>
                  {a.area} · {a.rows.length} 个　{a.memory.mnemonic}
                </summary>
                {a.rows.map((r) => (
                  <p key={r.id} className="mt-2">
                    <span className={hint}>{r.group}　</span>
                    {jump(r.ref, r.name)}
                  </p>
                ))}
              </details>
            ))}
          </>
        );
      case 2:
        return areas
          .filter((a) => !category || a.area === category)
          .map((a) => {
            const rows = a.rows.filter((r) =>
              match(a.area, r.ref, r.name, r.group, ...r.lesson.paragraphs.flatMap((p) => p.bullets ?? [])),
            );
            if (!rows.length) return null;
            return (
              <section key={a.area} className="mt-4">
                <h3 className="font-bold">{a.memory.area}</h3>
                <details className={line}>
                  <summary className={link}>
                    查看过程总表
                    {a.chapter === 12 ? '（含关系图）' : ''}
                  </summary>
                  <BookFigures location={a.chapter + '.2.1'} />
                </details>
                {rows.map((r) => (
                  <details className={line} key={r.id}>
                    <summary>
                      {r.ref}　{r.name} · {r.group}
                    </summary>
                    {r.lesson.paragraphs.map((p) => (
                      <div key={p.heading} className="pt-3">
                        <b className="text-indigo-600 dark:text-indigo-300">
                          {p.heading.split(' ').slice(1).join(' ')}
                        </b>
                        <ul className="list-disc pl-5 space-y-1">
                          {p.bullets?.map((s, i) => <li key={i}>{plain(s.trim().replace(/^•\s*/, ''))}</li>)}
                        </ul>
                      </div>
                    ))}
                    {jump(r.ref, '回到课程')}
                  </details>
                ))}
              </section>
            );
          });
      case 3:
        return reviewTools
          .filter(([g, name, ref, meaning]) => (!category || category === g) && match(g, name, ref, meaning))
          .map(([g, name, ref, meaning]) => (
            <article className={line} key={name}>
              <span className="float-right ml-3">{jump(ref)}</span>
              <b>{name}</b> <span className={hint}>{g}</span>
              <p>{meaning}。</p>
            </article>
          ));
      case 4:
        return all
          .filter((r) => (!category || r.when === category) && match(r.ref, r.name, r.area, r.when, r.note))
          .map((r) => (
            <article className={line} key={r.id}>
              {jump(r.ref, r.name)} <span className="ml-1 font-medium">{r.when}</span>
              {r.note && <p>{r.note}</p>}
              <small className={hint}>
                {r.group}过程组
              </small>
            </article>
          ));
      case 5:
        return matchingAreas.map((a) => (
          <details className={line} key={a.area}>
            <summary>{a.memory.area} · 裁剪考虑因素</summary>
            <ul className="list-disc pl-5 py-2 space-y-1">
              {a.tailoring.bullets?.map((s) => <li key={s}>{plain(s)}</li>)}
            </ul>
            {jump(a.chapter + '.2', '回到课程 ' + a.chapter + '.2')}
          </details>
        ));
      case 6:
        return distinctions
          .filter((d) => match(...d))
          .map(([title, ref, text]) => (
            <article className={line} key={title}>
              <span className="float-right ml-3">{jump(ref)}</span>
              <b>{title}</b>
              <p>{text}</p>
            </article>
          ));
      case 7:
        return [levels, fiveSteps].map((table, i) => (
          <section className="mt-4" key={i}>
            <h3 className="font-bold">{i ? '安全等级与六西格玛阶段' : '七种成熟度模型'}</h3>
            <p className={hint}>
              {i
                ? '等保按受损对象和危害程度判级。DMAIC用于改进，DMADV用于设计，两者均为阶段顺序。'
                : '横向滑动看五级，纵向比较同一列。点击模型名回到原课。'}
            </p>
            <div className="overflow-auto">
              <table className="min-w-[600px] text-left w-full">
                <thead>
                  <tr>
                    <th>类别</th>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <th className="p-2" key={n}>
                        {i ? n : n + '级'}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table
                    .filter((row) => match(...row))
                    .map((row) => (
                      <tr className={line} key={row[0]}>
                        <th className="sticky left-0 w-28 bg-white dark:bg-slate-900 text-left [&_button]:text-left">
                          {jump(row[6], row[0])}
                        </th>
                        {row.slice(1, 6).map((cell, j) => (
                          <td key={j} className="p-2 align-top">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        ));
      case 8:
        return (
          <>
            {category !== '过程名称' &&
              terms
                .filter((t) => match(...t))
                .map(([abbr, en, cn]) => (
                  <div className={line} key={abbr}>
                    <b>
                      {abbr}　{cn}
                    </b>
                    <p lang="en">{en}</p>
                  </div>
                ))}
            {category !== '术语缩写' &&
              all
                .filter((r) => match(r.name, r.group, r.area, processEnglish[r.id]))
                .map((r) => (
                  <div className={line} key={r.id}>
                    {jump(r.ref, r.name)} · {r.group}
                    <p lang="en">{processEnglish[r.id]}</p>
                  </div>
                ))}
          </>
        );
    }
  }
  return (
    <dialog
      ref={modal}
      aria-label="专项复习"
      onCancel={close}
      className="m-auto rounded-2xl w-[94vw] max-w-[94vw] sm:max-w-3xl h-[min(90dvh,780px)] p-0 overflow-hidden bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100 backdrop:bg-slate-950/50 shadow-2xl"
    >
      <div className="flex flex-col h-[min(90dvh,780px)]">
        <header className="border-b border-slate-200 dark:border-slate-700 p-3 sm:p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            {topic >= 0 && (
              <button onClick={() => navigate(-1)} aria-label="返回专项列表" className={`${link} p-1.5 rounded-lg`}>
                <ArrowLeft size={20} />
              </button>
            )}
            <h2 className="text-base sm:text-lg font-bold flex-1 min-w-0 truncate">{topics[topic]?.[0] ?? '专项复习'}</h2>
            <button aria-label="关闭专项复习" className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0" onClick={close}>
              <X size={20} />
            </button>
          </div>
          {topic >= 0 && (
            <div className="flex gap-2 items-center text-sm">
              <label className="flex flex-1 min-w-0 items-center gap-2 border border-slate-300 dark:border-slate-600 rounded-lg px-2">
                <Search size={16} />
                <input
                  type="search"
                  className="min-w-0 flex-1 py-2 bg-transparent text-base"
                  placeholder="搜索本专项"
                  aria-label="搜索本专项"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    scroll.current?.scrollTo(0, 0);
                  }}
                />
              </label>
              {!!options.length && (
                <select
                  aria-label="专项分类"
                  className="max-w-[46%] rounded-lg p-2 bg-slate-100 dark:bg-slate-800"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    scroll.current?.scrollTo(0, 0);
                  }}
                >
                  <option value="">全部分类</option>
                  {options.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              )}
            </div>
          )}
        </header>
        <div
          ref={scroll}
          key={topic}
          className="flex-1 min-h-0 p-3 sm:p-4 overflow-y-auto overscroll-contain text-sm leading-6 [overflow-wrap:anywhere] [&_summary]:cursor-pointer"
        >
          {topic < 0 ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {topics.map(([title, desc], i) => (
                <button
                  className="cursor-pointer flex text-left items-center gap-3 px-3 py-2 sm:py-3 border rounded-xl border-slate-200 dark:border-slate-700 hover:border-indigo-500"
                  key={title}
                  onClick={() => navigate(i)}
                >
                  <span className="text-indigo-500 font-bold tabular-nums">0{i + 1}</span>
                  <span className="flex-1">
                    <strong>{title}</strong>
                    <span className={'block ' + hint}>{desc}</span>
                  </span>
                  <ChevronRight size={16} />
                </button>
              ))}
            </div>
          ) : (
            <>
              {topic === 2 && (
                <p className={hint}>展开领域总表查完整条目，展开单个过程看课程要点。可按文件名或工具名反查。</p>
              )}
              {topic === 3 && (
                <p className={hint}>按复习用途分组。右侧编号可跳至相关课程，同一工具可能用于多个过程。</p>
              )}
              {topic === 4 && (
                <p className={hint}>规划节点与后续更新分开看，留意定量分析的采用条件。</p>
              )}
              <div className="empty:hidden peer">{content()}</div>
              <p className="hidden peer-empty:block">没有匹配内容，请更换关键词或分类。</p>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
