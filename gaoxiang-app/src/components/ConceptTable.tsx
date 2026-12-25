import { comparisonsFor } from '../data/comparisons';
import type { ChapterLessonSection } from '../types';

// 只列出原书图表未覆盖的概念。每个主题在对应知识点出现一次，其余资料仍供随堂练习使用。
const supplements: Record<string, string[]> = {
  '1.1.1': ['信息质量七属性'],
  '1.3.3': ['两类互联网'],
  '1.4.1': ['数字经济'],
  '1.5.2': ['元宇宙特征'],
  '2.1.2': ['网络七层'],
  '2.2.2': ['云服务模式', '云部署模式'],
  '2.2.6': ['现实与虚拟'],
  '3.1.1': ['IT 治理与管理'],
  '3.2.3': ['审计阶段'],
  '4.2.3': ['等级保护'],
  '5.1.3': ['模块设计'],
  '5.1.4': ['测试方法'],
  '5.2.3': ['RPO 与 RTO', '备份方式'],
  '5.2.4': ['事务与分析'],
  '6.2.6': ['PMO 三种类型'],
  '7.1.2': ['项目建议书四项核心内容与立项阶段定位速查'],
  '7.2.1': ['可行性研究'],
  '7.3.1': ['详细可行性研究 vs 项目评估 核心区别表'],
  '9.1.1': ['范围边界'],
  '9.4.2': ['9.4 收集需求 高频易混工具速查表'],
  '10.7.2': ['进度压缩', '浮动时间'],
  '11.1.2': ['成本分类', '估算精度'],
  '13.4.2': ['估算活动资源核心方法对比表'],
  '13.5.2': ['获取资源四大核心手段适用场景表'],
  '13.6.2': ['团队发展阶段', '激励与管理理论'],
  '13.7.2': ['冲突处理'],
  '14.3.2': ['沟通方法'],
  '15.1.3': ['风险分类'],
  '15.1.4': ['风险与储备'],
  '15.7.2': ['威胁应对', '机会应对'],
  '16.1.1': ['采购管理买方与卖方视角定位对比表'],
  '16.6.1': ['合同七种计价方式'],
  '17.3.2': ['权力与利益', '凸显模型'],
  '18.7.1': ['六大常见度量陷阱速查表'],
  '19.1.1': ['配置库', '版本号'],
  '19.1.4': ['配置审计'],
  '19.2.4': ['变更管理8步工作程序速记表'],
  '20.4.2': ['过程性能基线（PPB）vs 过程性能模型（PPM）对比表'],
  '22.1.2': ['竞争战略'],
  '22.1.3': ['战略分析工具'],
  '22.2.1': ['平衡计分卡（BSC）四大维度与常见指标归类表'],
  '23.2.5': ['业务流程改进（BPI）vs 业务流程重组（BPR）对比表'],
  '23.3.3': ['SECI 知识转化'],
  '24.2.1': ['标准类别'],
};

function cell(s: string) {
  return s.split(/【([^】]+)】/g).map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : t));
}

export function ConceptTable({ lesson, location }: { lesson: ChapterLessonSection; location: string }) {
  const titles = supplements[location];
  if (!titles) return null;
  const tables = comparisonsFor(lesson).filter((t) => titles.includes(t.title));
  return (
    <>
      {tables.map(({ title, headers, rows, hint }) => (
        <details key={title} className="min-w-0 space-y-2 text-sm leading-6">
          <summary className="cursor-pointer font-medium text-indigo-700 dark:text-indigo-300">{title}</summary>
          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
            <table className="w-full text-left text-xs sm:text-sm leading-5">
              <caption className="sr-only">{title}</caption>
              <thead className="bg-slate-100 dark:bg-slate-800">
                <tr>
                  {headers.map((h) => (
                    <th key={h} scope="col" className="px-1 sm:px-2 py-2">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([name, ...values], i) => (
                  <tr key={i} className="align-top border-t border-slate-200 dark:border-slate-700">
                    <th scope="row" className="min-w-14 sm:min-w-16 px-1 sm:px-2 py-2 bg-indigo-50 dark:bg-indigo-950">
                      {cell(name)}
                    </th>
                    {values.map((value, j) => (
                      <td key={j} className="min-w-16 sm:min-w-20 px-1 sm:px-2 py-2">
                        {cell(value)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {hint && <p className="text-slate-600 dark:text-slate-300">{hint}</p>}
        </details>
      ))}
    </>
  );
}
