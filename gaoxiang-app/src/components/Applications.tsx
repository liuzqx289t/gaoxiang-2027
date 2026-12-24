import { CALCULATION_DRILLS, CASE_DRILLS } from '../data/calculationsAndCases';
import { ESSAY_TOPIC_GUIDES } from '../data/essays';
import { MANAGEMENT_PROCESSES, PERFORMANCE_DOMAINS } from '../data/processesAndDomains';

const links: Record<string, string[]> = {
  '7.2': ['calc-5'],
  '8.8': ['case-integration', 'topic-integration'],
  '9.6': ['case-scope', 'topic-scope'],
  '10.6': ['calc-4'],
  '10.7': ['calc-2', 'topic-schedule'],
  '10.8': ['case-schedule'],
  '11.5': ['case-cost'],
  '11.6': ['calc-1', 'topic-cost'],
  '12.4': ['case-quality', 'topic-quality'],
  '13.6': ['calc-11'],
  '15.2': ['case-risk', 'topic-ai-risk'],
  '15.6': ['calc-5'],
  '16.4': ['case-procurement'],
  '16.6': ['calc-14'],
  '17.5': ['case-stakeholder', 'topic-stakeholder'],
  '18.2': ['topic-team-pd'],
  '18.4': ['topic-planning-pd'],
  '18.6': ['topic-delivery-pd'],
  '18.7': ['topic-measurement-pd'],
  '18.8': ['case-domain', 'topic-uncertainty-pd'],
  '19.2': ['case-config'],
  '21.1': ['calc-12'],
  '21.2': ['calc-10', 'calc-13'],
};

export function Applications({ section, title }: { section: string; title: string }) {
  const ids = links[section] || [];
  const process = MANAGEMENT_PROCESSES.find((p) => p.name === title.replace(/ /g, ''));
  const domain = PERFORMANCE_DOMAINS.find((p) => p.name === title);
  if (!ids.length && !process && !domain) return null;
  return (
    <details className="text-sm leading-7 space-y-3 border-y border-slate-200 py-3">
      <summary className="cursor-pointer font-semibold text-indigo-700 dark:text-indigo-300">
        {ids.some((x) => x.startsWith('calc')) ? '计算实战 · ' : ''}
        {process || domain || ids.some((x) => x.startsWith('topic')) ? '案例与论文应用' : '项目应用'}
      </summary>
      {process && (
        <>
          <p>
            <b>案例辨析 · </b>
            {process.examTrap}
          </p>
          <p>
            <b>论文练笔 · </b>结合项目背景，说明你如何运用{process.keyTools[0]}开展「{process.name}」，并举例说明
            {process.keyOutputs[0]}在后续工作中的作用。
          </p>
        </>
      )}
      {domain && (
        <p>
          <b>论文切入点 · </b>
          {domain.essayAngle}
        </p>
      )}
      {CALCULATION_DRILLS.filter((d) => ids.includes(d.id)).map((d) => (
        <div key={d.id}>
          <b>{d.type}</b>
          <p>{d.scenario}</p>
          {d.questions.map((q) => (
            <p key={q}>{q}</p>
          ))}
          <details>
            <summary className="cursor-pointer text-indigo-500">核对计算过程</summary>
            {d.stepByStepSolution.map((s, i) => (
              <p key={i}>{s}</p>
            ))}
          </details>
          <small>{d.source}</small>
        </div>
      ))}
      {CASE_DRILLS.filter((d) => ids.includes(d.id)).map((d) => (
        <div key={d.id}>
          <b>{d.title}</b>
          <p>{d.scenario}</p>
          {d.questions.map(({ q, referenceAnswer }) => (
            <details key={q}>
              <summary className="cursor-pointer text-indigo-500">{q}</summary>
              <p className="whitespace-pre-line">{referenceAnswer}</p>
            </details>
          ))}
          <small>{d.source}</small>
        </div>
      ))}
      {ESSAY_TOPIC_GUIDES.filter((d) => ids.includes(d.id)).map((d) => (
        <details key={d.id}>
          <summary className="cursor-pointer font-bold">{d.title}</summary>
          {d.subQuestions.map((q) => (
            <p key={q}>{q}</p>
          ))}
          <p>{d.modelParagraph}</p>
          <small>{d.source}</small>
        </details>
      ))}
    </details>
  );
}
