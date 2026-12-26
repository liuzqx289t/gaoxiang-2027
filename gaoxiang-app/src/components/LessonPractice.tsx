import {scored,answerNotes} from '../data/reviewedAnswers';
import {useState} from 'react';
import type {QuizQuestion} from '../types';

export function QuestionImage({q,solution=false}:{q:QuizQuestion;solution?:boolean}){
  const [large,zoom]=useState(false);
  const [error,setError]=useState('');
  if(solution && answerNotes[q.id])return <p className="my-3 leading-7">{answerNotes[q.id]}</p>;
  const url='./practice/'+q.image+(solution?'a':'')+'.webp?v=53';
  return <div className="my-3">
    {q.blank&&!solution&&<p>请作答第 {q.blank} 空</p>}
    {error===url?<button onClick={()=>setError('')}>图片未加载，联网后重试</button>:
    <div className="overflow-x-auto rounded-lg bg-white">
      <button type="button" aria-label={large?'恢复大小':'放大阅读'} className="block w-full text-left"
        style={{minWidth:large?'900px':undefined}} onClick={()=>zoom(!large)}>
        <img key={url} className="block w-full" src={url} alt={q.stem+(solution?' 解析':' 题干与选项')} onError={()=>setError(url)}/>
      </button>
    </div>}
  </div>
}
export function LessonPractice({items,record,chapter,open}:{items:QuizQuestion[];record:(id:string,i:number,ok:boolean)=>void;chapter:number;open?:()=>void}){
 const [index,jump]=useState(0);
 const [answers,save]=useState<Record<string,number>>({});
 const q=items[index];
 if(!q)return <div className="my-4 text-sm">{chapter===21?'本章暂无配套题。':open?<button className="text-indigo-600" onClick={open}>本节未单独设题，进入本章练习 →</button>:'暂无配套题'}</div>;
 const choice=answers[q.id];
 const done=choice!==undefined;
 const correct=items.filter(v=>scored(v)&&answers[v.id]===v.answer).length;
 return <section className="my-6 text-sm border border-slate-300 rounded-2xl p-3">
  <div className="flex flex-wrap gap-3 items-center"><b>{open?'本节习题':'本章习题'} · {index+1}/{items.length}</b>
  {q.source&&<span className="text-emerald-600">{q.source}</span>}
  <select aria-label="跳至习题" className="ml-auto bg-transparent" value={index} onChange={e=>jump(Number(e.target.value))}>
   {items.map((v,i)=><option key={v.id} value={i}>{i+1} {answers[v.id]===undefined?'':!scored(v)?'已读':answers[v.id]===v.answer?'✓':'×'}</option>)}
  </select></div>
  {!scored(q)&&<p className="mt-2 text-amber-600">辨析题 · 不计分</p>}
  <QuestionImage key={q.id} q={q}/>
  <div className="grid grid-cols-4 gap-2">{q.options.map((option,i)=><button key={option} disabled={done}
   className={'rounded-lg border py-3 font-bold '+(done&&scored(q)&&q.answer===i?'bg-emerald-600 text-white':choice===i?(scored(q)?'bg-rose-600 text-white':'bg-indigo-600 text-white'):'')}
   onClick={()=>{save({...answers,[q.id]:i});if(scored(q))record(q.id,i,i===q.answer)}}>{option}</button>)}</div>
  {done&&<div className="mt-3"><b>{scored(q)?(choice===q.answer?'答对了 · 正确答案':'答错了 · 正确答案'):'原题参考答案'} {q.options[q.answer]}</b><QuestionImage solution q={q}/></div>}
  <div className="mt-3 flex justify-between items-center gap-2">
   <button disabled={!index} className="disabled:opacity-30" onClick={()=>jump(index-1)}>上一题</button>
   <span>答对 {correct} / 计分题已答 {items.filter(v=>scored(v)&&answers[v.id]!==undefined).length}</span>
   {index<items.length-1?<button onClick={()=>jump(index+1)}>下一题</button>:<button onClick={()=>{save({});jump(0)}}>重新练习</button>}
  </div>
 </section>
}
