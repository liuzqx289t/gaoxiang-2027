import type { DailyTaskBlock, StudyProgressState } from './types';
import { STUDY_PLAN_WEEKS } from './data/studyPlan';

export const days = STUDY_PLAN_WEEKS.flatMap(w =>
  w.dailyTemplate.map(day => ({...day, week:w.week, phase:w.phaseName})));

export function localDate(d:Date) {
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}

export function daysUntil(date:string,today:string) {
  // ISO date-only values are both UTC midnight, independent of DST.
  return Math.round((Date.parse(date)-Date.parse(today))/86400000);
}

export function resumeDay(ids: readonly string[]) {
  const done=new Set(ids);
  return days.findIndex(day=>day.blocks.some(b=>!done.has(b.id)));
}

export function dailyPlan(
  p:Pick<StudyProgressState,'completedTaskIds'|'studyMinutesLog'|'startDate'|'examDate'>,
  today:string, budget:number, questions:number, cards:number
) {
  const done=new Set(p.completedTaskIds);
  const index=resumeDay(p.completedTaskIds);
  const remaining=Math.max(0,budget-(p.studyMinutesLog[today]||0));
  const exam=daysUntil(p.examDate,today);
  const plannedDay=Math.min(days.length-1,Math.max(0,daysUntil(today,p.startDate)));
  const backlog=index<0?0:Math.max(0,plannedDay-index);
  const tasks:Array<{block:DailyTaskBlock,minutes:number}>=[];
  // Allow at most a third of the session for spaced review while course work remains.
  const reviewCap=index<0?remaining:Math.ceil(remaining/3);
  const review=Math.min(reviewCap,questions*2+cards);
  const cardMinutes=cards?Math.min(cards,questions?Math.floor(review/3):review):0;
  const quizMinutes=Math.min(questions*2,review-cardMinutes);
  const flashMinutes=Math.min(cards,review-quizMinutes);
  let available=remaining-quizMinutes-flashMinutes;
  if(index>=0) {
    for(const block of days[index].blocks){
      if(done.has(block.id)||available<=0) continue;
      const minutes=Math.min(block.minutes,available);
      tasks.push({block,minutes});
      available-=minutes;
    }
  }
  return {index,remaining,exam,backlog,quizMinutes,flashMinutes,tasks,free:available};
}

export function weakestSection(sections:Record<string,{answered:number,correct:number}>) {
  // Require three distinct answers. Use mistake count to break ties.
  return Object.entries(sections)
    .filter(([,s])=>s.answered>=3 && s.correct<s.answered)
    .sort(([,a],[,b])=>a.correct/a.answered-b.correct/b.answered || b.answered-a.answered)[0];
}
