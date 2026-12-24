import { SampleGuide } from './SampleGuide';
import React from 'react';
import { Eye, Calculator } from 'lucide-react';
import { PERFORMANCE_DOMAINS } from '../data/processesAndDomains';
import { CHAPTER_FORMULAS } from '../data/chapterFormulas';
import { TextbookFigure } from './TextbookFigures';

interface ChapterDiagramProps {
  chapterId: number;
  sectionRef?: string;
  paragraph?: number;
  last?: boolean;
  darkMode: boolean;
}

// Each list gives the subsection number for the corresponding chapter illustration.
const figureSections = [0,4,1,1,2,2,2,2,8,6,7,6,5,6,3,5,6,3,1,1,3,2,2,3,2];
const formulaParagraph:Record<string,number> = {
  'f-2-raid':3,'f-5-cc':4,'f-5-rel':2,'f-11-budget':3,'book-596':2,
  'book-638':7,'book-627':4,'book-614':2,'book-613':2,'book-611':2,
  'f-21-irr':2,'f-21-npv':2,'f-21-decision':7,'f-21-graph':5,
  'f-23-pce':4,'f-24-bid':2
};
export const ChapterDiagram: React.FC<ChapterDiagramProps> = ({ chapterId, sectionRef, paragraph, last, darkMode: dk }) => {
  const formulas = (CHAPTER_FORMULAS[chapterId] || []).filter(f=>{
    if (!sectionRef) return true;
    const target = formulaParagraph[f.id] ?? (chapterId>=8 && chapterId<=15 ? 2 : 1);
    return f.sectionRef===sectionRef && (!paragraph || target===paragraph);
  });
  const figure = sectionRef === chapterId+'.'+figureSections[chapterId] && last;
  if(sectionRef && !last && !formulas.length) return null;
  return (
    <div className="space-y-3 empty:hidden">
      {last && <SampleGuide chapterId={chapterId} sectionRef={sectionRef} />}
      {figure && <TextbookFigure chapterId={chapterId} darkMode={dk} />}
      {!sectionRef && <details><summary className="cursor-pointer font-semibold">本章图解与速查表</summary>
        <TextbookFigure chapterId={chapterId} darkMode={dk} />
        <ChapterSummaryBoard chapterId={chapterId} darkMode={dk} />
      </details>}
      {formulas.length > 0 && (
        <div
          className={`rounded-xl border p-3.5 sm:p-4 space-y-2.5 ${
            dk ? 'bg-slate-900/90 border-amber-700/60' : 'bg-amber-50/45 border-amber-200/90'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-amber-800 dark:text-amber-300">
              <Calculator className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              {sectionRef ? "相关公式" : "本章公式汇总"}（共 {formulas.length} 组）
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/80 dark:bg-slate-800 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
              课程整理
            </span>
          </div>
          <div className="space-y-2.5">
            {formulas.map((f) => {

              return (
                <div
                  key={f.id} data-formula={f.id}
                  className={`rounded-xl border p-3 space-y-1.5 ${
                    dk
                      ? 'bg-slate-800/80 border-slate-700'
                      : 'bg-white border-amber-200/80'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-extrabold text-slate-900 dark:text-slate-100">{f.name}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          f.priority === '必考'
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                            : f.priority === '高频'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {f.priority}
                      </span>

                    </div>
                    <span className="text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                      关联小节 {f.sectionRef}
                    </span>
                  </div>
                  <div
                    className={`px-3 py-2 rounded-lg font-mono text-sm font-extrabold leading-relaxed overflow-x-auto ${
                      dk ? 'bg-slate-950 text-indigo-300' : 'bg-indigo-50/80 text-indigo-900'
                    }`}
                  >
                    {f.formula.split('｜').map(line=><div key={line}>{line.trim()}</div>)}
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    <strong className="text-slate-700 dark:text-slate-200">变量说明：</strong>
                    {f.variables}
                  </div>
                  {f.example && (
                    <div className="text-sm text-sky-800 dark:text-sky-300 leading-relaxed">
                      <strong>示例核算：</strong>
                      {f.example}
                    </div>
                  )}
                  {f.examTip && (
                    <div className="text-sm text-amber-800 dark:text-rose-300 font-semibold leading-relaxed">
                      ⚠️ 考场提示：{f.examTip}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}


    </div>
  );
};

const ChapterSummaryBoard: React.FC<{ chapterId: number; darkMode: boolean }> = ({ chapterId, darkMode: dk }) => {
  const boxCls = `rounded-2xl border p-4 sm:p-5 space-y-3 ${
    dk
      ? 'bg-slate-900/80 border-indigo-500/30'
      : 'bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 border-indigo-200/80'
  }`;

  const titleCls = 'font-bold text-sm text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5 flex-wrap';
  const subBadge = (
    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
      免点击 · 一图直看
    </span>
  );

  // 1. Ch 1 & 2: 新一代信息技术五层全景（全展开直看）
  if (chapterId === 1 || chapterId === 2) {
    const layers = [
      {
        name: '应用层 · 数字中国“2522”与行业场景',
        color: '#4f46e5',
        badge: '数字政府 / 工业互联网 / 元宇宙',
        desc: '数字政府“一网通办、一网统管、一网协同”；元宇宙四大特征（沉浸体验、虚拟身份、虚拟经济、虚拟社会治理）。'
      },
      {
        name: '智能决策层 · 人工智能 AI & 大模型',
        color: '#7c3aed',
        badge: '大脑：机器学习 / 深度学习 / 大模型',
        desc: '把海量数据转化为智能预测、问答与辅助决策；注意防范模型幻觉、数据投毒与隐私出域风险。'
      },
      {
        name: '数据与信任层 · 大数据 5V & 区块链',
        color: '#0284c7',
        badge: '矿山 + 公证处：低价值密度 / 联盟链',
        desc: '大数据 5V（体量大、速度快、类型多、价值密度低⚠️、真实性）；区块链多中心、不可篡改，政务企业最常用联盟链。'
      },
      {
        name: '算力服务层 · 云计算 (IaaS / PaaS / SaaS)',
        color: '#0d9488',
        badge: '租服务器 / 租平台 / 直接用软件',
        desc: '类比秒记：买地基盖房 = IaaS；租精装厨房 = PaaS；直接去餐厅点菜 = SaaS（如钉钉/在线文档）。'
      },
      {
        name: '感知与网络层 · 物联网 IoT & OSI 七层',
        color: '#d97706',
        badge: '感网应 / 二层交换机 / 三层路由器',
        desc: '物联网三层（感知→网络→应用）；OSI 必记：二层数据链路=交换机，三层网络层=路由器，TCP可靠/UDP快。'
      }
    ];
    return (
      <div className={boxCls}>
        <div className={titleCls}>
          <Eye className="w-4 h-4 text-indigo-500" />
          一图看懂：新一代信息技术五层全景图 {subBadge}
        </div>
        <div className="space-y-2">
          {layers.map((l) => (
            <div
              key={l.name}
              style={{ borderLeftColor: l.color }}
              className={`px-3.5 py-2.5 rounded-xl border-l-4 border space-y-1 ${
                dk ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="font-extrabold text-xs sm:text-sm">{l.name}</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                  {l.badge}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{l.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 2. Ch 3, 4, 5: DCMM / CMMI / ITSS 三大标准 + RPO/RTO
  if (chapterId === 3 || chapterId === 4 || chapterId === 5) {
    return (
      <div className={boxCls}>
        <div className={titleCls}>
          <Eye className="w-4 h-4 text-indigo-500" />
          一图秒分：三大必混标准（DCMM / CMMI / ITSS）+ 容灾 RPO/RTO {subBadge}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
          <div className={`p-3.5 rounded-xl border ${dk ? 'bg-slate-800 border-blue-800' : 'bg-blue-50/60 border-blue-200'}`}>
            <div className="font-extrabold text-blue-700 dark:text-blue-300">DCMM（管数据 · 5级）</div>
            <div className="mt-2 space-y-1">
              {['5. 优化级', '4. 量化管理级', '3. 稳健级 ★ 组织级资产', '2. 受管理级', '1. 初始级'].map((lv, i) => (
                <div
                  key={lv}
                  className={`px-2 py-1 rounded text-[11px] font-semibold ${
                    i === 2 ? 'bg-blue-600 text-white' : dk ? 'bg-slate-900' : 'bg-white'
                  }`}
                >
                  {lv}
                </div>
              ))}
            </div>
            <div className="mt-2 text-[11px] text-blue-800 dark:text-blue-200 font-semibold">口诀：初受稳量优</div>
          </div>

          <div className={`p-3.5 rounded-xl border ${dk ? 'bg-slate-800 border-purple-800' : 'bg-purple-50/60 border-purple-200'}`}>
            <div className="font-extrabold text-purple-700 dark:text-purple-300">CMMI（管软件工程 · 5级）</div>
            <div className="mt-2 space-y-1">
              {['5. 优化级', '4. 量化管理级', '3. 已定义级 ★ 组织标准过程', '2. 已管理级', '1. 初始级'].map((lv, i) => (
                <div
                  key={lv}
                  className={`px-2 py-1 rounded text-[11px] font-semibold ${
                    i === 2 ? 'bg-purple-600 text-white' : dk ? 'bg-slate-900' : 'bg-white'
                  }`}
                >
                  {lv}
                </div>
              ))}
            </div>
            <div className="mt-2 text-[11px] text-purple-800 dark:text-purple-200 font-semibold">口诀：初管定量优（别和3级稳健级混！）</div>
          </div>

          <div className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2.5 ${dk ? 'bg-slate-800 border-emerald-800' : 'bg-emerald-50/60 border-emerald-200'}`}>
            <div>
              <div className="font-extrabold text-emerald-700 dark:text-emerald-300">ITSS（管IT运维服务）</div>
              <div className="grid grid-cols-2 gap-1.5 mt-2">
                {['人员 (P)', '过程 (P)', '技术 (T)', '资源 (R)'].map((el) => (
                  <div key={el} className={`p-2 rounded text-center font-bold text-[11px] ${dk ? 'bg-slate-900' : 'bg-white'}`}>
                    {el}
                  </div>
                ))}
              </div>
              <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-bold mt-2">口诀：“人过技资”</div>
            </div>
            <div className={`p-2.5 rounded-lg text-[11px] space-y-0.5 ${dk ? 'bg-slate-900' : 'bg-white border border-emerald-200/70'}`}>
              <div><strong>RPO</strong>（向左看 · 点）：最多能丢多少<strong>数据</strong></div>
              <div><strong>RTO</strong>（向右看 · 时间）：停机后多久<strong>恢复</strong></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. Ch 6: 5 种组织结构权力全景对比条（全部直看，无滑块！）
  if (chapterId === 6) {
    const orgs = [
      { name: '职能型', pmPower: 10, funcPower: 90, role: '兼职（联络员/协调员）', pro: '专业深、有归属', con: '部门墙厚、PM几乎无权' },
      { name: '弱矩阵', pmPower: 25, funcPower: 75, role: '兼职（协调员）', pro: '跨部门略改善', con: '职能经理仍掌实权' },
      { name: '平衡矩阵', pmPower: 50, funcPower: 50, role: '全/兼职（权力平分）', pro: '双线平衡、共享资源', con: '权责拉扯、易扯皮' },
      { name: '强矩阵 ★', pmPower: 75, funcPower: 25, role: '全职PM（大权在握）', pro: '目标明确+资源共享', con: '管理成本较高' },
      { name: '项目型', pmPower: 95, funcPower: 5, role: '全职PM（最高权力）', pro: '响应最快、沟通顺畅', con: '难共享、收尾无“家”' }
    ];
    return (
      <div className={boxCls}>
        <div className={titleCls}>
          <Eye className="w-4 h-4 text-indigo-500" />
          一图看全：5 种组织结构权力分配对比（年年必考！） {subBadge}
        </div>
        <div className="space-y-2">
          {orgs.map((o) => (
            <div
              key={o.name}
              className={`p-3 rounded-xl border grid grid-cols-1 md:grid-cols-12 gap-2 items-center text-xs ${
                dk ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-200'
              }`}
            >
              <div className="md:col-span-2 font-extrabold text-indigo-700 dark:text-indigo-300">{o.name}</div>
              <div className="md:col-span-4 space-y-1">
                <div className="flex justify-between text-[10px] font-bold">
                  <span className="text-indigo-600 dark:text-indigo-400">PM {o.pmPower}%</span>
                  <span className="text-amber-600 dark:text-amber-400">职能 {o.funcPower}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-700">
                  <div className="bg-indigo-600" style={{ width: `${o.pmPower}%` }} />
                  <div className="bg-amber-400" style={{ width: `${o.funcPower}%` }} />
                </div>
              </div>
              <div className="md:col-span-6 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] leading-relaxed">
                <span><strong>角色：</strong>{o.role}</span>
                <span className="text-emerald-700 dark:text-emerald-400">✓ {o.pro}</span>
                <span className="text-rose-600 dark:text-rose-400">⚠ {o.con}</span>
              </div>
            </div>
          ))}
        </div>
        <div className={`px-3 py-2 rounded-lg text-[11px] font-semibold ${dk ? 'bg-indigo-950/50 text-indigo-200' : 'bg-indigo-50 text-indigo-900'}`}>
          📌 <strong>PMO 三型秒记：</strong>支持型（顾问/模板，控制低）→ 控制型（强制合规/审计，控制中）→ 指令型（直接管项目，控制高）。
        </div>
      </div>
    );
  }

  // 4. Ch 7 & 8: 整体变更控制 8 步通关流程图（8步全部展开直看）
  if (chapterId === 7 || chapterId === 8) {
    const steps = [
      { n: '1', t: '书面提出申请', who: '任何干系人', trap: '严禁口头答应！' },
      { n: '2', t: '初审与全面评估', who: 'PM + 团队', trap: '必须评进度/成本/风险连锁影响' },
      { n: '3', t: '提交 CCB 审批', who: '变更控制委员会', trap: '动基准必报CCB，PM不得越权' },
      { n: '4', t: '记入变更日志', who: '项目经理', trap: '批或否决都要留痕记录！' },
      { n: '5', t: '更新基准并通知', who: '项目经理', trap: '同步文档并通知相关干系人' },
      { n: '6', t: '组织实施变更', who: '执行团队', trap: '按批准范围改，严禁趁机镀金' },
      { n: '7', t: '验证变更效果', who: '测试/质量人员', trap: '未验证禁止直接上线' },
      { n: '8', t: '归档经验教训', who: '项目经理', trap: '沉淀到经验教训登记册' }
    ];
    return (
      <div className={boxCls}>
        <div className={titleCls}>
          <Eye className="w-4 h-4 text-indigo-500" />
          一图背熟：三科超级核心「整体变更控制 8 步法」 {subBadge}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {steps.map((s) => (
            <div
              key={s.n}
              className={`p-2.5 rounded-xl border space-y-1 ${
                s.n === '3' || s.n === '4'
                  ? dk
                    ? 'bg-rose-950/35 border-rose-700/70'
                    : 'bg-rose-50/70 border-rose-200'
                  : dk
                  ? 'bg-slate-800 border-slate-700'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-extrabold flex items-center justify-center shrink-0">
                  {s.n}
                </span>
                <span className="font-extrabold text-xs">{s.t}</span>
              </div>
              <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">责任：{s.who}</div>
              <div className="text-[10px] text-rose-700 dark:text-rose-300 leading-snug">⚠ {s.trap}</div>
            </div>
          ))}
        </div>
        <div className={`px-3 py-2 rounded-lg text-[11px] font-semibold ${dk ? 'bg-slate-800 text-amber-200' : 'bg-amber-50 border border-amber-200 text-amber-900'}`}>
          📌 <strong>数→信→报流转链：</strong>执行过程产出【工作绩效数据】→ 各领域监控产出【工作绩效信息】→ 监控项目工作唯一汇总出【工作绩效报告】。
        </div>
      </div>
    );
  }

  // 5. Ch 9: 可交付成果流转管道图（控制质量 → 确认范围 → 收尾）
  if (chapterId === 9) {
    return (
      <div className={boxCls}>
        <div className={titleCls}>
          <Eye className="w-4 h-4 text-indigo-500" />
          可视化流转图：一图彻底分清「控制质量」vs「确认范围」（年年必考！） {subBadge}
        </div>
        <div className="overflow-x-auto pb-1">
          <svg viewBox="0 0 760 128" className="w-full min-w-[620px] h-auto">
            <defs>
              <marker id="arrBlue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#4f46e5" />
              </marker>
            </defs>
            {[
              { x: 10, title: '指导与管理工作', sub: '执行 · 干活产出', out: '可交付成果', fill: '#e0e7ff', stroke: '#4f46e5' },
              { x: 205, title: '控制质量 (QC)', sub: '内部测试 · 查正确性', out: '核实的可交付成果', fill: '#fef3c7', stroke: '#d97706' },
              { x: 400, title: '确认范围', sub: '客户签字 · 查可接受性', out: '验收的可交付成果', fill: '#d1fae5', stroke: '#059669' },
              { x: 595, title: '结束项目/阶段', sub: '收尾 · 正式移交', out: '最终产品移交', fill: '#fce7f3', stroke: '#db2777' }
            ].map((b, i) => (
              <g key={b.title}>
                <rect x={b.x} y={12} width={155} height={102} rx={12} fill={dk ? '#1e293b' : b.fill} stroke={b.stroke} strokeWidth={2} />
                <text x={b.x + 77} y={38} textAnchor="middle" fontSize="13" fontWeight="800" fill={dk ? '#f8fafc' : '#0f172a'}>{b.title}</text>
                <text x={b.x + 77} y={60} textAnchor="middle" fontSize="11" fill={dk ? '#cbd5e1' : '#475569'}>{b.sub}</text>
                <rect x={b.x + 12} y={74} width={131} height={26} rx={6} fill={b.stroke} />
                <text x={b.x + 77} y={91} textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">{b.out}</text>
                {i < 3 && (
                  <line x1={b.x + 157} y1={63} x2={b.x + 193} y2={63} stroke="#4f46e5" strokeWidth={2.5} markerEnd="url(#arrBlue)" />
                )}
              </g>
            ))}
          </svg>
        </div>
        <div className={`px-3 py-2 rounded-lg text-[11px] font-semibold ${dk ? 'bg-slate-800 text-slate-200' : 'bg-white border border-slate-200 text-slate-700'}`}>
          📌 <strong>范围基准三件套：</strong>项目范围说明书（含除外责任）+ WBS + WBS词典。<strong>口诀：</strong>先内部【控质】出核实，再外部【确认】出验收！
        </div>
      </div>
    );
  }

  // 6. Ch 10 & 11: EVM 四象限全展开直看 + 核心公式条
  if (chapterId === 10 || chapterId === 11) {
    const quads = [
      {
        title: '✅ 进度超前 · 成本节约',
        cond: 'SPI > 1 且 CPI > 1 (SV>0, CV>0)',
        cls: dk ? 'bg-emerald-950/35 border-emerald-700' : 'bg-emerald-50/70 border-emerald-200',
        action: '最理想状态！继续保持，复核质量防止偷工减料，沉淀优秀经验。'
      },
      {
        title: '🟡 进度超前 · 成本超支',
        cond: 'SPI > 1 且 CPI < 1 (SV>0, CV<0)',
        cls: dk ? 'bg-amber-950/35 border-amber-700' : 'bg-amber-50/70 border-amber-200',
        action: '过度赶工花钱买时间！放缓非关键路径节奏、削减冗余加班、降本增效。'
      },
      {
        title: '🔵 进度落后 · 成本节约',
        cond: 'SPI < 1 且 CPI > 1 (SV<0, CV>0)',
        cls: dk ? 'bg-sky-950/35 border-sky-700' : 'bg-sky-50/70 border-sky-200',
        action: '手头有余钱但干活慢！用结余资金在【关键路径】上精准赶工、补充高效人力。'
      },
      {
        title: '🚨 进度落后 · 成本超支（最危险）',
        cond: 'SPI < 1 且 CPI < 1 (SV<0, CV<0)',
        cls: dk ? 'bg-rose-950/35 border-rose-700' : 'bg-rose-50/70 border-rose-200',
        action: '严禁盲目加人！用高效率骨干替换低效人员 + 可控快速跟进 + 严控返工 + 协商裁减非核心范围。'
      }
    ];
    return (
      <div className={boxCls}>
        <div className={titleCls}>
          <Eye className="w-4 h-4 text-indigo-500" />
          一图速记：EVM 挣值四象限纠偏策略 & 必背公式（全部直看！） {subBadge}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          {quads.map((q) => (
            <div key={q.title} className={`p-3 rounded-xl border space-y-1 ${q.cls}`}>
              <div className="font-extrabold">{q.title}</div>
              <div className="text-[11px] font-mono opacity-80">{q.cond}</div>
              <div className="text-[11px] leading-relaxed pt-0.5"><strong>答法：</strong>{q.action}</div>
            </div>
          ))}
        </div>
        <div className={`px-3 py-2.5 rounded-xl font-mono text-[11px] leading-relaxed ${dk ? 'bg-slate-800 text-indigo-200' : 'bg-white border border-indigo-200 text-indigo-950'}`}>
          <strong>核心公式：</strong>CV=EV−AC · SV=EV−PV · CPI=EV/AC · SPI=EV/PV ｜ <strong>非典型</strong> EAC=AC+(BAC−EV) ｜ <strong>典型</strong> EAC=BAC/CPI ｜ <strong>双因素</strong> EAC=AC+(BAC−EV)/(CPI×SPI)
        </div>
      </div>
    );
  }

  // 7. Ch 12: 控制图七点规则可视化图
  if (chapterId === 12) {
    const pts = [
      { x: 50, y: 85 }, { x: 110, y: 110 }, { x: 170, y: 65 }, { x: 230, y: 58 },
      { x: 290, y: 62 }, { x: 350, y: 52 }, { x: 410, y: 60 }, { x: 470, y: 54 }, { x: 530, y: 56 }
    ];
    return (
      <div className={boxCls}>
        <div className={titleCls}>
          <Eye className="w-4 h-4 text-indigo-500" />
          可视化图解：控制图「±3σ控制界限」与必考「七点规则」 {subBadge}
        </div>
        <svg viewBox="0 0 600 175" className="w-full h-auto">
          <line x1="30" y1="30" x2="570" y2="30" stroke="#e11d48" strokeDasharray="6 4" strokeWidth="2" />
          <text x="565" y="24" textAnchor="end" fontSize="11" fontWeight="700" fill="#e11d48">上控制界限 UCL (+3σ)</text>
          <line x1="30" y1="90" x2="570" y2="90" stroke="#4f46e5" strokeWidth="2" />
          <text x="565" y="84" textAnchor="end" fontSize="11" fontWeight="700" fill="#4f46e5">过程均值线 CL</text>
          <line x1="30" y1="150" x2="570" y2="150" stroke="#e11d48" strokeDasharray="6 4" strokeWidth="2" />
          <text x="565" y="166" textAnchor="end" fontSize="11" fontWeight="700" fill="#e11d48">下控制界限 LCL (-3σ)</text>
          <rect x="155" y="38" width="390" height="44" rx="8" fill="rgba(225,29,72,0.12)" stroke="#e11d48" strokeDasharray="3 3" />
          <text x="350" y="48" textAnchor="middle" fontSize="10" fontWeight="800" fill="#e11d48">
            ⚠️ 连续7个点全在均值同侧 → 触发“七点规则”，判定失控！
          </text>
          <polyline fill="none" stroke="#0f172a" strokeWidth="2" points={pts.map((p) => `${p.x},${p.y}`).join(' ')} className="dark:stroke-slate-300" />
          {pts.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="5.5" fill={i >= 2 ? '#e11d48' : '#10b981'} />
          ))}
        </svg>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
          <div className={`px-3 py-2 rounded-lg border ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <strong>管理质量（QA）：</strong>面向<strong>过程</strong> · 工具：质量审计 / 过程改进
          </div>
          <div className={`px-3 py-2 rounded-lg border ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <strong>控制质量（QC）：</strong>面向<strong>结果/产品</strong> · 工具：帕累托图 / 因果图 / 控制图
          </div>
        </div>
      </div>
    );
  }

  // 8. Ch 13, 14, 17: 权力/利益方格 2×2 四象限全展开直看
  if (chapterId === 13 || chapterId === 14 || chapterId === 17) {
    const quads = [
      { title: '高权力 · 低利益', strategy: '令其满意', who: '集团副总 / 财务总监 / 审批领导', tip: '用1页高管简报定期汇报里程碑，别发满篇代码细节。', cls: dk ? 'bg-amber-950/35 border-amber-700' : 'bg-amber-50/70 border-amber-200' },
      { title: '高权力 · 高利益', strategy: '重点管理 ★', who: '项目发起人 / 甲方信息总监', tip: '每周深度沟通、重大决策共同参与、全力满足核心诉求。', cls: dk ? 'bg-rose-950/35 border-rose-700' : 'bg-rose-50/70 border-rose-200' },
      { title: '低权力 · 低利益', strategy: '监督（最少精力）', who: '外围关联部门 / 非核心围观者', tip: '用拉式沟通（门户公告）保持透明，留意是否升级为高权方。', cls: dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200' },
      { title: '低权力 · 高利益', strategy: '随时告知', who: '一线车间主任 / 最终使用员工', tip: '上线抵制能把项目搅黄！务必做原型共创、分层培训与倾听。', cls: dk ? 'bg-sky-950/35 border-sky-700' : 'bg-sky-50/70 border-sky-200' }
    ];
    return (
      <div className={boxCls}>
        <div className={titleCls}>
          <Eye className="w-4 h-4 text-indigo-500" />
          一图速记：权力/利益方格四象限（全部直看！） {subBadge}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          {quads.map((q) => (
            <div key={q.title} className={`p-3 rounded-xl border space-y-1 ${q.cls}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-sm">{q.strategy}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-black/5 dark:bg-white/10">{q.title}</span>
              </div>
              <div className="text-[11px] font-semibold opacity-90">代表：{q.who}</div>
              <div className="text-[11px] leading-relaxed">{q.tip}</div>
            </div>
          ))}
        </div>
        <div className={`px-3 py-2 rounded-lg text-[11px] font-semibold ${dk ? 'bg-slate-800 text-indigo-200' : 'bg-indigo-50 text-indigo-900'}`}>
          📌 <strong>沟通渠道必背公式：</strong>M = n × (n - 1) / 2（<strong>千万记住 n 含项目经理本人！</strong>）
        </div>
      </div>
    );
  }

  // 9. Ch 15 & 16: 三大合同买卖风险天平（全部直看！）
  if (chapterId === 15 || chapterId === 16) {
    const contracts = [
      { name: '总价合同 (FFP / FPIF)', sellerRisk: 90, buyerRisk: 10, scene: '需求范围明确、不易变更', tip: '一口价锁死，超支卖方自担 → 卖方风险最大。' },
      { name: '工料合同 (T&M)', sellerRisk: 50, buyerRisk: 50, scene: '紧急招专家 / 人力外包 / 短期', tip: '按人天单价计费 → 买方务必设“总价上限”防失控。' },
      { name: '成本补偿 (CPFF / CPIF)', sellerRisk: 15, buyerRisk: 85, scene: '前沿探索研发 / 需求前期模糊', tip: '实报实销+费用，超支买方买单 → 买方风险最大。' }
    ];
    return (
      <div className={boxCls}>
        <div className={titleCls}>
          <Eye className="w-4 h-4 text-indigo-500" />
          一图看清：三大合同买卖风险天平 & FPIF 公式 {subBadge}
        </div>
        <div className="space-y-2">
          {contracts.map((c) => (
            <div
              key={c.name}
              className={`p-3 rounded-xl border grid grid-cols-1 md:grid-cols-12 gap-2 items-center text-xs ${
                dk ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-200'
              }`}
            >
              <div className="md:col-span-3 font-extrabold text-indigo-700 dark:text-indigo-300">{c.name}</div>
              <div className="md:col-span-4 space-y-1">
                <div className="flex justify-between text-[10px] font-bold">
                  <span className="text-rose-600 dark:text-rose-400">卖方 {c.sellerRisk}%</span>
                  <span className="text-blue-600 dark:text-blue-400">买方 {c.buyerRisk}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-700">
                  <div className="bg-rose-500" style={{ width: `${c.sellerRisk}%` }} />
                  <div className="bg-blue-500" style={{ width: `${c.buyerRisk}%` }} />
                </div>
              </div>
              <div className="md:col-span-5 text-[11px] leading-relaxed">
                <strong>适用：</strong>{c.scene}。<span className="text-slate-600 dark:text-slate-300">{c.tip}</span>
              </div>
            </div>
          ))}
        </div>
        <div className={`px-3 py-2 rounded-lg text-[11px] font-semibold ${dk ? 'bg-slate-800 text-amber-200' : 'bg-amber-50 border border-amber-200 text-amber-900'}`}>
          📌 <strong>PTA 公式：</strong>PTA = (最高限价 − 目标价) / 买方分担比例 + 目标成本 ｜ <strong>风险应对：</strong>威胁=规转减接上；机会=开分提接上。
        </div>
      </div>
    );
  }

  // 10. Ch 18: 八大绩效域全景矩阵（8个域全部直看，告别点击星环！）
  if (chapterId === 18) {
    return (
      <div className={boxCls}>
        <div className={titleCls}>
          <Eye className="w-4 h-4 text-indigo-500" />
          一图看全：八大项目绩效域协同总览（口诀：干团开规，工交度不） {subBadge}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px]">
          {PERFORMANCE_DOMAINS.map((d) => {
            const isHot = d.name.includes('交付') || d.name.includes('度量') || d.name.includes('不确定');
            return (
              <div
                key={d.id}
                className={`p-3 rounded-xl border space-y-1.5 ${
                  isHot
                    ? dk
                      ? 'bg-amber-950/30 border-amber-700/80'
                      : 'bg-amber-50/70 border-amber-300'
                    : dk
                    ? 'bg-slate-800 border-slate-700'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-extrabold text-xs text-indigo-700 dark:text-indigo-300">{d.name}</span>
                  {isHot && (
                    <span className="px-1.5 py-0.2 rounded bg-rose-600 text-white text-[9px] font-bold shrink-0">核心</span>
                  )}
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-snug">{d.subtitle}</p>
                <div className="pt-1 border-t border-slate-200/70 dark:border-slate-700 text-[10px]">
                  <strong className="text-amber-700 dark:text-amber-300">协同：</strong>
                  {d.synergyDomains.slice(0, 2).join('、')}
                </div>
              </div>
            );
          })}
        </div>
        <div className={`px-3 py-2 rounded-lg text-[11px] font-semibold ${dk ? 'bg-indigo-950/50 text-indigo-200' : 'bg-indigo-50 text-indigo-900'}`}>
          📌 <strong>绩效域答题四件套：</strong>预期目标 + 绩效要点 + 跨域协同 + 检查方法/量化指标（<strong>严禁照抄旧版十大管理子过程！</strong>）。
        </div>
      </div>
    );
  }

  // 11. Ch 19 & 20: 三大配置库与版本号演进（全部直看！）
  if (chapterId === 19 || chapterId === 20) {
    const libs = [
      { name: '开发库（动态库）', ver: '草稿态：0.YZ（如 0.01）', perm: '开发人员自由读写修改', desc: '存放正在编写的源码与草稿，改坏可随时重来。', cls: dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200' },
      { name: '受控库（主库）★', ver: '正式 X.Y / 修改中 X.YZ', perm: 'CMO 严格管控！必走 CCB + 检出/检入', desc: '存放评审通过的【基线】，严禁开发人员直接覆盖！', cls: dk ? 'bg-indigo-950/40 border-indigo-600' : 'bg-indigo-50/70 border-indigo-300' },
      { name: '产品库（静态库）', ver: '发布态：V1.0 / V2.0', perm: '只读受控，用于客户交付与回滚', desc: '通过功能(FCA)与物理(PCA)配置审计后的黄金交付库。', cls: dk ? 'bg-emerald-950/35 border-emerald-700' : 'bg-emerald-50/70 border-emerald-200' }
    ];
    return (
      <div className={boxCls}>
        <div className={titleCls}>
          <Eye className="w-4 h-4 text-indigo-500" />
          一图速记：三大配置库权限与版本号规则（全部直看！） {subBadge}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          {libs.map((l) => (
            <div key={l.name} className={`p-3 rounded-xl border space-y-1.5 ${l.cls}`}>
              <div className="font-extrabold">{l.name}</div>
              <div className="text-[11px] font-mono font-bold text-indigo-600 dark:text-indigo-300">{l.ver}</div>
              <div className="text-sm text-amber-800 dark:text-rose-300 font-semibold">权限：{l.perm}</div>
              <div className="text-sm text-slate-600 dark:text-slate-300 leading-snug">{l.desc}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 12. Ch 21: 运筹学四大必考题型秒杀卡片
  if (chapterId === 21) {
    return (
      <div className={boxCls}>
        <div className={titleCls}>
          <Eye className="w-4 h-4 text-indigo-500" />
          一图速查：第21章运筹学 4 大必考送分套路 {subBadge}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className={`p-3 rounded-xl border ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="font-extrabold text-indigo-600 dark:text-indigo-400">1. 最小生成树（避圈法）</div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
              所有边按权值从小到大排，不闭环就选，连满 n−1 条边即得最小总成本。
            </p>
          </div>
          <div className={`p-3 rounded-xl border ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="font-extrabold text-emerald-600 dark:text-emerald-400">2. 线性规划（解交点法）</div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
              解两条资源约束交点 (x, y) 并与边界顶点比目标函数值；<strong>选择题可直接代入选项验证！</strong>
            </p>
          </div>
          <div className={`p-3 rounded-xl border ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="font-extrabold text-amber-600 dark:text-amber-400">3. 决策树 EMV & 后悔值法</div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
              EMV = ∑(概率×收益) − 初始投入（从右往左算）；后悔值法 = 列最大减当前值 → 行取最大 → 大中取小。
            </p>
          </div>
          <div className={`p-3 rounded-xl border ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="font-extrabold text-rose-600 dark:text-rose-400">4. 净现值 NPV & 动态回收期</div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
              PV = FV / (1+i)ⁿ；动态回收期必须<strong>先逐年折现再累计</strong>，切忌用未折现现金流直接算！
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 13. Ch 22 & 23: BSC四维度 + SECI知识转化
  if (chapterId === 22 || chapterId === 23) {
    return (
      <div className={boxCls}>
        <div className={titleCls}>
          <Eye className="w-4 h-4 text-indigo-500" />
          一图速记：BSC 四维度（财客内学）& SECI 模型（潜外汇内） {subBadge}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className={`p-3 rounded-xl border space-y-2 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="font-extrabold text-indigo-600 dark:text-indigo-400">平衡计分卡 BSC 四维度（因果链：学→内→客→财）</div>
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              {['财务维度（赚不赚钱）', '客户维度（满不满意）', '内部业务流程（效率高低）', '学习与成长（人/系统进化）'].map((d) => (
                <div key={d} className={`p-2 rounded-lg font-semibold ${dk ? 'bg-slate-900' : 'bg-indigo-50/70'}`}>{d}</div>
              ))}
            </div>
          </div>
          <div className={`p-3 rounded-xl border space-y-2 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="font-extrabold text-emerald-600 dark:text-emerald-400">知识转化 SECI（口诀：潜外汇内）</div>
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              {['潜移默化：隐→隐 (师带徒)', '外部明示：隐→显 (写手册)', '汇总组合：显→显 (建知识库)', '内部升华：显→隐 (融会贯通)'].map((d) => (
                <div key={d} className={`p-2 rounded-lg font-semibold ${dk ? 'bg-slate-900' : 'bg-emerald-50/70'}`}>{d}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 14. Ch 24: 招投标时间轴红线 + 知识产权年限（全部直看！）
  const lawNodes = [
    { day: '≥ 5 日', label: '预审发售 / 退保证金', detail: '资格预审发售不少于5日；签约后5日内退保证金及利息。' },
    { day: '10 日前', label: '提异议', detail: '对招标文件有异议，须在投标截止 10 日前提出。' },
    { day: '15 日前', label: '澄清/修改文件 ★', detail: '须在投标截止至少 15 日前书面通知所有人。' },
    { day: '≥ 20 日', label: '发标到截标 ★', detail: '最常考！发标之日起至截标日最短不得少于 20 日。' },
    { day: '≤ 30 日', label: '签书面合同 ★', detail: '发中标通知书 30 日内签约（投保≤2%，履保≤10%）。' }
  ];

  return (
    <div className={boxCls}>
      <div className={titleCls}>
        <Eye className="w-4 h-4 text-indigo-500" />
        一图秒背：《招标投标法》时间轴红线 & 知识产权年限（全部直看！） {subBadge}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
        {lawNodes.map((n) => (
          <div
            key={n.day}
            className={`p-2.5 rounded-xl border space-y-1 text-center ${
              n.label.includes('★')
                ? dk
                  ? 'bg-rose-950/35 border-rose-700'
                  : 'bg-rose-50/80 border-rose-200'
                : dk
                ? 'bg-slate-800 border-slate-700'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="text-sm font-extrabold font-mono text-rose-600 dark:text-rose-300">{n.day}</div>
            <div className="text-[11px] font-bold">{n.label}</div>
            <div className="text-[10px] text-slate-500 dark:text-slate-300 leading-snug">{n.detail}</div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[11px]">
        {[
          { name: '法人软件著作权', yr: '50年' },
          { name: '发明专利', yr: '20年' },
          { name: '外观专利（新法★）', yr: '15年' },
          { name: '实用新型 / 商标', yr: '10年' }
        ].map((ip) => (
          <div key={ip.name} className={`p-2 rounded-xl border ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="font-extrabold text-indigo-600 dark:text-indigo-400 text-sm">{ip.yr}</div>
            <div className="text-slate-500 dark:text-slate-400 mt-0.5">{ip.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
