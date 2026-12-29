import {store as localStorage} from './account/store';
import {useEffect,useState} from 'react';
import type {StudyProgressState} from './types';
import {QUESTION_INDEX} from './data/questionIndex';
import {CHAPTER_LESSONS} from './catalog';


export const lessons=Object.entries(CHAPTER_LESSONS).flatMap(([chapter,items])=>items.map((lesson,index)=>({
  chapter,lesson,path:chapter+':'+index
})));
export const points=lessons.flatMap(({lesson:l,chapter,path})=>{
  const ref=chapter+'.'+l.sectionNo;
  return [l.introduction,...l.paragraphs.map(p=>p.points)].flatMap((group,i)=>
    (group??[]).map(v=>({
      id:v.pointId,title:v.title,chapter,path,section:l.id,
      ref:i ? ref+'.'+i : ref+' 导言'
    }))
  );
});
export type SearchItem={title:string;body:string;tab:'chapters'|'quiz';path:string};
// 课程正文条目；配套练习条目由构建期静态 quiz-search JSON 提供并在 Start 合并，首屏不再引入完整题库。
export const searchIndex=(bodies:Record<string,string>):SearchItem[]=>[
  ...points.map(v=>({title:v.ref+' · '+v.title,body:bodies[v.id]||"",tab:'chapters' as const,path:v.path+'#'+v.id})),
  ...lessons.map(x=>({title:x.chapter+'.'+x.lesson.sectionNo+' · '+x.lesson.title,body:bodies[x.lesson.id]||"",tab:'chapters' as const,path:x.path})),
];
// 首页、个人与刷题共用的唯一到期规则（口径与原 due() 完全一致：有 due 看 due<=now，无 due 看错题本；排序键 due||0）。
export function dueIds(p:StudyProgressState){
  return QUESTION_INDEX.filter(q=>{
    const a=p.answeredQuestions[q.id];
    return a?.due ? a.due<=Date.now() : p.wrongQuestionIds.includes(q.id);
  }).map(q=>q.id).sort((a,b)=>(p.answeredQuestions[a]?.due||0)-(p.answeredQuestions[b]?.due||0));
}
export const keys=['gx-bookmarks','gx-path','gx-project','gx-cases','gx-checks','gx-mastery'] as const;
export function read<T>(key:string,fallback:T):T{
  try{return JSON.parse(localStorage.getItem(key)??'null')??fallback}catch{return fallback}
}
export function useSaved<T>(key:string,initial:T){
  const [value,set]=useState<T>(()=>read(key,initial));
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{alert('保存失败，请检查设备剩余空间。')}},[key,value]);
  return [value,set] as const;
}
export function snapshot(progress:StudyProgressState){
  return {...progress,version:2,extras:Object.fromEntries(keys.map(k=>[k,read(k,null)]))};
}
const obj=(v:unknown)=>!!v&&typeof v==='object'&&!Array.isArray(v);
const all=(o:Record<string,unknown>,fn:(v:any)=>boolean)=>obj(o)&&Object.values(o).every(fn);
const str=(v:unknown)=>typeof v==='string';
const num=Number.isFinite;
export function validate(p:StudyProgressState){
  return obj(p)&&typeof p.darkMode==='boolean'&&[p.startDate,p.examDate].every(d=>str(d)&&/^\d{4}-\d\d-\d\d$/.test(d)&&num(Date.parse(d)))&&
  [p.completedTaskIds,p.completedLessonIds,p.wrongQuestionIds,p.favoriteQuestionIds,p.completedCalcIds,p.completedCaseIds].every(a=>Array.isArray(a)&&a.every(str))&&
  Array.isArray(p.completedChapterIds)&&p.completedChapterIds.every(num)&&all(p.lessonNotes,str)&&all(p.studyMinutesLog,num)&&
  all(p.answeredQuestions,a=>obj(a)&&num(a.selected)&&typeof a.correct==='boolean'&&[a.due,a.streak,a.attempts].every(x=>x===undefined||num(x)))&&
  all(p.flashcardMastery,v=>['hard','fuzzy','mastered'].includes(v))&&all(p.flashcardSrs,v=>obj(v)&&[v.ease,v.reps,v.intervalDays,v.nextReviewAt].every(num))&&
  all(p.essayDrafts,v=>obj(v)&&[v.content,v.title,v.updatedAt,v.topicId].every(str)&&num(v.wordCount))&&
  Array.isArray(p.mockRecords)&&p.mockRecords.every(v=>obj(v)&&str(v.date)&&[v.score,v.total,v.durationSec].every(num));
}
export function validExtra(k:string,v:any){
  if(k==='gx-mastery')return v==null||all(v,x=>['review','known'].includes(x));
  if(v===null)return true;
  if(k==='gx-bookmarks')return Array.isArray(v)&&v.every(str);
  if(k==='gx-path')return lessons.some(l=>l.path===v);
  return all(v,k==='gx-checks'?x=>typeof x==='boolean':str);
}
