import {store as localStorage} from '../account/store';
import {read} from "../study";
import { formulaTerms } from '../data/formulaTerms';
import { Fragment } from 'react';
import type { GuidePoint } from '../types';
import { BookFigures } from './BookFigures';
import { renderStars } from '../data/sectionImportance';

export function GuidePoints({ points, location }: { points: GuidePoint[]; location?: string }) {

  let groupStart = 0;
  return (
    <div className="space-y-5 text-[15px] leading-7">
      {location && <BookFigures location={location} afterBullet={0} />}
      {points.map((p, i) => {
        if (p.group) groupStart = i;
        const id = p.pointId;
        const terms = id && formulaTerms[id];
        return (
          <Fragment key={id}>
            {p.group && <h4 className="font-bold text-indigo-700 dark:text-indigo-300">{p.group}</h4>}
            <div id={id} className="space-y-2 scroll-mt-20" data-guide={p.guide}>
              <p className="font-semibold">
                <span className="mr-2 text-indigo-700 dark:text-indigo-300">
                  {i - groupStart + 1}.
                </span>
                {p.title}
                {id && <select aria-label={p.title+" 自评"} className="ml-2 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-1 py-0.5 text-xs font-normal text-slate-700 dark:text-slate-200" key={id} defaultValue={read<Record<string,string>>("gx-mastery",{})[id]||""} onChange={e=>{const next=read<Record<string,string>>("gx-mastery",{});if(e.target.value)next[id]=e.target.value;else delete next[id];try{localStorage.setItem("gx-mastery",JSON.stringify(next))}catch{e.target.value=read<Record<string,string>>("gx-mastery",{})[id]||"";alert("未能保存考点评价")}}}><option value="">自评</option><option value="review">待复习</option><option value="known">已掌握</option></select>}
                {p.stars && <span className="ml-2 text-xs text-amber-700 dark:text-amber-300">{renderStars(p.stars)}</span>}
              </p>
              {p.text.split(/\n+/).map((line, n) => (
                <p key={n} className="indent-[2em] leading-8 [overflow-wrap:anywhere]">
                  {line.trim().split(/【([^】]+)】/g).map((s, j) => j % 2 ? <strong key={j}>{s}</strong> : s)}
                </p>
              ))}
              {(p.formula || terms) && (
                <aside aria-label="公式说明" className="space-y-2 rounded-xl bg-indigo-50/80 p-3 text-sm leading-6 [overflow-wrap:anywhere] dark:bg-indigo-950/70">
                  {p.formula && p.formula.split(/(?<=，)/).map(line => (
                    <p key={line} className="text-center text-base font-semibold text-indigo-900 dark:text-indigo-100">{line}</p>
                  ))}
                  {terms && (
                    <dl className="grid grid-cols-[fit-content(35%)_minmax(0,1fr)] items-baseline gap-x-3 gap-y-1">
                      {Object.entries(terms).map(([symbol, meaning]) => (
                        <div key={symbol} className="contents">
                          <dt className="font-bold text-indigo-700 dark:text-indigo-300">{symbol}</dt>
                          <dd>{meaning}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {p.note && <p className="border-t border-indigo-200 pt-2 dark:border-indigo-800"><strong>例</strong>　{p.note.replace(/^例如/, '')}</p>}
                </aside>
              )}
              {p.rows && (
                <table className="w-full table-fixed text-left text-sm leading-6">
                  <caption className="sr-only">{p.title}</caption>
                  <tbody>
                    {p.rows.map(([name, detail]) => (
                      <tr key={name} className="border-y border-slate-200 align-top dark:border-slate-700">
                        <th scope="row" className="w-[30%] bg-slate-50 p-2 font-medium dark:bg-slate-800 [overflow-wrap:anywhere]">{name}</th>
                        <td className="p-2 [overflow-wrap:anywhere]">{detail}</td>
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
