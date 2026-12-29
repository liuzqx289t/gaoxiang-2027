import type { StudyProgressState } from './types';
import { QUESTION_INDEX } from './data/questionIndex';
import { FLASHCARDS } from './data/flashcards';

// 只使用已核准的单点关联。未列出的作答保留题库原有章节归属。
export const questionPoints: Record<string,string> = {
  w10:'1.1.3-2', w21:'1.2.1-3', w39:'1.2.3-2', w53:'1.3.2-2',
  w63:'1.3.2-3', w81:'1.4.1-1', w1122:'10.1.2-2', w1134:'10.3.3-1', w1161:'10.5.2-1'
};
export const cardPoints: Record<string,string> = {
  'fc-base-2':'1.1.3-2','fc-base-3':'1.2.1-3','fc-core-10':'10.7.2-3',
  'fc-en-11':'10.7.2-3','fc-calc-4':'10.7.2-2','fc-calc-5':'10.6.2-4'
};
type Progress = Pick<StudyProgressState,'answeredQuestions'|'flashcardMastery'>;
function counts(){
  return {total:0,answered:0,correct:0};
}
export function practiceLabel(x:ReturnType<typeof counts> = counts()){
  if(!x.total) return '无配套题';
  if(!x.answered) return '未答 · 共 '+x.total+' 项';
  return '已答 '+x.answered+'/'+x.total+' 项 · 最近答对 '+x.correct+' 项';
}
export function learningStats(progress:Progress){
  const overall=counts();
  let streaks=0;
  const sections:Record<string,ReturnType<typeof counts>>={};
  const chapters:Record<number,ReturnType<typeof counts>>={};
  const evidence:Record<string,string[]>={};
  const add=(id:string,value:string)=>{
    if(id) (evidence[id]??=[]).push(value);
  };
  for(const q of QUESTION_INDEX){
    const a=progress.answeredQuestions[q.id];
    const groups=[overall,chapters[q.chapterId]??=counts()];
    if(q.chapterId!==25) groups.push(sections['ch'+q.chapterId+'-s'+q.section]??=counts());
    for(const group of groups){
      group.total++;
      if(a) {
        group.answered++;
        if(a.correct) group.correct++;
      }
    }
    if((a?.streak??0)>=3) streaks++;
    if(a) add(questionPoints[q.id],a.correct?'最近答对':'最近答错');
  }
  const cards={mastered:0,fuzzy:0,hard:0,unseen:0};
  const names={mastered:'已掌握',fuzzy:'模糊',hard:'困难'};
  for(const card of FLASHCARDS){
    const status=progress.flashcardMastery[card.id];
    cards[status??'unseen']++;
    if(status) add(cardPoints[card.id],card.front+' · '+names[status]);
  }
  return {streaks,overall,sections,chapters,cards,evidence};
}
