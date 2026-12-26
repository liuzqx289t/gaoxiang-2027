import {files} from './catalog';
import type {ChapterLessonSection} from './types';
const cache=new Map<string,Promise<unknown>>();
export function loadCourse<K extends number|'search'>(id:K){
  const url=files[String(id)];
  if(!cache.has(url))cache.set(url,fetch(url).then(r=>{
    if(!r.ok) throw Error('课程下载失败');
    return r.json();
  }).catch(e=>{ cache.delete(url); throw e }));
  return cache.get(url) as Promise<K extends number?ChapterLessonSection[]:Record<string,string>>;
}
