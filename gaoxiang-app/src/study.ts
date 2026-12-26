import {useEffect,useState} from 'react';
import type {StudyProgressState} from './types';
import {QUIZ_QUESTIONS} from './data/questions';
import {CHAPTER_LESSONS} from './catalog';
import {CALCULATION_DRILLS,CASE_DRILLS} from './data/calculationsAndCases';

export const lessons=Object.entries(CHAPTER_LESSONS).flatMap(([chapter,items])=>items.map((lesson,index)=>({
  chapter,lesson,path:chapter+':'+index
})));
export const points=lessons.flatMap(({lesson:l,chapter,path})=>l.paragraphs.flatMap((p,i)=>
  (p.points??[]).map((v,j)=>({
    id:chapter+'.'+l.sectionNo+'.'+(i+1)+'-'+(j+1),title:v.title,chapter,path,
    body:[l.title,p.heading,v.text,v.formula,v.memory,v.note,...(v.rows??[]).flat()].join(' ')
  }))
));
export const searchIndex=(bodies:Record<string,string>)=>[
  ...points.map(v=>({title:v.id.split('-')[0]+' · '+v.title,body:bodies[v.id]||"",tab:'chapters' as const,path:v.path+'#'+v.id})),
  ...lessons.map(x=>({title:x.chapter+'.'+x.lesson.sectionNo+' · '+x.lesson.title,body:bodies[x.lesson.id]||"",tab:'chapters' as const,path:x.path})),
  ...QUIZ_QUESTIONS.map(q=>({title:'练习 · '+q.stem,body:q.explanation,tab:'quiz' as const,path:'item:'+q.id})),
  ...CASE_DRILLS.map(c=>({title:'案例 · '+c.title,body:'',tab:'cases' as const,path:c.id})),
  ...CALCULATION_DRILLS.map(c=>({title:'计算 · '+c.title,body:c.type,tab:'calc' as const,path:c.id}))
];
export function due(p:StudyProgressState){
  return QUIZ_QUESTIONS.filter(q=>{
    const a=p.answeredQuestions[q.id];
    return a?.due ? a.due<=Date.now() : p.wrongQuestionIds.includes(q.id);
  }).sort((a,b)=>(p.answeredQuestions[a.id]?.due||0)-(p.answeredQuestions[b.id]?.due||0));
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
