import React, { useState } from 'react';
import { comparisonsFor, type Comparison } from '../data/comparisons';
import type { ChapterLessonSection } from '../types';

// Keep the diagram and the comparison in sync when the reader changes either side.
function Visual({ title, indices, rows }: { title: string; indices: number[]; rows: string[][] }) {
  if (title === '云服务模式') {
    const layers = ['应用程序', '运行环境', '操作系统', '基础设施'];
    return (
      <figure className="rounded-lg bg-slate-50 dark:bg-slate-800 p-3 text-xs">
        <figcaption className="mb-2">典型运维分工 · 用户仍需管理自己的数据和权限</figcaption>
        <div
          className="grid gap-1 text-center"
          style={{ gridTemplateColumns: 'auto repeat(' + indices.length + ', minmax(0, 1fr))' }}
        >
          <span />
          {indices.map((i) => (
            <b key={i}>{rows[i][0].split(' ')[0]}</b>
          ))}
          {layers.map((name, k) => (
            <React.Fragment key={name}>
              <span className="py-2 text-left">{name}</span>
              {indices.map((i) => {
                const user = k < [3, 1, 0][i];
                return (
                  <span
                    key={i}
                    className={
                      'rounded py-2 ' + (user ? 'bg-indigo-100 text-indigo-900' : 'bg-teal-100 text-teal-900')
                    }
                  >
                    {user ? '用户' : '云厂商'}
                  </span>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </figure>
    );
  }
  if (title === '备份方式' || title === '开发方法') {
    const backup = title === '备份方式';
    const steps = backup
      ? [['周三全备'], ['周日全备', '周一增量', '周二增量', '周三增量'], ['周日全备', '周三差异']]
      : [
          ['确定规格', '开发与测试', '整体验收'],
          ['挂号原型', '挂号改版', '挂号定稿'],
          ['上线挂号', '增加缴费', '增加退费'],
          ['试点上线', '用户反馈', '调整下一轮'],
          ['机房按计划建设', '患者端多轮试用'],
        ];
    return (
      <figure className="rounded-lg bg-slate-50 dark:bg-slate-800 p-3 text-xs space-y-3">
        <figcaption>{backup ? '恢复周三数据 · 按箭头顺序还原' : '挂号系统示例 · 看每一轮改变了什么'}</figcaption>
        {indices.map((i) => (
          <div key={i} className="flex items-center gap-2">
            <b className="shrink-0">{rows[i][0]}</b>
            <div className="flex flex-wrap gap-y-1">
              {steps[i].map((s, j) => (
                <span key={s}>
                  {!!j && <span className="px-1">{!backup && i === 4 ? '＋' : '→'}</span>}
                  <span className="inline-block bg-indigo-100 text-indigo-900 p-1 rounded">{s}</span>
                </span>
              ))}
            </div>
          </div>
        ))}
      </figure>
    );
  }
  return null;
}

function Compare({ data }: { data: Comparison }) {
  const { title, headers, rows, hint } = data;
  const [pair, setPair] = useState(false);
  const [left, setLeft] = useState(0);
  const [right, setRight] = useState(1);
  const names = rows.map((row) =>
    rows.filter((r) => r[0] === row[0]).length > 1 ? row.slice(0, 2).join(' · ') : row[0],
  );
  const selector = (side: 0 | 1) => (
    <select
      aria-label={side ? '右侧概念' : '左侧概念'}
      className="min-w-0 rounded-lg border border-indigo-300 bg-white dark:bg-slate-900 px-2 py-2 text-sm"
      value={side ? right : left}
      onChange={(e) => {
        const value = Number(e.target.value);
        if (side) {
          if (value === left) setLeft(right);
          setRight(value);
        } else {
          if (value === right) setRight(left);
          setLeft(value);
        }
      }}
    >
      {names.map((n, i) => (
        <option key={i} value={i}>
          {n}
        </option>
      ))}
    </select>
  );
  const cell = (s: string) => s.split(/【([^】]+)】/g).map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : t));
  return (
    <div className="space-y-3 text-sm leading-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-bold text-indigo-800 dark:text-indigo-200">{title}</h4>
        {rows.length > 2 && (
          <button
            className="rounded-lg border border-indigo-300 px-3 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300"
            aria-pressed={pair}
            onClick={() => setPair(!pair)}
          >
            {pair ? '查看全部' : '两两对比'}
          </button>
        )}
      </div>
      {hint && <p className="text-slate-600 dark:text-slate-300">{hint}</p>}
      {pair && (
        <div className="grid grid-cols-2 gap-2">
          {selector(0)}
          {selector(1)}
        </div>
      )}
      <Visual title={title} indices={pair ? [left, right] : rows.map((_, i) => i)} rows={rows} />
      {pair || rows.length === 2 ? (
        <table className="w-full table-fixed text-left">
          <thead>
            <tr>
              <th className="w-[23%] p-1 text-xs">{headers[0]}</th>
              {[left, right].map((i) => (
                <th
                  key={i}
                  scope="col"
                  className="bg-indigo-50 text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200 p-2"
                >
                  {cell(rows[i][0])}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {headers.slice(1).map((h, i) => (
              <tr key={i} className="border-b border-slate-200 dark:border-slate-700 align-top">
                <th scope="row" className="p-1 pt-2 text-xs leading-5">
                  {h}
                </th>
                {[left, right].map((k) => (
                  <td key={k} className="p-2 border-l border-slate-200 dark:border-slate-700">
                    {cell(rows[k][i + 1])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left max-sm:block">
            <thead className="max-sm:sr-only bg-slate-100 dark:bg-slate-800">
              <tr>
                {headers.map((h, i) => (
                  <th scope="col" key={i} className="p-3 text-xs">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {rows.map((row, i) => (
                <tr key={i} className="max-sm:block align-top border-t border-slate-200 dark:border-slate-700">
                  <th
                    scope="row"
                    className="max-sm:block bg-indigo-50 dark:bg-indigo-950 text-indigo-900 dark:text-indigo-200 px-3 py-2 sm:min-w-24"
                  >
                    {cell(row[0])}
                  </th>
                  {row.slice(1).map((v, j) => (
                    <td
                      key={j}
                      className="max-sm:grid max-sm:grid-cols-[30%_1fr] gap-2 px-3 py-1.5 sm:py-2 sm:min-w-28"
                    >
                      <span
                        aria-hidden="true"
                        className="sm:hidden text-xs leading-6 text-slate-500 dark:text-slate-400"
                      >
                        {headers[j + 1]}
                      </span>
                      <span>{cell(v)}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function ConceptTable({ lesson }: { lesson: ChapterLessonSection }) {
  const groups = comparisonsFor(lesson);
  const [current, select] = useState(0);
  if (!groups.length) return null;
  return (
    <div className="space-y-3 border-t border-slate-200 dark:border-slate-700 pt-4">
      {groups.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {groups.map(({ title }, i) => (
            <button
              key={i}
              aria-pressed={current === i}
              onClick={() => select(i)}
              className={
                'text-xs px-3 py-2 rounded-lg ' +
                (i === current ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800')
              }
            >
              {title}
            </button>
          ))}
        </div>
      )}
      <Compare key={current} data={groups[current]} />
    </div>
  );
}
