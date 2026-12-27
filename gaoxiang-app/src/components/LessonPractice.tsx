import {answerNotes} from '../data/reviewedAnswers';
import {useState} from 'react';
import type {QuizQuestion} from '../types';

export function QuestionImage({q,solution=false}:{q:QuizQuestion;solution?:boolean}){
  const [large,zoom]=useState(false);
  const [error,setError]=useState('');
  const [naturalW,setNaturalW]=useState(0);

  // 文字纠错优先：已有核准文字解析的题直接展示纠错文本，不再显示原解析截图。
  if(solution && answerNotes[q.id]){
    return (
      <div data-answer-source="notes" className="my-2 rounded-xl border border-indigo-100 bg-white p-3 sm:p-4 text-sm sm:text-[15px] leading-7 text-slate-800">
        <span className="mb-2 inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">精校文字解析</span>
        <p className="whitespace-pre-line leading-7">{answerNotes[q.id]}</p>
      </div>
    );
  }

  const url='./practice/'+q.image+(solution?'a':'')+'.webp?v=53';
  const widePx=Math.max(naturalW||0,860);
  return (
    <div className="my-3 space-y-2" data-question-image={solution?'solution':'stem'}>
      {q.blank && !solution && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-md bg-indigo-600 px-2 py-1 font-bold text-white">请作答第 {q.blank} 空</span>
          <span className="text-slate-500">双空题共用题干材料，两空分别作答、分别判分</span>
        </div>
      )}
      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
        <span>{solution?'解析图（白底展示，可放大核对推导细节）':'题图（点击图或右侧按钮可放大阅读宽图与表格）'}</span>
        <button type="button" aria-label={large?'恢复大小':'放大阅读'} onClick={()=>zoom(v=>!v)}
          className="shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-semibold text-indigo-700 hover:bg-indigo-50">
          {large?'恢复适应宽度':'放大阅读'}
        </button>
      </div>
      {error===url?(
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-center text-xs text-amber-800">
          <p className="mb-2">图片未加载成功，请检查网络后重试</p>
          <button type="button" onClick={()=>setError('')} className="cursor-pointer rounded-lg bg-amber-600 px-3 py-2 font-bold text-white">重新加载图片</button>
        </div>
      ):(
        <div className={`overflow-x-auto rounded-xl border border-slate-200 bg-white ${large?'ring-2 ring-indigo-200':''}`}>
          <button type="button" aria-label={large?'点击大图恢复适应宽度':'点击题图放大细节'} onClick={()=>zoom(v=>!v)}
            className="block w-full text-left cursor-zoom-in">
            <img key={url} src={url} alt={q.stem+(solution?' 解析':' 题干与选项')} loading="lazy" decoding="async"
              onLoad={e=>setNaturalW(e.currentTarget.naturalWidth||0)} onError={()=>setError(url)}
              className={large?'block h-auto max-w-none':'block h-auto w-full max-w-full'}
              style={large?{width:`${widePx}px`}:undefined}/>
          </button>
        </div>
      )}
      {large && <p className="text-[11px] text-slate-500">已放大显示：可在图框内左右滑动查看全图，点击“恢复适应宽度”或图片本身即可还原。</p>}
    </div>
  );
}

export function LessonPractice({items,record,chapter,open}:{items:QuizQuestion[];record:(id:string,i:number,ok:boolean)=>void;chapter:number;open?:()=>void}){
  const [index,jump]=useState(0);
  const [answers,save]=useState<Record<string,number>>({});
  const q=items[index];
  if(!q)return <div className="my-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800/50">{chapter===21?'本章暂无配套题。':open?<button className="cursor-pointer font-semibold text-indigo-600 hover:underline" onClick={open}>本节未单独设题，进入本章练习 →</button>:'暂无配套题'}</div>;
  const choice=answers[q.id];
  const done=choice!==undefined;
  const correct=items.filter(v=>answers[v.id]===v.answer).length;
  const answeredCount=items.filter(v=>answers[v.id]!==undefined).length;
  return (
    <section className="my-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 text-sm shadow-xs space-y-4" aria-label={open?'本节习题':'本章习题'}>
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <b className="text-base">{open?'本节习题':'本章习题'} · {index+1}/{items.length}</b>
        {q.source&&<span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">{q.source}</span>}
        {done&&<span className={`rounded-md px-2 py-0.5 text-xs font-bold ${choice===q.answer?'bg-emerald-100 text-emerald-700':'bg-rose-100 text-rose-700'}`}>{choice===q.answer?'本轮已答对':'本轮已答错'}</span>}
        <select aria-label="跳至习题" className="ml-auto rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer" value={index} onChange={e=>jump(Number(e.target.value))}>
          {items.map((v,i)=><option key={v.id} value={i}>{i+1} {answers[v.id]===undefined?'未答':answers[v.id]===v.answer?'✓ 答对':'× 答错'}</option>)}
        </select>
      </div>

      <QuestionImage key={q.id} q={q}/>

      <div className="grid grid-cols-4 gap-2 sm:gap-3" role="group" aria-label="选项作答区">
        {q.options.map((option,i)=>{
          const isRight=i===q.answer;
          const isChoice=choice===i;
          const cls=done
            ? isRight?'border-emerald-600 bg-emerald-600 text-white'
              : isChoice?'border-rose-600 bg-rose-600 text-white'
              :'border-slate-200 bg-slate-50 text-slate-400'
            :'border-slate-300 bg-slate-50 text-slate-800 hover:border-indigo-400 hover:bg-indigo-50 cursor-pointer';
          return (
            <button key={option} type="button" disabled={done} aria-pressed={isChoice}
              className={`flex min-h-12 items-center justify-center rounded-xl border-2 py-2.5 transition ${cls} ${done?'disabled:cursor-default':''}`}
              onClick={()=>{save({...answers,[q.id]:i});record(q.id,i,i===q.answer)}}>
              <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${!done ? 'bg-white text-slate-800 border border-slate-300' : (isRight || isChoice ? 'bg-white/20 text-white' : '')}`}>{option}</span>
            </button>
          );
        })}
      </div>

      {done&&(
        <div className={`rounded-xl border p-3 sm:p-4 space-y-2 ${choice===q.answer?'border-emerald-200 bg-emerald-50/40':'border-rose-200 bg-rose-50/40'}`}>
          <div role="status" aria-live="polite" className="flex flex-wrap items-center justify-between gap-2">
            <b className={choice===q.answer?'text-emerald-700':'text-rose-700'}>{choice===q.answer?'答对了 · 正确答案':'答错了 · 正确答案'} {q.options[q.answer]}</b>
          </div>
          <details key={q.id} open className="rounded-lg">
            <summary className="cursor-pointer select-none text-xs font-semibold text-indigo-700 py-1">解析详情（点击折叠 / 展开）</summary>
            <QuestionImage solution q={q}/>
          </details>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <button type="button" disabled={!index} className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-semibold text-slate-700 disabled:cursor-default disabled:opacity-40" onClick={()=>jump(index-1)}>上一题</button>
        <span className="text-xs font-semibold text-slate-600">答对 {correct} / 已答 {answeredCount}</span>
        {index<items.length-1
          ? <button type="button" className="cursor-pointer rounded-lg bg-indigo-600 px-3.5 py-2 font-semibold text-white hover:bg-indigo-700" onClick={()=>jump(index+1)}>下一题</button>
          : <button type="button" className="cursor-pointer rounded-lg border border-indigo-300 bg-indigo-50 px-3.5 py-2 font-semibold text-indigo-700" onClick={()=>{save({});jump(0)}}>重新练习</button>}
      </div>
    </section>
  );
}
