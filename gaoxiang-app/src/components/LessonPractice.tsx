import {answerNotes} from '../data/reviewedAnswers';
import {useState, useLayoutEffect, useRef} from 'react';
import type {QuizQuestion} from '../types';

// Scroll only after a user action, never on opening a lesson or changing filters.
export function useQuestionNavigation(id?:string) {
  const stem = useRef<HTMLDivElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const request = useRef<'stem'|'result'|null>(null);
  useLayoutEffect(()=>{
    const action = request.current;
    request.current = null;
    if(action==='stem') stem.current?.scrollIntoView({behavior:'instant'});
    if(action==='result' && result.current) {
      const {top,bottom} = result.current.getBoundingClientRect();
      const visible = innerHeight - (innerWidth<768 ? 88 : 16);
      if(top<72 || Math.min(bottom,top+240)>visible) {
        window.scrollBy({top:top-Math.max(80,visible*0.34),behavior:'instant'});
      }
    }
  });
  const timer = useRef<number | undefined>(undefined);
  useLayoutEffect(()=>()=>clearTimeout(timer.current),[id]);
  return {stem,result,request,timer};
}

// Measure only blank edge columns. Never rewrite or resample the displayed image.
function fitQuestion(img:HTMLImageElement) {
  if (!window.matchMedia('(max-width: 639px)').matches) return;
  const w=img.naturalWidth, h=img.naturalHeight;
  if(!w || !h || w*h>4000000) return;
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  const ctx=canvas.getContext('2d');
  if(!ctx) return;
  try {
    ctx.drawImage(img,0,0);
    const pixels=ctx.getImageData(0,0,w,h).data;
    let left=w, right=0;
    for(let y=0;y<h;y++){
      const ink=(x:number)=>{
        const i=(y*w+x)*4;
        return Math.min(pixels[i],pixels[i+1],pixels[i+2])<248;
      };
      for(let x=0;x<left;x++) if(ink(x)){ left=x; break; }
      for(let x=w-1;x>=right;x--) if(ink(x)){ right=x+1; break; }
      if(right-left>=w*0.95) return;
    }
    if(right<=left) return;
    // Leave a safety margin, centering short material within the capped zoom.
    const start=Math.max(0,left-16), end=Math.min(w,right+16);
    const visible=Math.max(w*0.6,end-start);
    const offset=Math.max(0,Math.min(w-visible,(start+end-visible)/2));
    img.style.setProperty('--fit-width',100*w/visible+'%');
    img.style.setProperty('--fit-left',-100*offset/visible+'%');
  } catch {
    // Fall back to the full frame if browser privacy settings block canvas reads.
  }
}

export function QuestionImage({q,solution=false}:{q:QuizQuestion;solution?:boolean}){
  const [large,zoom]=useState(false);
  const [medium,setMedium]=useState(false);
  const [error,setError]=useState('');
  const [naturalW,setNaturalW]=useState(0);

  // 文字纠错优先：已有核准文字解析的题直接展示纠错文本，不再显示原解析截图。
  if(solution && answerNotes[q.id]){
    return (
      <div data-answer-source="notes" className="my-2 rounded-xl border border-indigo-100 dark:border-indigo-800 bg-white dark:bg-slate-900 p-3 sm:p-4 text-sm sm:text-[15px] leading-7 text-slate-800 dark:text-slate-100">
        <span className="mb-2 inline-block rounded-full bg-indigo-50 dark:bg-indigo-950 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">精校文字解析</span>
        <p className="whitespace-pre-line leading-7">{answerNotes[q.id]}</p>
      </div>
    );
  }

  const url='./practice/'+q.image+(solution?'a':'')+'.webp?v=53';
  const widePx=Math.max(naturalW||0,860);
  return (
    <div className="mb-2" data-question-image={solution?'solution':'stem'}>
      {q.blank && !solution && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-md bg-indigo-600 px-2 py-1 font-bold text-white">请作答第 {q.blank} 空</span>
          <span className="text-slate-600 dark:text-slate-300">双空题共用题干材料，两空分别作答、分别判分</span>
        </div>
      )}
      <div className="image-tools flex items-center justify-end gap-1 text-xs font-medium text-indigo-700 dark:text-indigo-200">
        <button type="button" aria-pressed={medium} onClick={()=>{zoom(false);setMedium(v=>!v)}}
          className="sm:hidden rounded-md px-2 aria-pressed:bg-indigo-50 dark:aria-pressed:bg-indigo-950">
          {medium?'适应宽度':'1.5×'}
        </button>
        <button type="button" aria-label={large?'恢复大小':'放大阅读'} onClick={()=>{setMedium(false);zoom(v=>!v)}}
          className="px-2.5 py-1 min-h-8 font-semibold text-indigo-700 dark:text-indigo-200 rounded-md hover:bg-indigo-50 dark:hover:bg-slate-700">
          {large?'还原':'放大'}
        </button>
      </div>
      {error===url?(
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-center text-xs text-amber-800">
          <p className="mb-2">图片未加载成功，请检查网络后重试</p>
          <button type="button" onClick={()=>setError('')} className="cursor-pointer rounded-lg bg-amber-700 px-3 py-2 font-bold text-white">重新加载图片</button>
        </div>
      ):(
        <div className={`overflow-x-auto rounded-xl border border-slate-200 bg-white ${large?'ring-2 ring-indigo-200':''}`}>
          <button type="button" aria-label={large?'点击大图恢复适应宽度':'点击题图放大细节'} onClick={()=>{setMedium(false);zoom(v=>!v)}}
            className="question-frame block w-full text-left cursor-zoom-in" data-size={large?'original':medium?'medium':'fit'}>
            <img key={url} src={url} alt={q.stem+(solution?' 解析':' 题干与选项')} loading="lazy" decoding="async"
              onLoad={e=>{setNaturalW(e.currentTarget.naturalWidth||0);fitQuestion(e.currentTarget)}} onError={()=>setError(url)}
              className={large?'block h-auto max-w-none':'block h-auto w-full max-w-full'}
              style={large?{width:`${widePx}px`}:undefined}/>
          </button>
        </div>
      )}
      {medium && <p className="sm:hidden text-xs">左右滑动查看，点「适应宽度」还原。</p>}
      {large && <p className="text-[11px] text-slate-600 dark:text-slate-300">左右滑动查看，点图片还原。</p>}
    </div>
  );
}

export function LessonPractice({items,record,chapter,open}:{items:QuizQuestion[];record:(id:string,i:number,ok:boolean)=>void;chapter:number;open?:()=>void}){
  const [index,setIndex]=useState(0);
  const [answers,save]=useState<Record<string,number>>({});
  const q=items[index];
  const nav=useQuestionNavigation(q?.id);
  const jump=(next:number)=>{nav.request.current='stem';setIndex(next)};
  if(!q)return <div className="my-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300">{chapter===21?'本章暂无配套题。':open?<button className="cursor-pointer font-semibold text-indigo-600 dark:text-indigo-300 hover:underline" onClick={open}>本节未单独设题，进入本章练习 →</button>:'暂无配套题'}</div>;
  const choice=answers[q.id];
  const done=choice!==undefined;
  const correct=items.filter(v=>answers[v.id]===v.answer).length;
  const answeredCount=items.filter(v=>answers[v.id]!==undefined).length;
  return (
    <section className="my-6 rounded-2xl border border-slate-200 bg-white text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 p-2.5 sm:p-5 text-sm shadow-xs space-y-4" aria-label={open?'本节习题':'本章习题'}>
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <b className="text-base text-slate-800 dark:text-slate-100">{open?'本节习题':'本章习题'} · {index+1}/{items.length}</b>
        {q.source&&<span className="rounded-md bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">{q.source}</span>}
        {done&&<span className={`rounded-md px-2 py-0.5 text-xs font-bold ${choice===q.answer?'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200':'bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-200'}`}>{choice===q.answer?'本轮已答对':'本轮已答错'}</span>}
        <select aria-label="跳至习题" className="ml-auto rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-100 cursor-pointer" value={index} onChange={e=>jump(Number(e.target.value))}>
          {items.map((v,i)=><option key={v.id} value={i}>{i+1} {answers[v.id]===undefined?'未答':answers[v.id]===v.answer?'✓ 答对':'× 答错'}</option>)}
        </select>
      </div>

      <div ref={nav.stem}><QuestionImage key={q.id} q={q}/></div>

      <div className="answer-options" role="group" aria-label="选项作答区">
        {q.options.map((option,i)=>{
          const isRight=i===q.answer;
          const isChoice=choice===i;
          return (
            <button key={option} type="button" disabled={done} aria-pressed={isChoice}
              data-result={done ? isRight ? 'right' : isChoice ? 'wrong' : undefined : undefined}
              onClick={()=>{nav.request.current="result";save({...answers,[q.id]:i});record(q.id,i,i===q.answer)}}>
              <span>{option}</span>
            </button>
          );
        })}
      </div>

      {done&&(
        <div ref={nav.result} className={`rounded-xl border p-2 sm:p-4 space-y-2 ${choice===q.answer?'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40':'border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40'}`}>
          <div role="status" aria-live="polite" className="flex flex-wrap items-center justify-between gap-2">
            <b className={choice===q.answer?'text-emerald-700 dark:text-emerald-300':'text-rose-700 dark:text-rose-300'}>{choice===q.answer?'答对了 · 正确答案':'答错了 · 正确答案'} {q.options[q.answer]}</b>
          </div>
          <details key={q.id} open className="rounded-lg">
            <summary className="cursor-pointer select-none text-xs font-semibold text-indigo-700 dark:text-indigo-300 py-1">解析详情</summary>
            <QuestionImage solution q={q}/>
          </details>
        </div>
      )}

      <div className="question-pager flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-700 pt-3">
        <button type="button" disabled={!index} className="cursor-pointer rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3.5 py-2 font-semibold text-slate-700 dark:text-slate-100 disabled:cursor-default disabled:opacity-60" onClick={()=>jump(index-1)}>上一题</button>
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">答对 {correct} / 已答 {answeredCount}</span>
        {index<items.length-1
          ? <button type="button" className="cursor-pointer rounded-lg bg-indigo-600 px-3.5 py-2 font-semibold text-white hover:bg-indigo-700" onClick={()=>jump(index+1)}>下一题</button>
          : <button type="button" className="cursor-pointer rounded-lg border border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950 px-3.5 py-2 font-semibold text-indigo-700 dark:text-indigo-200" onClick={()=>{save({});jump(0)}}>重新练习</button>}
      </div>
    </section>
  );
}
