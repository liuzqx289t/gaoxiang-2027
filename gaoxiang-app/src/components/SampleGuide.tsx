import { MANAGEMENT_PROCESSES } from '../data/processesAndDomains';
import { CHAPTER_LESSONS } from '../data/lessons';

// 清华大学出版社公开样章 https://www.tup.tsinghua.edu.cn/upload/books/yz/099830-02.pdf
type Guide = { title: string; flows?: string[][]; table?: string[][] };
const guides: Record<string, Guide> = {
  '1.1': {
    title: '图 1-1～1-3 · 信息系统与国家信息化体系 · 第 3～5 页',
    flows: [
      ['业务规则与管理模型', '信息处理模型', '人员和技术实现'],
      ['系统规划', '系统分析', '系统设计', '系统实施', '运行与维护']
    ],
    table: [['体系要素', '作用'], ['信息技术应用', '带动需求'], ['信息资源', '提供内容'], ['信息网络', '承载传输'], ['信息技术和产业', '提供技术与产品'], ['信息化人才', '组织实施'], ['信息化政策法规和标准规范', '保障与规范']]
  },
  '2.1': {
    title: '图 2-1 · SDN 架构与表 2-1 · 移动通信指标 · 第 40 页',
    flows: [['应用平面', '北向接口', '控制平面', '南向接口', '数据平面']],
    table: [['指标（样章口径）', '4G', '5G'], ['流量密度（Tb/s/km²）','0.1','10'], ['连接密度（万/km²）','10','100'], ['空口时延（ms）','10','1'], ['移动速度（km/h）','350','500'], ['相对能效','1','100'], ['体验速率（Mb/s）','10','100～1000'], ['相对频谱效率','1','3'], ['峰值速率（Gb/s）','10','20']]
  },
  '3.1': {
    title: '图 3-1～3-3、表 3-1 · IT 治理与关键决策 · 第 69～71 页',
    flows: [['确定治理目标', '明确决策职责', '指导与监督', '评价成效'], ['计划', '构建', '运维', '监控']],
    table: [['决策领域','需要回答的问题'], ['IT 原则','技术应为业务创造什么价值？'], ['IT 架构','哪些数据和接口需要统一？'], ['IT 基础设施','哪些能力应由组织共享？'], ['业务应用需求','哪些业务需要新系统支持？'], ['投资和优先顺序','有限预算先投入哪些项目？']]
  },
  '6.4': {
    title: '图 6-6～6-12、表 6-6 · 生命周期与过程组 · 第 213～217 页',
    flows: [['启动项目','组织与准备','执行工作','结束项目'], ['启动','规划 ↔ 执行','收尾'], ['监控贯穿项目，过程组可交叠、重复']],
    table: [['观察项','变化规律或交付方式'], ['成本与人力','初期较少，执行期间达到高位，收尾时回落'], ['风险与不确定性','通常随信息增加而降低，变更代价则往往上升'], ['预测型','提前明确范围，按计划集中交付'], ['迭代型','对同一方案反复评审和完善'], ['增量型','每次增加一部分可用功能'], ['适应型','短周期交付，持续依据反馈调整优先级']]
  },
  '11.5': {
    title: '图 11-4、11-5 · 预算构成与资金需求 · 第 348 页',
    flows: [['活动估算及相应储备','工作包','控制账户','成本基准','加管理储备形成项目预算']],
    table: [['曲线','读图方法'], ['成本基准','按时间累计批准的预算，常呈 S 形'], ['资金需求','分批到位，累计资金呈阶梯状'], ['实际支出','按真实付款时点累计，与预算和拨款分开看']]
  },
  '17.3': {
    title: '图 17-1 · 识别干系人的数据流 · 第 506 页',
    flows: [['项目章程、立项文件、协议等','识别干系人','干系人登记册'], ['识别结果','变更请求及计划、文件更新']]
  }
};

export function SampleGuide({chapterId, sectionRef}: {chapterId:number; sectionRef?:string}) {
  const guide = sectionRef && guides[sectionRef];
  const lessons = CHAPTER_LESSONS[chapterId];
  const processes = chapterId >= 8 && chapterId <= 17
    ? MANAGEMENT_PROCESSES.filter(p => lessons.some(l =>
        (!sectionRef || sectionRef === chapterId + '.2' || sectionRef === chapterId + '.' + l.sectionNo)
        && l.title.replace(/ /g,'') === p.name)) : [];
  if (!guide && !processes.length) return null;
  const table = guide ? guide.table : undefined;
  return <div className="space-y-3 rounded-xl border border-indigo-300 p-3 text-sm leading-relaxed">
    {guide && <>
      <h3 className="font-bold">样章图表要点 · {guide.title}</h3>
      {guide.flows?.map(flow => <div key={flow[0]} className="flex flex-wrap items-center gap-1 text-xs">
        {flow.map((step,i) => <span key={step}>{i > 0 && ' → '}<span className="inline-block rounded bg-indigo-100 px-2 py-1 text-indigo-950">{step}</span></span>)}
      </div>)}
      {table && <table className="w-full text-left text-xs leading-relaxed">
        <thead><tr>{table[0].map(cell => <th key={cell} className="p-2 bg-indigo-100 text-indigo-950">{cell}</th>)}</tr></thead>
        <tbody>{table.slice(1).map(row => <tr key={row[0]} className="border-b border-indigo-200/50">
          {row.map((cell,i) => <td className="p-2" key={i}>{cell}</td>)}
        </tr>)}</tbody>
      </table>}
    </>}
    {!!processes.length && <h3 className="font-bold">{sectionRef === '17.2' ? '表 17-1 · 第 504～505 页 · ' : ''}管理过程对照 · 课程整理</h3>}
    {processes.map(p => <details key={p.id} open={processes.length===1}>
      <summary className="cursor-pointer font-semibold">{p.group} · {p.name}</summary>
      <dl className="mt-2 grid grid-cols-[5em_1fr] gap-2 text-xs leading-relaxed">
        <dt>主要输入</dt><dd>{p.keyInputs.join('、')}</dd>
        <dt>工具与技术</dt><dd>{p.keyTools.join('、')}</dd>
        <dt>主要输出</dt><dd>{p.keyOutputs.join('、')}</dd>
      </dl>
    </details>)}
  </div>;
}
