import {weakestSection} from '../dailyPlan';
import {learningStats,practiceLabel} from '../learningStats';
import {Sync} from "./Sync";
import {loadCourse} from '../course';
import { useEffect,useState } from 'react';
import {due, points, lessons, read, searchIndex,useSaved} from '../study';
import type {StudyProgressState,AppTab} from '../types';

type Props={progress:StudyProgressState;navigate:(tab:AppTab,path?:string)=>void};
const box='mb-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-sm';
const action='px-3 py-2 rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200 font-semibold hover:underline';
const field='w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700';
export function Start({progress:p,navigate}:Props){
 const [text,set]=useState('');
 const term=text.trim().toLowerCase();
 const [index,setIndex]=useState<ReturnType<typeof searchIndex>>();
 const [failed,setFailed]=useState(false);
 useEffect(()=>{
   if(term&&!index)loadCourse('search').then(data=>setIndex(searchIndex(data)),()=>setFailed(true));
 },[term,index]);
 const hits=term&&index?index.filter(x=>(x.title+x.body).toLowerCase().includes(term)).sort((a,b)=>Number(b.title.toLowerCase().includes(term))-Number(a.title.toLowerCase().includes(term))):[];
 const weak=weakestSection(learningStats(p).sections);
 const target=weak&&lessons.find(x=>x.lesson.id===weak[0]);
 const last=lessons.find(x=>x.path===read('gx-path',''));
 const next=last&&!p.completedLessonIds.includes(last.lesson.id)?last:
   lessons.find(x=>!p.completedLessonIds.includes(x.lesson.id))??last??lessons[0];
 return <section className={box+" max-w-3xl mx-auto"}>
 <input type="search" className={field} aria-label="全局搜索" placeholder="搜索课程正文和配套练习" value={text} onChange={e=>set(e.target.value)}/>
 {term?<div className="max-h-80 overflow-auto">
 <p className="text-xs my-2">{index?hits.length+" 条结果":failed?"联网后重新输入":"加载中"} · 点击进入所在节或题目</p>
 {hits.map(x=><button className="block text-left w-full truncate py-2 hover:text-indigo-700 dark:hover:text-indigo-300" key={x.tab+x.path+x.title} onClick={()=>navigate(x.tab,x.path)}>{x.title}</button>)}
 </div>:<div className="flex gap-2 flex-wrap items-center mt-3">
 <button className={action+' mr-auto'} onClick={()=>navigate('chapters',next.path)}>{last?'继续':'开始'}学习 · {next.chapter}.{next.lesson.sectionNo} {next.lesson.title}</button>
 {target&&weak&&<button className={action+' text-left'} onClick={()=>navigate('chapters',target.path)}>
   薄弱节 {target.chapter}.{target.lesson.sectionNo} · 最近答对 {weak[1].correct}/{weak[1].answered} 项
 </button>}
 <button className={action} onClick={()=>navigate('quiz','wrong')}>错题 {p.wrongQuestionIds.length}</button></div>}
 </section>
}
export function Profile({progress:p,navigate,backup,restore}:Props & {backup:()=>void;restore:(s:string)=>boolean}){
 const ratings=read<Record<string,string>>('gx-mastery',{});
 const summary=(group:typeof points)=>{
   const known=group.filter(x=>ratings[x.id]==='known').length;
   const review=group.filter(x=>ratings[x.id]==='review').length;
   return '掌握 '+known+'/'+group.length+' · 待复习 '+review+' · 未评 '+(group.length-known-review);
 };
 const saved=read<string[]>('gx-bookmarks',[]);
 const {streaks,overall,chapters,sections,cards,evidence}=learningStats(p);
 const completed=new Set(p.completedLessonIds);
 const [msg,set]=useState('');
 const previous=localStorage.getItem('gaoxiang_2027_progress_v1_previous');
 const recover=(s:string)=>set(restore(s)?'已恢复学习数据':'未恢复，请检查文件或确认操作');
 return <>
 <section className={box}><h2 className="font-bold text-lg mb-4">我的学习</h2>
 <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{[
   ['完成小节',lessons.filter(x=>completed.has(x.lesson.id)).length+'/'+lessons.length],
   ['作答进度',overall.answered+'/'+overall.total],
   ['最近答对占比',overall.answered?Math.round(100*overall.correct/overall.answered)+'%':'未答'],
   ['论文草稿',Object.keys(p.essayDrafts).length]
 ].map(([label,n])=><div key={label} className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl text-xs">{label}<strong className="block text-xl mt-1">{n}</strong></div>)}</div>
 <p className="text-xs leading-6 my-2">按每个作答项的最后一次答案统计，双空题分两项。未答项不计入正确率。连续答对至少 3 次的有 {streaks} 项。</p>
 <p className="py-2 border-t border-slate-200 dark:border-slate-700">专业英语 · {practiceLabel(chapters[25])}</p>
 <p className="py-2">闪卡 · 已掌握 {cards.mastered} · 模糊 {cards.fuzzy} · 困难 {cards.hard} · 未评 {cards.unseen}</p>
 <details className="my-3">
 <summary className="cursor-pointer py-1.5 font-semibold text-indigo-700 dark:text-indigo-300">正文考点自评 · {summary(points)}</summary>
 <p className="text-xs my-3 leading-5">展开章节查看各节表现，点击小节回到待复习或未评考点。仅展示已核实的考点关联，答题和闪卡记录不会改写自评。</p>
 {Array.from(new Set(points.map(x=>x.chapter))).map(c=>{
   const group=points.filter(x=>x.chapter===c);
   const units=lessons.filter(x=>x.chapter===c);
   return <details key={c} className="border-t border-slate-200 dark:border-slate-700 py-2">
     <summary className="cursor-pointer leading-6">
       第 {c} 章 · 已完成 {units.filter(x=>completed.has(x.lesson.id)).length}/{units.length} 节
       <span className="block text-xs leading-5">{summary(group)}<br/>{practiceLabel(chapters[Number(c)])}</span>
     </summary>
     {units.map(({lesson:l,path})=>{
       const items=group.filter(x=>x.section===l.id);
       const next=items.find(x=>ratings[x.id]==='review')??items.find(x=>!ratings[x.id])??items[0];
       return <div key={l.id} className="pl-3 mt-3 text-xs leading-5">
         <button className="text-left text-sm text-indigo-700 dark:text-indigo-300 hover:underline py-2 min-h-9" onClick={()=>navigate('chapters',next?path+'#'+next.id:path)}>{c}.{l.sectionNo} {l.title} →</button>
         <p>{items.length?summary(items):'无独立自评项'}</p>
         <p>{practiceLabel(sections[l.id])}</p>
         {items.filter(x=>evidence[x.id]).map(x=><button className="block text-left mt-1 py-1.5 hover:underline" key={x.id} onClick={()=>navigate('chapters',path+'#'+x.id)}>{x.title} · {evidence[x.id].join(' / ')}</button>)}
       </div>
     })}
   </details>
 })}</details>
 <p className="my-3 text-xs leading-6">刷题答对后按 1、3、7、14、30 天间隔复习。答错后次日重练，错题可随时回看。</p>
 <div className="flex flex-wrap gap-2">{[['wrong','错题重练'],['fav','收藏题目'],['due','到期复习']].map(([k,t])=><button key={k} className={action} disabled={k==='due'&&!due(p).length} onClick={()=>navigate('quiz',k)}>{t}</button>)}</div>
 </section>
 <section className={box}><h3 className="font-bold mb-3">章节收藏 · {saved.length}</h3>
 {!saved.length&&'在章节页收藏后，可从这里继续阅读。'}
 {lessons.filter(x=>saved.includes(x.lesson.id)).map(x=><button className="block py-2 text-left hover:underline" key={x.path} onClick={()=>navigate('chapters',x.path)}>{x.chapter}.{x.lesson.sectionNo} {x.lesson.title}</button>)}</section>
 <section className={box}><Sync/><h3 className="font-bold">备份与换机</h3>
 <p className="my-3 text-xs leading-6">数据仅保存在当前浏览器。换机前导出文件，在新设备导入。文件含论文和项目素材，请妥善保管。</p>
 <div className="flex flex-wrap gap-2"><button className={action} onClick={backup}>导出学习备份</button>
 <label className={action+' cursor-pointer'}>导入备份<input className="sr-only" type="file" accept=".json" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(f)try{recover(await f.text())}catch{set('文件读取失败，学习记录未更改')}}}/></label>
 {previous&&<button className={action} onClick={()=>recover(previous)}>恢复上次导入前的数据</button>}</div><p role="status">{msg}</p></section></>
}
export function Project(){
 const [data,set]=useSaved<Record<string,string>>('gx-project',{});
 return <section className={box}><h2 className="font-bold text-lg">论文项目素材</h2><p className="my-2 text-xs">各篇论文共用一份项目事实。自动保存到本机，请使用脱敏信息。</p>
 <div className="grid md:grid-cols-2 gap-3">{['项目背景与建设目标','预算、规模与周期','技术架构与建设范围','团队组成与本人职责','管理过程与关键决策','问题、措施与结果','验收指标与实际效益','经验教训'].map(k=><label key={k}>{k}<textarea rows={4} className={field+' mt-1'} value={data[k]||''} onChange={e=>set({...data,[k]:e.target.value})}/></label>)}</div></section>
}
