import {files} from './catalog';
import type {ChapterLessonSection} from './types';
import type {SearchItem} from './study';
const cache=new Map<string,Promise<unknown>>();
export function loadCourse<K extends number|'search'|'quiz-search'>(id:K){
  const url=files[String(id)];
  if(!url)return Promise.reject(new Error('课程资源未配置'));
  if(!cache.has(url))cache.set(url,fetch(url).then(r=>{
    if(!r.ok) throw Error('资源下载失败 ('+r.status+')');
    return r.json();
  }).then(json=>id==='quiz-search'?(json as [string,string,string][]).map(([title,body,qid])=>({title,body,tab:'quiz' as const,path:'item:'+qid})):json).catch(e=>{ cache.delete(url); throw e }));
  return cache.get(url) as Promise<K extends number?ChapterLessonSection[]:K extends 'quiz-search'?SearchItem[]:Record<string,string>>;
}
