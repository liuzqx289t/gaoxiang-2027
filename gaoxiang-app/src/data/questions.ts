import type { QuizQuestion } from '../types';
import {rows} from './practice';

function category(c:number):QuizQuestion['category'] {
  if(c===25)return '专业英语';
  if(c===24)return '法律法规与标准';
  if(c===18)return '八大绩效域与12原则';
  if(c<=2)return '信息化与IT技术';
  if(c<=5||c>=22)return '治理工程与标准';
  if(c<=8)return '项目管理基础与整合';
  if(c<=11)return '范围进度成本';
  if(c<=14||c===17)return '质量资源沟通干系人';
  return '风险采购配置高级';
}

// 英语第 82 题共用一段材料，两空分别计分。
export const QUIZ_QUESTIONS: QuizQuestion[]=rows.flatMap(([image,chapterId,section,no,source,letters,keywords])=>
  Array.from(letters,(letter,index):QuizQuestion=>{
    const blank=letters.length===2?73+index:undefined;
    const year=source.match(/^\d{4}/)?.[0];
    const examSession=year?year+(source.includes('下半年')?'下':source.includes('上半')||source.includes('年上')?'上':'年'):source||undefined;
    const ref=chapterId===25?'专业英语':section?chapterId+'.'+section:'第'+chapterId+'章';
    return {
      id:image+(blank?'-'+blank:''),image,blank,chapterId,section,category:category(chapterId),
      difficulty:'基础',source,examSession,
      stem:ref+' · 第'+no+'题'+(blank?' · 第'+blank+'空':''),
      options:['A','B','C','D'],answer:'ABCD'.indexOf(letter) as QuizQuestion['answer'],
      explanation:keywords
    };
  })
);
