import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { PERFORMANCE_DOMAINS } from '../data/processesAndDomains';

interface ChapterDiagramProps {
  chapterId: number;
  darkMode: boolean;
}

export const ChapterDiagram: React.FC<ChapterDiagramProps> = ({ chapterId, darkMode: dk }) => {
  // Interactive states for various diagrams
  const [orgLevel, setOrgLevel] = useState<number>(3); // 0..4
  const [changeStep, setChangeStep] = useState<number>(2); // 0..7
  const [selectedDomainIdx, setSelectedDomainIdx] = useState<number>(5); // Delivery default
  const [selectedQuad, setSelectedQuad] = useState<number>(0);
  const [selectedItLayer, setSelectedItLayer] = useState<number>(2);
  const [selectedContract, setSelectedContract] = useState<number>(0);
  const [selectedEvmQuad, setSelectedEvmQuad] = useState<number>(3);
  const [selectedConfigLib, setSelectedConfigLib] = useState<number>(1);
  const [selectedLawNode, setSelectedLawNode] = useState<number>(3);

  const boxCls = `rounded-2xl border p-4 sm:p-5 space-y-3 ${
    dk ? 'bg-slate-900/80 border-indigo-500/30' : 'bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 border-indigo-200/80'
  }`;

  // 1. Ch 1 & 2: 新一代IT技术架构分层互动图
  if (chapterId === 1 || chapterId === 2) {
    const layers = [
      { name: '应用层：数字中国“2522”与行业场景', color: '#4f46e5', badge: '智慧城市 / 数字政府 / 工业互联网 / 元宇宙', desc: '最顶层面向业务与公众：数字政府“一网通办”、产业数字化转型、元宇宙四大特征（沉浸/虚拟身份/虚拟经济/虚拟治理）。' },
      { name: '智能决策层：人工智能 AI & 大模型', color: '#7c3aed', badge: '大脑：机器学习 / 深度学习 / 生成式大模型', desc: '负责分析推理与决策辅助：把海量数据变成智能预测、智能问答与自动化决策。' },
      { name: '数据与信任层：大数据 5V & 区块链', color: '#0284c7', badge: '矿山与公证处：5V(低价值密度) / 联盟链', desc: '大数据体量大、速度快、类型多、价值密度低；区块链多中心、不可篡改、智能合约，政务/企业最常用联盟链。' },
      { name: '算力服务层：云计算 (IaaS / PaaS / SaaS)', color: '#0d9488', badge: '发电厂：租机器 / 租平台 / 直接用软件', desc: '记忆类比：买地基盖房=IaaS(服务器)，租精装厨房=PaaS(运行环境)，直接去餐厅点菜=SaaS(钉钉/在线办公)。' },
      { name: '感知与网络层：物联网 IoT + OSI七层网络', color: '#d97706', badge: '眼耳与神经：传感器RFID / 二层交换机 / 三层路由器', desc: '物联网三层（感知→网络→应用）；OSI七层重点记二层数据链路（交换机）、三层网络层（路由器）、TCP可靠/UDP快。' }
    ];
    const active = layers[selectedItLayer] || layers[0];
    return (
      <div className={boxCls}>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500" />
            互动图解：一图看懂新一代信息技术全景（点击任意层级查看类比）
          </div>
          <span className="text-[11px] text-slate-400">👆 点击色块切换</span>
        </div>
        <div className="space-y-1.5">
          {layers.map((l, idx) => (
            <button
              key={l.name}
              onClick={() => setSelectedItLayer(idx)}
              style={{ borderLeftColor: l.color }}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl border-l-4 border transition flex flex-col sm:flex-row sm:items-center justify-between gap-1 cursor-pointer ${
                selectedItLayer === idx
                  ? dk
                    ? 'bg-indigo-950/60 border-indigo-400 ring-1 ring-indigo-500'
                    : 'bg-indigo-50 border-indigo-300 shadow-xs'
                  : dk
                  ? 'bg-slate-800/70 border-slate-700 hover:bg-slate-800'
                  : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className="font-bold text-xs sm:text-sm">{l.name}</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">{l.badge}</span>
            </button>
          ))}
        </div>
        <div className={`p-3 rounded-xl text-xs leading-relaxed ${dk ? 'bg-slate-800 text-slate-200' : 'bg-indigo-50/70 text-indigo-950'}`}>
          💡 <strong>层级精解：</strong>{active.desc}
        </div>
      </div>
    );
  }

  // 2. Ch 3, 4, 5: DCMM / CMMI / ITSS 三大标准阶梯对比图 + RPO/RTO
  if (chapterId === 3 || chapterId === 4 || chapterId === 5) {
    return (
      <div className={boxCls}>
        <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" />
          互动图解：最易混三大标准对比 + 容灾指标 RPO/RTO 一图秒分
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
          <div className={`p-3.5 rounded-xl border ${dk ? 'bg-slate-800 border-blue-800' : 'bg-blue-50/60 border-blue-200'}`}>
            <div className="font-extrabold text-blue-700 dark:text-blue-300">DCMM（管数据 · 5级）</div>
            <div className="mt-2 space-y-1">
              {['5. 优化级', '4. 量化管理级', '3. 稳健级 ★(组织级资产)', '2. 受管理级', '1. 初始级'].map((lv, i) => (
                <div key={lv} className={`px-2 py-1 rounded text-[11px] font-semibold ${i === 2 ? 'bg-blue-600 text-white' : dk ? 'bg-slate-900' : 'bg-white'}`}>
                  {lv}
                </div>
              ))}
            </div>
          </div>
          <div className={`p-3.5 rounded-xl border ${dk ? 'bg-slate-800 border-purple-800' : 'bg-purple-50/60 border-purple-200'}`}>
            <div className="font-extrabold text-purple-700 dark:text-purple-300">CMMI（管软件工程 · 5级）</div>
            <div className="mt-2 space-y-1">
              {['5. 优化级', '4. 量化管理级', '3. 已定义级 ★(组织标准过程)', '2. 已管理级', '1. 初始级'].map((lv, i) => (
                <div key={lv} className={`px-2 py-1 rounded text-[11px] font-semibold ${i === 2 ? 'bg-purple-600 text-white' : dk ? 'bg-slate-900' : 'bg-white'}`}>
                  {lv}
                </div>
              ))}
            </div>
          </div>
          <div className={`p-3.5 rounded-xl border flex flex-col justify-between ${dk ? 'bg-slate-800 border-emerald-800' : 'bg-emerald-50/60 border-emerald-200'}`}>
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
            <div className={`mt-3 p-2 rounded-lg text-[11px] ${dk ? 'bg-slate-900' : 'bg-white'}`}>
              <div><strong>RPO</strong>（向左看）：丢多少数据</div>
              <div><strong>RTO</strong>（向右看）：停机多久恢复</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. Ch 6: 组织结构权力滑块模拟器
  if (chapterId === 6) {
    const orgs = [
      { name: '职能型组织', pmPower: 10, funcPower: 90, role: '兼职（项目协调员/联络员）', fullTime: '无专职人员', pro: '专业深、员工有归属感', con: '部门墙极厚、PM几乎无实权' },
      { name: '弱矩阵型', pmPower: 25, funcPower: 75, role: '兼职（协调员，无实权）', fullTime: '极少', pro: '保留职能深度、跨部门略改善', con: '多头领导、仍由职能经理掌权' },
      { name: '平衡矩阵型', pmPower: 50, funcPower: 50, role: '全职或兼职（权力平分）', fullTime: '部分专职', pro: '双线平衡、资源利用率较高', con: '权责拉扯、极易发生冲突扯皮' },
      { name: '强矩阵型', pmPower: 75, funcPower: 25, role: '全职项目经理（大权在握）', fullTime: '多数专职', pro: '目标明确、资源共享且PM权威高', con: '管理成本高、仍有双头汇报风险' },
      { name: '项目型组织', pmPower: 95, funcPower: 5, role: '全职项目经理（最高权力）', fullTime: '几乎全员全职', pro: '响应最快、沟通顺畅、听PM指挥', con: '资源无法跨项目共享、收尾无“家”' }
    ];
    const cur = orgs[orgLevel];
    return (
      <div className={boxCls}>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500" />
            互动模拟器：拖动滑块看透 5 种组织结构的权力变化！
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-xs font-bold">{cur.name}</span>
        </div>

        <input
          type="range"
          min={0}
          max={4}
          step={1}
          value={orgLevel}
          onChange={(e) => setOrgLevel(Number(e.target.value))}
          className="w-full accent-indigo-600 cursor-pointer"
        />
        <div className="grid grid-cols-5 text-[11px] text-center font-semibold">
          {orgs.map((o, idx) => (
            <button
              key={o.name}
              onClick={() => setOrgLevel(idx)}
              className={`py-1 rounded cursor-pointer ${orgLevel === idx ? 'text-indigo-600 dark:text-indigo-300 font-extrabold' : 'text-slate-400'}`}
            >
              {o.name.replace('组织', '')}
            </button>
          ))}
        </div>

        <div className="space-y-2 pt-1">
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-indigo-600 dark:text-indigo-400">项目经理权力：{cur.pmPower}%</span>
              <span className="text-amber-600 dark:text-amber-400">职能经理权力：{cur.funcPower}%</span>
            </div>
            <div className="w-full h-3.5 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-700">
              <div className="bg-indigo-600 transition-all duration-300" style={{ width: `${cur.pmPower}%` }} />
              <div className="bg-amber-400 transition-all duration-300" style={{ width: `${cur.funcPower}%` }} />
            </div>
          </div>
          <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs p-3 rounded-xl ${dk ? 'bg-slate-800' : 'bg-white border border-slate-200'}`}>
            <div><strong>PM角色：</strong>{cur.role}</div>
            <div><strong>全职投入：</strong>{cur.fullTime}</div>
            <div className="text-emerald-700 dark:text-emerald-400"><strong>✅ 优点：</strong>{cur.pro}</div>
            <div className="text-rose-600 dark:text-rose-400"><strong>⚠️ 痛点：</strong>{cur.con}</div>
          </div>
        </div>
      </div>
    );
  }

  // 4. Ch 7 & 8: 整体变更控制 8 步通关流程图
  if (chapterId === 7 || chapterId === 8) {
    const steps = [
      { t: '1. 书面提出申请', who: '任何干系人', trap: '口头答应修改需求=案例必扣分！必须书面登记。' },
      { t: '2. PM初审与评估', who: '项目经理+团队', trap: '只看代码好不好改却不评估进度/成本/风险连锁影响=大错！' },
      { t: '3. 提交CCB审批', who: '变更控制委员会', trap: '凡动三大基准（范围/进度/成本）必须报CCB，PM严禁越权拍板！' },
      { t: '4. 登记变更日志', who: '项目经理', trap: '无论批准还是否决，全部都要记入《变更日志》留痕！' },
      { t: '5. 更新基准与通知', who: '项目经理', trap: '改了计划不更新基准文档、不通知测试和客户=沟通翻车！' },
      { t: '6. 组织实施变更', who: '开发/执行团队', trap: '严格按批准后的变更范围实施，不得趁机镀金。' },
      { t: '7. 验证变更效果', who: '测试/质量人员', trap: '改完不验证测试就直接上线，极易引发次生故障！' },
      { t: '8. 归档经验教训', who: '项目经理', trap: '变更闭环后及时沉淀入经验教训登记册。' }
    ];
    const cur = steps[changeStep];
    return (
      <div className={boxCls}>
        <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" />
          互动流程图：三科超级核心「整体变更控制 8 步法」（点击每一步看避坑雷区）
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {steps.map((s, idx) => (
            <button
              key={s.t}
              onClick={() => setChangeStep(idx)}
              className={`p-2.5 rounded-xl border text-left text-xs font-bold transition cursor-pointer ${
                changeStep === idx
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : idx < changeStep
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                  : dk
                  ? 'bg-slate-800 border-slate-700 text-slate-300'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              {s.t}
            </button>
          ))}
        </div>
        <div className={`p-3.5 rounded-xl text-xs space-y-1 ${dk ? 'bg-slate-800' : 'bg-amber-50/80 border border-amber-200'}`}>
          <div><strong>当前环节：</strong>{cur.t}（责任主体：<span className="text-indigo-600 dark:text-indigo-400 font-bold">{cur.who}</span>）</div>
          <div className="text-rose-600 dark:text-rose-400 font-semibold">⚠️ 考场高频雷区：{cur.trap}</div>
        </div>
      </div>
    );
  }

  // 5. Ch 9: 可交付成果流转管道图（控制质量 → 确认范围 → 收尾）
  if (chapterId === 9) {
    return (
      <div className={boxCls}>
        <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" />
          可视化流转图：一图彻底分清「控制质量」vs「确认范围」（年年必考！）
        </div>
        <div className="overflow-x-auto pb-1">
          <svg viewBox="0 0 760 130" className="w-full min-w-[620px] h-auto">
            <defs>
              <marker id="arrBlue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#4f46e5" />
              </marker>
            </defs>
            {[
              { x: 10, title: '指导与管理工作', sub: '执行 · 干活产出', out: '可交付成果', fill: '#e0e7ff', stroke: '#4f46e5' },
              { x: 205, title: '控制质量 (QC)', sub: '内部测试 · 查正确性', out: '核实的可交付成果', fill: '#fef3c7', stroke: '#d97706' },
              { x: 400, title: '确认范围', sub: '客户签字 · 查满意度', out: '验收的可交付成果', fill: '#d1fae5', stroke: '#059669' },
              { x: 595, title: '结束项目/阶段', sub: '收尾 · 正式移交', out: '最终产品移交', fill: '#fce7f3', stroke: '#db2777' }
            ].map((b, i) => (
              <g key={b.title}>
                <rect x={b.x} y={14} width={155} height={102} rx={12} fill={dk ? '#1e293b' : b.fill} stroke={b.stroke} strokeWidth={2} />
                <text x={b.x + 77} y={40} textAnchor="middle" fontSize="13" fontWeight="800" fill={dk ? '#f8fafc' : '#0f172a'}>{b.title}</text>
                <text x={b.x + 77} y={62} textAnchor="middle" fontSize="11" fill={dk ? '#cbd5e1' : '#475569'}>{b.sub}</text>
                <rect x={b.x + 12} y={76} width={131} height={26} rx={6} fill={b.stroke} />
                <text x={b.x + 77} y={93} textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">{b.out}</text>
                {i < 3 && (
                  <line x1={b.x + 157} y1={65} x2={b.x + 193} y2={65} stroke="#4f46e5" strokeWidth={2.5} markerEnd="url(#arrBlue)" />
                )}
              </g>
            ))}
          </svg>
        </div>
      </div>
    );
  }

  // 6. Ch 10 & 11: 挣值状态四象限互动图
  if (chapterId === 10 || chapterId === 11) {
    const quads = [
      { title: '进度超前 · 成本节约', cond: 'SPI > 1 且 CPI > 1 (SV>0, CV>0)', color: 'emerald', action: '最理想状态！继续保持，复核质量防止偷工减料，沉淀优秀经验。' },
      { title: '进度超前 · 成本超支', cond: 'SPI > 1 但 CPI < 1 (SV>0, CV<0)', color: 'amber', action: '常见于过度赶工花钱买时间！可放缓非关键路径节奏、缩减冗余加班、优化降本。' },
      { title: '进度落后 · 成本节约', cond: 'SPI < 1 但 CPI > 1 (SV<0, CV>0)', color: 'blue', action: '手头有余钱但干活慢！果断用结余资金在关键路径上精准赶工、增加高效人力！' },
      { title: '进度落后 · 成本超支（最危险！）', cond: 'SPI < 1 且 CPI < 1 (SV<0, CV<0)', color: 'rose', action: '千万别盲目加人花钱！用高效率骨干替低效人员 + 可控快速跟进 + 严控返工 + 必要时与客户协商分期/裁减非核心范围。' }
    ];
    const cur = quads[selectedEvmQuad];
    return (
      <div className={boxCls}>
        <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" />
          互动四象限：点击任意 EVM 绩效状态，秒出考场满分纠偏策略！
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {quads.map((q, i) => (
            <button
              key={q.title}
              onClick={() => setSelectedEvmQuad(i)}
              className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                selectedEvmQuad === i
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : dk
                  ? 'bg-slate-800 border-slate-700 hover:border-indigo-400'
                  : 'bg-white border-slate-200 hover:border-indigo-300'
              }`}
            >
              <div className="font-bold text-xs sm:text-sm">{q.title}</div>
              <div className={`text-[11px] font-mono mt-0.5 ${selectedEvmQuad === i ? 'text-indigo-100' : 'text-slate-400'}`}>{q.cond}</div>
            </button>
          ))}
        </div>
        <div className={`p-3.5 rounded-xl text-xs leading-relaxed ${dk ? 'bg-slate-800 text-slate-200' : 'bg-indigo-50/70 text-indigo-950'}`}>
          🎯 <strong>案例分析标准答法：</strong>{cur.action}
        </div>
      </div>
    );
  }

  // 7. Ch 12: 控制图七点规则可视化图
  if (chapterId === 12) {
    const pts = [
      { x: 50, y: 85 },
      { x: 110, y: 110 },
      { x: 170, y: 65 },
      { x: 230, y: 58 },
      { x: 290, y: 62 },
      { x: 350, y: 52 },
      { x: 410, y: 60 },
      { x: 470, y: 54 },
      { x: 530, y: 56 }
    ];
    return (
      <div className={boxCls}>
        <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" />
          可视化图解：控制图「±3σ控制界限」与高频必考「七点规则」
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

          <polyline
            fill="none"
            stroke="#0f172a"
            strokeWidth="2"
            points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
            className="dark:stroke-slate-300"
          />
          {pts.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="5.5" fill={i >= 2 ? '#e11d48' : '#10b981'} />
          ))}
        </svg>
      </div>
    );
  }

  // 8. Ch 13, 14, 17: 权力/利益方格互动四象限
  if (chapterId === 13 || chapterId === 14 || chapterId === 17) {
    const quads = [
      { title: '高权力 · 低利益', strategy: '令其满意', who: '集团副总裁 / 财务总监 / 审批领导', tip: '平时不盯细节但能一票否决！定期用1页高管简报汇报里程碑，别发满篇代码邮件。' },
      { title: '高权力 · 高利益', strategy: '重点管理 ★', who: '项目发起人 / 甲方信息总监 / 核心业务一把手', tip: '重中之重！每周深度面对面沟通、重大决策共同参与、全力满足核心价值诉求。' },
      { title: '低权力 · 低利益', strategy: '监督（最少精力）', who: '外围关联部门 / 非核心围观者', tip: '用拉式沟通（门户公告）保持基础透明，花最少精力留意是否突然升级为高权干系人。' },
      { title: '低权力 · 高利益', strategy: '随时告知', who: '一线车间主任 / 最终使用员工 / 客服团队', tip: '虽然没审批权，但上线后抵制使用能把项目搅黄！务必做原型共创、分层培训与积极倾听。' }
    ];
    const cur = quads[selectedQuad];
    return (
      <div className={boxCls}>
        <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" />
          互动四象限：权力/利益方格（点击四个格子看真实职场角色与哄人绝招）
        </div>
        <div className="grid grid-cols-2 gap-2">
          {quads.map((q, idx) => (
            <button
              key={q.title}
              onClick={() => setSelectedQuad(idx)}
              className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                selectedQuad === idx
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : dk
                  ? 'bg-slate-800 border-slate-700 hover:border-indigo-400'
                  : 'bg-white border-slate-200 hover:border-indigo-300'
              }`}
            >
              <div className={`text-[10px] font-semibold ${selectedQuad === idx ? 'text-indigo-100' : 'text-slate-400'}`}>{q.title}</div>
              <div className="text-sm font-extrabold mt-0.5">{q.strategy}</div>
              <div className={`text-[11px] mt-1 line-clamp-1 ${selectedQuad === idx ? 'text-indigo-100' : 'text-slate-500'}`}>{q.who}</div>
            </button>
          ))}
        </div>
        <div className={`p-3 rounded-xl text-xs leading-relaxed ${dk ? 'bg-slate-800 text-slate-200' : 'bg-amber-50/80 text-amber-950 border border-amber-200'}`}>
          🎯 <strong>【{cur.strategy}】实操攻略（代表人物：{cur.who}）：</strong>{cur.tip}
        </div>
      </div>
    );
  }

  // 9. Ch 15 & 16: 三大合同买卖风险天平互动图
  if (chapterId === 15 || chapterId === 16) {
    const contracts = [
      { name: '总价合同 (FFP/FPIF)', sellerRisk: 90, buyerRisk: 10, scene: '需求范围极其明确、不易变更', tip: '价格一口价锁死！干超支了卖方自己兜底，所以卖方风险最大。' },
      { name: '工料合同 (T&M)', sellerRisk: 50, buyerRisk: 50, scene: '紧急招专家、人力外包、小额短期', tip: '按人天单价计费，兼有总价和成本补偿特点，买方务必设置“总价上限”防无底洞！' },
      { name: '成本补偿 (CPFF/CPIF)', sellerRisk: 15, buyerRisk: 85, scene: '前沿探索研发、需求前期极模糊', tip: '实报实销 + 约定费用，干超支了买方埋单，所以买方风险最大！' }
    ];
    const cur = contracts[selectedContract];
    return (
      <div className={boxCls}>
        <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" />
          互动天平：点击对比三大合同的「买方 vs 卖方风险分配」
        </div>
        <div className="grid grid-cols-3 gap-2">
          {contracts.map((c, i) => (
            <button
              key={c.name}
              onClick={() => setSelectedContract(i)}
              className={`p-2.5 rounded-xl border text-xs font-bold cursor-pointer transition ${
                selectedContract === i
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : dk
                  ? 'bg-slate-800 border-slate-700 text-slate-300'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-rose-600 dark:text-rose-400">卖方承担风险：{cur.sellerRisk}%</span>
            <span className="text-blue-600 dark:text-blue-400">买方承担风险：{cur.buyerRisk}%</span>
          </div>
          <div className="w-full h-3.5 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-700">
            <div className="bg-rose-500 transition-all duration-300" style={{ width: `${cur.sellerRisk}%` }} />
            <div className="bg-blue-500 transition-all duration-300" style={{ width: `${cur.buyerRisk}%` }} />
          </div>
          <div className={`p-3 rounded-xl text-xs ${dk ? 'bg-slate-800' : 'bg-white border border-slate-200'}`}>
            <strong>适用场景：</strong>{cur.scene}。💡 {cur.tip}
          </div>
        </div>
      </div>
    );
  }

  // 10. Ch 18: 八大绩效域交互式星环协同图 (SVG Orbit)
  if (chapterId === 18) {
    const activeDom = PERFORMANCE_DOMAINS[selectedDomainIdx];
    const cx = 220;
    const cy = 145;
    const r = 108;
    const positions = PERFORMANCE_DOMAINS.map((d, i) => {
      const angle = (i * 2 * Math.PI) / 8 - Math.PI / 2;
      return { ...d, idx: i, x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
    });

    return (
      <div className={boxCls}>
        <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" />
          互动星环图：点击任意绩效域，一键看清“价值驱动 + 跨域协同”（2025–2027论文核心！）
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6">
            <svg viewBox="0 0 440 290" className="w-full h-auto">
              <circle cx={cx} cy={cy} r={r} fill="none" stroke={dk ? '#334155' : '#e2e8f0'} strokeWidth="2" strokeDasharray="5 5" />
              {/* Synergy Lines */}
              {positions.map((p) => {
                const isSynergy = activeDom.synergyDomains.some((s) => s.includes(p.name.slice(0, 2)));
                if (!isSynergy || p.idx === selectedDomainIdx) return null;
                const selPos = positions[selectedDomainIdx];
                return (
                  <line
                    key={`syn-${p.id}`}
                    x1={selPos.x}
                    y1={selPos.y}
                    x2={p.x}
                    y2={p.y}
                    stroke="#f59e0b"
                    strokeWidth="2.5"
                    strokeDasharray="4 2"
                  />
                );
              })}
              {/* Center Core */}
              <circle cx={cx} cy={cy} r="36" fill="#4f46e5" />
              <text x={cx} y={cy - 3} textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">价值交付</text>
              <text x={cx} y={cy + 13} textAnchor="middle" fontSize="10" fill="#e0e7ff">12项原则</text>

              {/* 8 Domain Nodes */}
              {positions.map((p) => {
                const isSel = p.idx === selectedDomainIdx;
                const isSyn = activeDom.synergyDomains.some((s) => s.includes(p.name.slice(0, 2)));
                return (
                  <g key={p.id} onClick={() => setSelectedDomainIdx(p.idx)} className="cursor-pointer">
                    <rect
                      x={p.x - 46}
                      y={p.y - 16}
                      width="92"
                      height="32"
                      rx="16"
                      fill={isSel ? '#4f46e5' : isSyn ? '#fef3c7' : dk ? '#1e293b' : '#ffffff'}
                      stroke={isSel ? '#312e81' : isSyn ? '#f59e0b' : '#94a3b8'}
                      strokeWidth={isSel || isSyn ? 2.5 : 1.5}
                    />
                    <text
                      x={p.x}
                      y={p.y + 4}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="800"
                      fill={isSel ? '#ffffff' : isSyn ? '#92400e' : dk ? '#e2e8f0' : '#1e293b'}
                    >
                      {p.name.replace('绩效域', '')}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className={`md:col-span-6 p-3.5 rounded-xl text-xs space-y-2 ${dk ? 'bg-slate-800' : 'bg-white border border-slate-200'}`}>
            <div className="font-extrabold text-sm text-indigo-600 dark:text-indigo-400">{activeDom.name}</div>
            <div className="text-slate-600 dark:text-slate-300">💡 {activeDom.analogy}</div>
            <div>
              <strong className="text-amber-600 dark:text-amber-400">橙色虚线协同域：</strong>
              {activeDom.synergyDomains.join('、')}
            </div>
            <div>
              <strong className="text-emerald-600 dark:text-emerald-400">关键检查方法：</strong>
              {activeDom.checkMethods.slice(0, 2).join('；')}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 11. Ch 19 & 20: 三大配置库与版本号流转图
  if (chapterId === 19 || chapterId === 20) {
    const libs = [
      { name: '开发库 (动态库)', ver: '草稿态：0.YZ (如 0.01)', perm: '开发人员自由读写修改，不受严格控制', desc: '放正在敲的代码和草稿文档，改坏了随时重来。' },
      { name: '受控库 (主库)', ver: '正式态 X.Y / 修改态 X.YZ', perm: '配置管理员(CMO)严控！修改必走CCB变更审批+检出/检入', desc: '存放各阶段评审通过的【基线】，严禁开发人员直接覆盖！' },
      { name: '产品库 (静态库)', ver: '最终发布态：V1.0 / V2.0', perm: '只读受控，用于正式交付客户与紧急版本回滚', desc: '通过功能(FCA)和物理(PCA)配置审计后的黄金交付库！' }
    ];
    const cur = libs[selectedConfigLib];
    return (
      <div className={boxCls}>
        <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" />
          互动流程图：三大配置库与版本号演进（点击切换查看权限红线）
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {libs.map((l, i) => (
            <button
              key={l.name}
              onClick={() => setSelectedConfigLib(i)}
              className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                selectedConfigLib === i
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : dk
                  ? 'bg-slate-800 border-slate-700'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="font-bold text-xs sm:text-sm">{l.name}</div>
              <div className={`text-[11px] font-mono mt-1 ${selectedConfigLib === i ? 'text-amber-200' : 'text-indigo-600 dark:text-indigo-400'}`}>
                {l.ver}
              </div>
            </button>
          ))}
        </div>
        <div className={`p-3 rounded-xl text-xs space-y-1 ${dk ? 'bg-slate-800' : 'bg-white border border-slate-200'}`}>
          <div><strong>权限红线：</strong>{cur.perm}</div>
          <div className="text-slate-500 dark:text-slate-300">💡 {cur.desc}</div>
        </div>
      </div>
    );
  }

  // 12. Ch 21: 运筹学四大题型秒杀图解（最小生成树/线性规划/决策树/NPV）
  if (chapterId === 21) {
    return (
      <div className={boxCls}>
        <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" />
          可视化速查：第21章运筹学 4 大必考送分题型秒杀套路
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className={`p-3.5 rounded-xl border ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="font-extrabold text-indigo-600 dark:text-indigo-400">1. 最小生成树（铺网线最省钱）</div>
            <div className="mt-1 text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong>避圈法</strong>：所有边按权值从小到大排，依次选最短的边连起来，只要不形成闭环就选，连完 n 个点（共选 n-1 条边）即得最小总成本！
            </div>
          </div>
          <div className={`p-3.5 rounded-xl border ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="font-extrabold text-emerald-600 dark:text-emerald-400">2. 线性规划（最大利润/最低成本）</div>
            <div className="mt-1 text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong>解交点法</strong>：列 2 条资源约束方程组求出交点 (x, y)，再与坐标轴端点一起代入目标利润函数比大小，选择题可直接代入选项秒杀！
            </div>
          </div>
          <div className={`p-3.5 rounded-xl border ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="font-extrabold text-amber-600 dark:text-amber-400">3. 决策树 EMV & 后悔值法</div>
            <div className="mt-1 text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong>EMV 从右往左算</strong>：∑(概率×收益) − 初始投入，选最大！后悔值法先求每列最大减当前值，再每行取最大，最后“大中取小”。
            </div>
          </div>
          <div className={`p-3.5 rounded-xl border ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="font-extrabold text-rose-600 dark:text-rose-400">4. 净现值 NPV & 动态回收期</div>
            <div className="mt-1 text-slate-600 dark:text-slate-300 leading-relaxed">
              现值 <strong>PV = FV / (1+i)ⁿ</strong>；动态回收期必须先逐年折现再累计，转正前一年 + |上年累计净现值| / 当年折现值！
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 13. Ch 22 & 23: 平衡计分卡BSC四维度 + SECI知识转化图
  if (chapterId === 22 || chapterId === 23) {
    return (
      <div className={boxCls}>
        <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" />
          一图速记：平衡计分卡（BSC）四维度 & 知识管理 SECI 模型
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className={`p-3.5 rounded-xl border space-y-2 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="font-extrabold text-indigo-600 dark:text-indigo-400">平衡计分卡 BSC 四维度（口诀：财客内学）</div>
            <div className="grid grid-cols-2 gap-1.5">
              {['财务维度（赚不赚钱）', '客户维度（满不满意）', '内部业务流程（效率高低）', '学习与成长（团队进化）'].map((d) => (
                <div key={d} className={`p-2 rounded-lg font-semibold ${dk ? 'bg-slate-900' : 'bg-indigo-50/70'}`}>{d}</div>
              ))}
            </div>
          </div>
          <div className={`p-3.5 rounded-xl border space-y-2 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="font-extrabold text-emerald-600 dark:text-emerald-400">知识转化 SECI（口诀：潜外汇内）</div>
            <div className="grid grid-cols-2 gap-1.5">
              {['潜移默化：隐→隐 (师带徒)', '外部明示：隐→显 (写文档)', '汇总组合：显→显 (建知识库)', '内部升华：显→隐 (学以致用)'].map((d) => (
                <div key={d} className={`p-2 rounded-lg font-semibold ${dk ? 'bg-slate-900' : 'bg-emerald-50/70'}`}>{d}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 14. Ch 24: 招投标时间轴红线 + 专利保护期可视化
  const lawNodes = [
    { day: '≥ 5 日', label: '资格预审发售 / 退保证金', detail: '资格预审文件发售不得少于5日；书面合同签订后5日内退还保证金及利息。' },
    { day: '10 日前', label: '招标文件提异议', detail: '潜在投标人对招标文件有异议的，应当在投标截止时间 10 日前提出。' },
    { day: '15 日前', label: '澄清/修改招标文件', detail: '招标人修改或澄清招标文件，必须在投标截止至少 15 日前书面通知所有人！' },
    { day: '≥ 20 日', label: '发标到投标截止 ★', detail: '最常考红线！自招标文件发出之日至截标之日，最短不得少于 20 日。' },
    { day: '≤ 30 日', label: '中标后签书面合同 ★', detail: '自中标通知书发出之日起 30 日内订立书面合同（投标保证金≤2%，履约≤10%）。' }
  ];
  const curLaw = lawNodes[selectedLawNode];

  return (
    <div className={boxCls}>
      <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
        <Sparkles className="w-4 h-4 text-amber-500" />
        一图秒记：《招标投标法》时间轴数字红线 & 知识产权保护年限
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {lawNodes.map((n, i) => (
          <button
            key={n.day}
            onClick={() => setSelectedLawNode(i)}
            className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
              selectedLawNode === i
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : dk
                ? 'bg-slate-800 border-slate-700'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="text-base font-extrabold font-mono">{n.day}</div>
            <div className={`text-[10px] mt-0.5 ${selectedLawNode === i ? 'text-rose-100' : 'text-slate-500'}`}>{n.label}</div>
          </button>
        ))}
      </div>
      <div className={`p-3 rounded-xl text-xs ${dk ? 'bg-slate-800 text-slate-200' : 'bg-rose-50/70 text-rose-950 border border-rose-200'}`}>
        📌 <strong>{curLaw.day}（{curLaw.label}）：</strong>{curLaw.detail}
      </div>
      <div className="grid grid-cols-4 gap-2 pt-1 text-center text-[11px]">
        {[
          { name: '软件著作权', yr: '50年', h: '100%' },
          { name: '发明专利', yr: '20年', h: '55%' },
          { name: '外观专利(新)', yr: '15年', h: '42%' },
          { name: '实用/商标', yr: '10年', h: '30%' }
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
