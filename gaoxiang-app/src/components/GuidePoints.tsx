import { Fragment } from 'react';
import type { GuidePoint } from '../types';
import { BookFigures } from './BookFigures';
import { renderStars } from '../data/sectionImportance';

function Exam({ value }: { value?: string }) {
  if (!value) return null;
  return <span className="block text-xs font-medium text-amber-800 dark:text-amber-300">一本通标注 · {value}</span>;
}

export function GuidePoints({ points, location }: { points: GuidePoint[]; location?: string }) {
  let groupStart = 0;
  return (
    <div className="space-y-5 text-[15px] leading-7">
      {location && <BookFigures location={location} afterBullet={0} />}
      {points.map((p, i) => {
        if (p.group) groupStart = i;
        return (
          <Fragment key={p.title}>
            {p.group && <h4 className="font-bold text-indigo-700 dark:text-indigo-300">{p.group}</h4>}
            <div className="space-y-2" data-guide={p.guide}>
              <p className="font-semibold">
                <span className="mr-2 text-indigo-700 dark:text-indigo-300">
                  {p.supplement ? '教材补充' : (i - groupStart + 1) + '.'}
                </span>
                {p.title}
                {p.stars && <span className="ml-2 text-xs text-amber-700 dark:text-amber-300">{renderStars(p.stars)}</span>}
              </p>
              <Exam value={p.exam} />
              <p>{p.text.split(/【([^】]+)】/g).map((s, j) => j % 2 ? <strong key={j}>{s}</strong> : s)}</p>
              {p.formula && (
                <div className="rounded-md bg-indigo-50 px-3 py-2 dark:bg-indigo-950">
                  <p className="text-center text-lg font-serif">{p.formula}</p>
                  <p className="text-sm">{p.note}</p>
                </div>
              )}
              {p.rows && (
                <table className="w-full table-fixed text-left text-sm leading-6">
                  <caption className="sr-only">{p.title}</caption>
                  <tbody>
                    {p.rows.map(([name, detail, exam]) => (
                      <tr key={name} className="border-y border-slate-200 align-top dark:border-slate-700">
                        <th scope="row" className="w-[30%] bg-slate-50 p-2 font-medium dark:bg-slate-800">{name}</th>
                        <td className="p-2">{detail}<Exam value={exam} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {p.memory && <p className="text-sm text-indigo-700 dark:text-indigo-300"><b>口诀</b>　{p.memory}</p>}
              {location && <BookFigures location={location} afterBullet={i + 1} />}
            </div>
          </Fragment>
        );
      })}
      {location && <BookFigures location={location} />}
    </div>
  );
}
