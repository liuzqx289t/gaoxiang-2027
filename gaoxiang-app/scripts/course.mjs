import {build} from 'esbuild';
import {mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
const result=await build({stdin:{contents:"export {CHAPTER_LESSONS} from './src/data/lessons'",resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'esm'});
const {CHAPTER_LESSONS:chapters}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
const dir='public/generated-course';
rmSync(dir,{recursive:true,force:true});
mkdirSync(dir);
function output(name,data){
  const json=JSON.stringify(data);
  const file=name+'-'+createHash('sha256').update(json).digest('hex').slice(0,16)+'.json';
  writeFileSync(dir+'/'+file,json);
  return './generated-course/'+file;
}
const files={}, bodies={};
for(const [chapter,sections] of Object.entries(chapters)){
  files[chapter]=output(chapter,sections);
  for(const l of sections){
    bodies[l.id]=l.introduction?.map(v=>v.text).join(' ')||'';
    l.paragraphs.forEach((p,i)=>{
      p.points?.forEach((v,j)=>{
        bodies[chapter+'.'+l.sectionNo+'.'+(i+1)+'-'+(j+1)]=[l.title,p.heading,v.text,v.formula,v.memory,v.note,...(v.rows??[]).flat()].join(' ');
        p.points[j]={title:v.title};
      });
      delete p.body;
    });
    for(const key of Object.keys(l))if(!['title','sectionNo','paragraphs','id','readMinutes'].includes(key))delete l[key];
  }
}
files.search=output('search',bodies);
writeFileSync('src/catalog.ts',`import type {ChapterLessonSection} from './types';
export const CHAPTER_LESSONS:Record<number,ChapterLessonSection[]>=JSON.parse(${JSON.stringify(JSON.stringify(chapters))});
export const TOTAL_LESSON_COUNT=Object.values(CHAPTER_LESSONS).flat().length;
export const files:Record<string,string>=${JSON.stringify(files)};
`);
