import React from 'react';

interface FigProps {
  chapterId: number;
  darkMode: boolean;
}

const F = "'PingFang SC', 'Microsoft YaHei', system-ui, -apple-system, sans-serif";

export const TextbookFigure: React.FC<FigProps> = ({ chapterId, darkMode: dk }) => {
  const bg = dk ? '#0f172a' : '#f8fafc';
  const card = dk ? '#1e293b' : '#ffffff';
  const stroke = dk ? '#475569' : '#cbd5e1';
  const text = dk ? '#e2e8f0' : '#1e293b';
  const muted = dk ? '#94a3b8' : '#64748b';
  const indigo = dk ? '#818cf8' : '#4f46e5';
  const emerald = dk ? '#34d399' : '#059669';
  const amber = dk ? '#fbbf24' : '#d97706';
  const rose = dk ? '#fb7185' : '#e11d48';
  const sky = dk ? '#38bdf8' : '#0284c7';

  const wrap = (title: string, badge: string, svg: React.ReactNode) => (
    <div
      className={`rounded-xl border p-3 sm:p-4 space-y-2 ${
        dk ? 'bg-slate-900/90 border-slate-700' : 'bg-white border-indigo-200/80'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-extrabold text-indigo-700 dark:text-indigo-300">📊 {title}</span>
        <span className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-300 text-[10px] font-bold">
          {badge}
        </span>
      </div>
      <div className="overflow-x-auto">{svg}</div>
    </div>
  );

  // Ch1: 数字中国“2522”整体架构图
  if (chapterId === 1) {
    return wrap(
      '图 1-1 · 数字中国建设“2522”整体布局图',
      '《教程（第4版）》第1.4节',
      <svg viewBox="0 0 680 215" className="w-full min-w-[540px] h-auto" style={{ fontFamily: F }}>
        <rect width="680" height="215" rx="12" fill={bg} />
        {/* 左右两大环境 */}
        <rect x="14" y="16" width="84" height="183" rx="10" fill={dk ? '#172554' : '#e0e7ff'} stroke={indigo} strokeWidth="1.5" />
        <text x="56" y="96" textAnchor="middle" fill={indigo} fontSize="12" fontWeight="700">两个环境</text>
        <text x="56" y="116" textAnchor="middle" fill={text} fontSize="11">国内环境</text>
        <text x="56" y="133" textAnchor="middle" fill={muted} fontSize="10">(公平规范)</text>
        <rect x="582" y="16" width="84" height="183" rx="10" fill={dk ? '#172554' : '#e0e7ff'} stroke={indigo} strokeWidth="1.5" />
        <text x="624" y="96" textAnchor="middle" fill={indigo} fontSize="12" fontWeight="700">两个环境</text>
        <text x="624" y="116" textAnchor="middle" fill={text} fontSize="11">国际环境</text>
        <text x="624" y="133" textAnchor="middle" fill={muted} fontSize="10">(开放合作)</text>

        {/* 两大能力 */}
        <rect x="114" y="16" width="220" height="40" rx="8" fill={dk ? '#064e3b' : '#d1fae5'} stroke={emerald} strokeWidth="1.3" />
        <text x="224" y="40" textAnchor="middle" fill={emerald} fontSize="12" fontWeight="700">能力① 数字技术创新体系</text>
        <rect x="346" y="16" width="220" height="40" rx="8" fill={dk ? '#4c0519' : '#ffe4e6'} stroke={rose} strokeWidth="1.3" />
        <text x="456" y="40" textAnchor="middle" fill={rose} fontSize="12" fontWeight="700">能力② 数字安全屏障</text>

        {/* 五位一体 */}
        <text x="340" y="76" textAnchor="middle" fill={muted} fontSize="11" fontWeight="700">“五位一体”深度融合推进（5 大领域）</text>
        {['数字经济', '数字政务', '数字文化', '数字社会', '数字生态'].map((lbl, i) => (
          <g key={lbl}>
            <rect x={114 + i * 91} y="86" width="86" height="52" rx="8" fill={card} stroke={sky} strokeWidth="1.5" />
            <text x={157 + i * 91} y="116" textAnchor="middle" fill={text} fontSize="12" fontWeight="700">{lbl}</text>
          </g>
        ))}

        {/* 两大基础 */}
        <rect x="114" y="154" width="220" height="45" rx="8" fill={dk ? '#451a03' : '#fef3c7'} stroke={amber} strokeWidth="1.5" />
        <text x="224" y="181" textAnchor="middle" fill={amber} fontSize="12" fontWeight="700">基础① 数字基础设施</text>
        <rect x="346" y="154" width="220" height="45" rx="8" fill={dk ? '#451a03' : '#fef3c7'} stroke={amber} strokeWidth="1.5" />
        <text x="456" y="181" textAnchor="middle" fill={amber} fontSize="12" fontWeight="700">基础② 数据资源体系</text>
      </svg>
    );
  }

  // Ch2: OSI七层 vs TCP/IP四层
  if (chapterId === 2) {
    const osi = [
      ['7 应用层', 'HTTP/HTTPS/DNS/FTP', '应用层'],
      ['6 表示层', '加密/压缩/格式转换', ''],
      ['5 会话层', '建立与维护会话', ''],
      ['4 传输层', 'TCP(可靠) / UDP(快)', '传输层'],
      ['3 网络层', 'IP / 路由器 ★', '网际层'],
      ['2 数据链路层', 'MAC / 交换机 ★', '网络接口层'],
      ['1 物理层', '比特流 / 光纤网线', '']
    ];
    return wrap(
      '图 2-1 · OSI 七层参考模型与 TCP/IP 四层模型对照图',
      '《教程（第4版）》第2.1.2节',
      <svg viewBox="0 0 660 220" className="w-full min-w-[520px] h-auto" style={{ fontFamily: F }}>
        <rect width="660" height="220" rx="12" fill={bg} />
        <text x="110" y="22" textAnchor="middle" fill={indigo} fontSize="12" fontWeight="700">OSI 七层模型</text>
        <text x="315" y="22" textAnchor="middle" fill={emerald} fontSize="12" fontWeight="700">典型协议 / 设备（高频考眼）</text>
        <text x="545" y="22" textAnchor="middle" fill={amber} fontSize="12" fontWeight="700">TCP/IP 四层映射</text>
        {osi.map(([l, p], i) => (
          <g key={l}>
            <rect x="24" y={32 + i * 25} width="170" height="22" rx="5" fill={i === 4 || i === 5 ? (dk ? '#312e81' : '#e0e7ff') : card} stroke={stroke} />
            <text x="109" y={47 + i * 25} textAnchor="middle" fill={text} fontSize="11" fontWeight="700">{l}</text>
            <rect x="206" y={32 + i * 25} width="218" height="22" rx="5" fill={card} stroke={stroke} />
            <text x="315" y={47 + i * 25} textAnchor="middle" fill={p.includes('★') ? rose : muted} fontSize="11" fontWeight={p.includes('★') ? '700' : '400'}>{p}</text>
          </g>
        ))}
        {/* TCP/IP 合并块 */}
        <rect x="444" y="32" width="200" height="72" rx="6" fill={dk ? '#1e3a5f' : '#e0f2fe'} stroke={sky} strokeWidth="1.4" />
        <text x="544" y="72" textAnchor="middle" fill={sky} fontSize="12" fontWeight="700">应用层 (5–7)</text>
        <rect x="444" y="107" width="200" height="22" rx="6" fill={dk ? '#064e3b' : '#d1fae5'} stroke={emerald} strokeWidth="1.4" />
        <text x="544" y="122" textAnchor="middle" fill={emerald} fontSize="11" fontWeight="700">传输层 (4)</text>
        <rect x="444" y="132" width="200" height="22" rx="6" fill={dk ? '#451a03' : '#fef3c7'} stroke={amber} strokeWidth="1.4" />
        <text x="544" y="147" textAnchor="middle" fill={amber} fontSize="11" fontWeight="700">网际层 (3)</text>
        <rect x="444" y="157" width="200" height="47" rx="6" fill={dk ? '#312e81' : '#e0e7ff'} stroke={indigo} strokeWidth="1.4" />
        <text x="544" y="185" textAnchor="middle" fill={indigo} fontSize="12" fontWeight="700">网络接口层 (1–2)</text>
      </svg>
    );
  }

  // Ch3: IT治理 EDM vs IT管理 PBRM
  if (chapterId === 3) {
    return wrap(
      '图 3-1 · IT 治理（EDM）与 IT 管理（PBRM）权责双环模型',
      '《教程（第4版）》第3.1节',
      <svg viewBox="0 0 660 155" className="w-full min-w-[500px] h-auto" style={{ fontFamily: F }}>
        <rect width="660" height="155" rx="12" fill={bg} />
        <rect x="24" y="20" width="275" height="115" rx="12" fill={dk ? '#1e1b4b' : '#eef2ff'} stroke={indigo} strokeWidth="1.8" />
        <text x="161" y="45" textAnchor="middle" fill={indigo} fontSize="13" fontWeight="800">IT 治理（董事会 / 最高决策层）</text>
        {['评估 E', '指导 D', '监督 M'].map((x, i) => (
          <g key={x}>
            <rect x={42 + i * 84} y="62" width="74" height="36" rx="8" fill={card} stroke={indigo} />
            <text x={79 + i * 84} y="84" textAnchor="middle" fill={text} fontSize="12" fontWeight="700">{x}</text>
          </g>
        ))}
        <text x="161" y="120" textAnchor="middle" fill={muted} fontSize="10">战略对齐 · 价值交付 · 风险管理</text>

        <text x="330" y="72" textAnchor="middle" fill={emerald} fontSize="18" fontWeight="800">⇄</text>
        <text x="330" y="92" textAnchor="middle" fill={muted} fontSize="9.5">目标/报告</text>

        <rect x="361" y="20" width="275" height="115" rx="12" fill={dk ? '#064e3b' : '#ecfdf5'} stroke={emerald} strokeWidth="1.8" />
        <text x="498" y="45" textAnchor="middle" fill={emerald} fontSize="13" fontWeight="800">IT 管理（管理层 / 项目经理）</text>
        {['计划 P', '构建 B', '运行 R', '监控 M'].map((x, i) => (
          <g key={x}>
            <rect x={375 + i * 64} y="62" width="58" height="36" rx="8" fill={card} stroke={emerald} />
            <text x={404 + i * 64} y="84" textAnchor="middle" fill={text} fontSize="11" fontWeight="700">{x}</text>
          </g>
        ))}
        <text x="498" y="120" textAnchor="middle" fill={muted} fontSize="10">落地执行 · 日常运维 · 绩效达成</text>
      </svg>
    );
  }

  // Ch4: DCMM 5级阶梯图
  if (chapterId === 4) {
    const lvls = [
      { n: '1 初始级', desc: '被动/临机', h: 36, c: muted },
      { n: '2 受管理级', desc: '项目级管理', h: 58, c: sky },
      { n: '3 稳健级 ★', desc: '组织级资产/标准', h: 80, c: indigo },
      { n: '4 量化管理级', desc: '数据驱动量化控制', h: 102, c: amber },
      { n: '5 优化级', desc: '持续改进创新', h: 124, c: emerald }
    ];
    return wrap(
      '图 4-1 · DCMM 数据管理能力成熟度五级阶梯图（GB/T 36073）',
      '《教程（第4版）》第4.2.1节',
      <svg viewBox="0 0 660 175" className="w-full min-w-[500px] h-auto" style={{ fontFamily: F }}>
        <rect width="660" height="175" rx="12" fill={bg} />
        {lvls.map((lv, i) => {
          const x = 26 + i * 124;
          const y = 148 - lv.h;
          return (
            <g key={lv.n}>
              <rect x={x} y={y} width="110" height={lv.h} rx="8" fill={lv.c} opacity={dk ? 0.85 : 0.9} />
              <text x={x + 55} y={y + 20} textAnchor="middle" fill="#fff" fontSize="11.5" fontWeight="800">{lv.n}</text>
              <text x={x + 55} y={y + 35} textAnchor="middle" fill="#fff" fontSize="9.5">{lv.desc}</text>
            </g>
          );
        })}
        <text x="330" y="165" textAnchor="middle" fill={muted} fontSize="10.5" fontWeight="600">
          8 大能力域：数据战略 · 治理 · 架构 · 应用 · 安全 · 质量 · 标准 · 生存周期（口诀：战治架应，安质标生）
        </text>
      </svg>
    );
  }

  // Ch5: 容灾 RPO / RTO 时间轴
  if (chapterId === 5) {
    return wrap(
      '图 5-1 · 灾难恢复双核心指标 RPO 与 RTO 时间轴示意图',
      '《教程（第4版）》第5.4节',
      <svg viewBox="0 0 660 140" className="w-full min-w-[500px] h-auto" style={{ fontFamily: F }}>
        <rect width="660" height="140" rx="12" fill={bg} />
        <line x1="40" y1="78" x2="620" y2="78" stroke={stroke} strokeWidth="3" />
        {/* 节点 */}
        <circle cx="130" cy="78" r="8" fill={emerald} />
        <text x="130" y="103" textAnchor="middle" fill={emerald} fontSize="11" fontWeight="700">最近备份点</text>
        <circle cx="330" cy="78" r="9" fill={rose} />
        <text x="330" y="103" textAnchor="middle" fill={rose} fontSize="11.5" fontWeight="800">⚡ 灾难发生点</text>
        <circle cx="530" cy="78" r="8" fill={indigo} />
        <text x="530" y="103" textAnchor="middle" fill={indigo} fontSize="11" fontWeight="700">业务恢复上线</text>
        {/* RPO */}
        <line x1="138" y1="45" x2="322" y2="45" stroke={amber} strokeWidth="3" />
        <rect x="172" y="21" width="116" height="24" rx="6" fill={dk ? '#451a03' : '#fef3c7'} stroke={amber} />
        <text x="230" y="37" textAnchor="middle" fill={amber} fontSize="11" fontWeight="800">RPO（丢多少数据）</text>
        {/* RTO */}
        <line x1="338" y1="45" x2="522" y2="45" stroke={sky} strokeWidth="3" />
        <rect x="372" y="21" width="116" height="24" rx="6" fill={dk ? '#0c4a6e' : '#e0f2fe'} stroke={sky} />
        <text x="430" y="37" textAnchor="middle" fill={sky} fontSize="11" fontWeight="800">RTO（停多少时间）</text>
        <text x="330" y="128" textAnchor="middle" fill={muted} fontSize="10">RPO = 0（零数据丢失，同步复制）｜ RTO ≈ 0（几乎不停机，双活热备）</text>
      </svg>
    );
  }

  // Ch6: 5种组织结构项目经理权力光谱条形图
  if (chapterId === 6) {
    const structs = [
      { n: '职能型', p: 10, role: '协调员(几乎无权)', c: muted },
      { n: '弱矩阵型', p: 28, role: '兼职协调员', c: sky },
      { n: '均衡矩阵型', p: 52, role: 'PM与职能经理共享', c: indigo },
      { n: '强矩阵型', p: 76, role: '全职PM(高权限)', c: amber },
      { n: '项目导向型', p: 96, role: '全职PM(最高权)', c: emerald }
    ];
    return wrap(
      '图 6-1 · 五种组织结构下项目经理（PM）权力光谱图',
      '《教程（第4版）》第6.2.6节',
      <svg viewBox="0 0 660 170" className="w-full min-w-[500px] h-auto" style={{ fontFamily: F }}>
        <rect width="660" height="170" rx="12" fill={bg} />
        {structs.map((s, i) => (
          <g key={s.n}>
            <text x="95" y={36 + i * 27} textAnchor="end" fill={text} fontSize="11.5" fontWeight="700">{s.n}</text>
            <rect x="108" y={22 + i * 27} width="380" height="18" rx="9" fill={dk ? '#1e293b' : '#e2e8f0'} />
            <rect x="108" y={22 + i * 27} width={3.8 * s.p} height="18" rx="9" fill={s.c} />
            <text x="500" y={35 + i * 27} fill={muted} fontSize="11" fontWeight="600">{s.role}</text>
          </g>
        ))}
        <text x="330" y="160" textAnchor="middle" fill={muted} fontSize="10">PMO 三型：支持型（低控制/模板） ＜ 控制型（中控制/合规） ＜ 指令型（高控制/直接管）</text>
      </svg>
    );
  }

  // Ch7: 立项四阶段流程
  if (chapterId === 7) {
    const steps = ['项目建议与立项申请', '初步可行性研究', '详细可行性研究 ★', '项目评估与决策'];
    return wrap(
      '图 7-1 · 项目立项管理标准流程示意图',
      '《教程（第4版）》第7.1–7.3节',
      <svg viewBox="0 0 660 110" className="w-full min-w-[500px] h-auto" style={{ fontFamily: F }}>
        <rect width="660" height="110" rx="12" fill={bg} />
        {steps.map((st, i) => (
          <g key={st}>
            <rect x={22 + i * 158} y="28" width="136" height="48" rx="10" fill={i === 2 ? (dk ? '#312e81' : '#e0e7ff') : card} stroke={i === 2 ? indigo : stroke} strokeWidth="1.6" />
            <text x={90 + i * 158} y="56" textAnchor="middle" fill={i === 2 ? indigo : text} fontSize="11" fontWeight="700">{st}</text>
            {i < 3 && <text x={169 + i * 158} y="57" textAnchor="middle" fill={indigo} fontSize="16" fontWeight="800">→</text>}
          </g>
        ))}
        <text x="330" y="96" textAnchor="middle" fill={muted} fontSize="10">不可省略详细可研｜第三方评估须保持客观公正独立</text>
      </svg>
    );
  }

  // Ch8: 整体变更控制8步 + 数→信→报
  if (chapterId === 8) {
    const steps = ['1.书面申请', '2.初步影响评估', '3.方案评估', '4.提交CCB审批', '5.更新基线计划', '6.通知干系人', '7.执行并监控', '8.归档经验教训'];
    return wrap(
      '图 8-1 · 整体变更控制 8 步标准流程 & 绩效信息流转图',
      '《教程（第4版）》第8.7–8.8节',
      <svg viewBox="0 0 660 155" className="w-full min-w-[500px] h-auto" style={{ fontFamily: F }}>
        <rect width="660" height="155" rx="12" fill={bg} />
        {steps.map((st, i) => {
          const row = Math.floor(i / 4);
          const col = i % 4;
          const x = 22 + col * 158;
          const y = 18 + row * 48;
          return (
            <g key={st}>
              <rect x={x} y={y} width="136" height="34" rx="8" fill={i === 3 ? (dk ? '#4c0519' : '#ffe4e6') : card} stroke={i === 3 ? rose : indigo} strokeWidth="1.4" />
              <text x={x + 68} y={y + 21} textAnchor="middle" fill={i === 3 ? rose : text} fontSize="11" fontWeight="700">{st}</text>
              {col < 3 && <text x={x + 147} y={y + 22} textAnchor="middle" fill={indigo} fontSize="13" fontWeight="800">→</text>}
            </g>
          );
        })}
        {/* 数→信→报 */}
        <rect x="22" y="114" width="185" height="28" rx="7" fill={dk ? '#1e3a5f' : '#e0f2fe'} stroke={sky} />
        <text x="114" y="132" textAnchor="middle" fill={sky} fontSize="11" fontWeight="700">工作绩效数据（指导与管理）</text>
        <text x="222" y="133" textAnchor="middle" fill={emerald} fontSize="14" fontWeight="800">→</text>
        <rect x="237" y="114" width="185" height="28" rx="7" fill={dk ? '#064e3b' : '#d1fae5'} stroke={emerald} />
        <text x="329" y="132" textAnchor="middle" fill={emerald} fontSize="11" fontWeight="700">工作绩效信息（各控制过程）</text>
        <text x="437" y="133" textAnchor="middle" fill={amber} fontSize="14" fontWeight="800">→</text>
        <rect x="452" y="114" width="185" height="28" rx="7" fill={dk ? '#451a03' : '#fef3c7'} stroke={amber} />
        <text x="544" y="132" textAnchor="middle" fill={amber} fontSize="11" fontWeight="700">工作绩效报告（监控项目工作）</text>
      </svg>
    );
  }

  // Ch9: WBS分解与控制质量→确认范围
  if (chapterId === 9) {
    return wrap(
      '图 9-1 · WBS 层级分解示意图 & 可交付成果流转顺序',
      '《教程（第4版）》第9.6–9.7节',
      <svg viewBox="0 0 660 158" className="w-full min-w-[500px] h-auto" style={{ fontFamily: F }}>
        <rect width="660" height="158" rx="12" fill={bg} />
        {/* WBS 树 */}
        <rect x="130" y="14" width="120" height="26" rx="6" fill={indigo} />
        <text x="190" y="31" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">1.0 项目总目标</text>
        <line x1="190" y1="40" x2="190" y2="54" stroke={stroke} strokeWidth="1.5" />
        <line x1="75" y1="54" x2="305" y2="54" stroke={stroke} strokeWidth="1.5" />
        {[75, 190, 305].map((cx, i) => (
          <g key={cx}>
            <line x1={cx} y1="54" x2={cx} y2="66" stroke={stroke} strokeWidth="1.5" />
            <rect x={cx - 48} y="66" width="96" height="24" rx="6" fill={card} stroke={indigo} />
            <text x={cx} y="82" textAnchor="middle" fill={text} fontSize="10.5" fontWeight="700">控制账户 1.{i + 1}</text>
            <line x1={cx} y1="90" x2={cx} y2="104" stroke={stroke} strokeWidth="1.2" />
            <rect x={cx - 44} y="104" width="88" height="24" rx="5" fill={dk ? '#064e3b' : '#d1fae5'} stroke={emerald} />
            <text x={cx} y="120" textAnchor="middle" fill={emerald} fontSize="10" fontWeight="700">工作包（最底层）</text>
          </g>
        ))}
        {/* 右侧流程 */}
        <rect x="405" y="18" width="232" height="118" rx="10" fill={card} stroke={stroke} />
        <text x="521" y="38" textAnchor="middle" fill={rose} fontSize="11.5" fontWeight="800">先后顺序必考（切勿颠倒）</text>
        {[
          ['① 指导与管理 → 可交付成果', sky],
          ['② 控制质量 → 核实的可交付成果', indigo],
          ['③ 确认范围 → 验收的可交付成果', emerald]
        ].map(([t, c], i) => (
          <g key={t as string}>
            <rect x="421" y={48 + i * 28} width="200" height="22" rx="5" fill={bg} stroke={c as string} />
            <text x="521" y={63 + i * 28} textAnchor="middle" fill={c as string} fontSize="10.5" fontWeight="700">{t as string}</text>
          </g>
        ))}
        <text x="330" y="148" textAnchor="middle" fill={muted} fontSize="10">范围基准三件套：项目范围说明书 + WBS + WBS 词典（100% 规则）</text>
      </svg>
    );
  }

  // Ch10: PDM 七格节点图 + 正态分布 1/2/3σ 曲线
  if (chapterId === 10) {
    return wrap(
      '图 10-1 · PDM 单代号七格节点图 & PERT 正态分布概率曲线',
      '《教程（第4版）》第10.6–10.7节',
      <svg viewBox="0 0 680 185" className="w-full min-w-[540px] h-auto" style={{ fontFamily: F }}>
        <rect width="680" height="185" rx="12" fill={bg} />
        {/* 左侧七格节点 */}
        <text x="155" y="24" textAnchor="middle" fill={indigo} fontSize="12" fontWeight="800">PDM 七格单代号网络节点</text>
        <g transform="translate(38, 38)">
          <rect width="234" height="108" rx="6" fill={card} stroke={indigo} strokeWidth="2" />
          <line x1="78" y1="0" x2="78" y2="108" stroke={stroke} strokeWidth="1.2" />
          <line x1="156" y1="0" x2="156" y2="108" stroke={stroke} strokeWidth="1.2" />
          <line x1="0" y1="36" x2="234" y2="36" stroke={stroke} strokeWidth="1.2" />
          <line x1="0" y1="72" x2="234" y2="72" stroke={stroke} strokeWidth="1.2" />
          <text x="39" y="22" textAnchor="middle" fill={emerald} fontSize="11" fontWeight="700">ES 最早开</text>
          <text x="117" y="22" textAnchor="middle" fill={indigo} fontSize="11" fontWeight="700">DU 历时</text>
          <text x="195" y="22" textAnchor="middle" fill={emerald} fontSize="11" fontWeight="700">EF 最早完</text>
          <text x="117" y="59" textAnchor="middle" fill={text} fontSize="12" fontWeight="800">活动名称（ID）</text>
          <text x="39" y="95" textAnchor="middle" fill={amber} fontSize="11" fontWeight="700">LS 最晚开</text>
          <text x="117" y="95" textAnchor="middle" fill={rose} fontSize="11" fontWeight="700">TF 总浮时</text>
          <text x="195" y="95" textAnchor="middle" fill={amber} fontSize="11" fontWeight="700">LF 最晚完</text>
        </g>
        <text x="155" y="168" textAnchor="middle" fill={muted} fontSize="10">正推取最大：EF=ES+DU ｜ 逆推取最小：LS=LF−DU</text>

        {/* 右侧正态分布钟形曲线 */}
        <text x="495" y="24" textAnchor="middle" fill={sky} fontSize="12" fontWeight="800">PERT 完工概率正态分布曲线</text>
        <path
          d="M 335 142 C 375 142, 395 130, 425 90 C 455 48, 475 38, 495 38 C 515 38, 535 48, 565 90 C 595 130, 615 142, 655 142 Z"
          fill={dk ? '#1e3a5f' : '#e0f2fe'}
          stroke={sky}
          strokeWidth="2"
        />
        <line x1="495" y1="38" x2="495" y2="142" stroke={indigo} strokeWidth="1.5" strokeDasharray="4,3" />
        <line x1="448" y1="68" x2="448" y2="142" stroke={emerald} strokeWidth="1.2" strokeDasharray="3,3" />
        <line x1="542" y1="68" x2="542" y2="142" stroke={emerald} strokeWidth="1.2" strokeDasharray="3,3" />
        <text x="495" y="102" textAnchor="middle" fill={emerald} fontSize="10.5" fontWeight="800">±1σ: 68.26%</text>
        <text x="495" y="119" textAnchor="middle" fill={indigo} fontSize="10" fontWeight="700">±2σ: 95.46%</text>
        <text x="495" y="135" textAnchor="middle" fill={rose} fontSize="10" fontWeight="700">±3σ: 99.73%</text>
        <text x="495" y="156" textAnchor="middle" fill={text} fontSize="10">μ(期望)   −1σ/+1σ   −2σ/+2σ   −3σ/+3σ</text>
        <text x="495" y="170" textAnchor="middle" fill={muted} fontSize="9.5">≤ μ+1σ = 84.13% ｜ ≤ μ+2σ = 97.73%</text>
      </svg>
    );
  }

  // Ch11: EVM 经典 S 曲线 + 预算堆叠
  if (chapterId === 11) {
    return wrap(
      '图 11-1 · 挣值管理（EVM）经典 S 曲线 & 成本预算堆叠图',
      '《教程（第4版）》第11.5–11.6节',
      <svg viewBox="0 0 680 195" className="w-full min-w-[540px] h-auto" style={{ fontFamily: F }}>
        <rect width="680" height="195" rx="12" fill={bg} />
        {/* 左侧 EVM S 曲线 */}
        <text x="215" y="22" textAnchor="middle" fill={indigo} fontSize="12" fontWeight="800">EVM 绩效监控图（当前状态：超支且滞后）</text>
        <line x1="48" y1="158" x2="395" y2="158" stroke={stroke} strokeWidth="1.5" />
        <line x1="48" y1="34" x2="48" y2="158" stroke={stroke} strokeWidth="1.5" />
        <text x="385" y="172" textAnchor="end" fill={muted} fontSize="10">时间 →</text>
        {/* BAC 虚线 */}
        <line x1="48" y1="54" x2="380" y2="54" stroke={indigo} strokeDasharray="4,3" strokeWidth="1.2" />
        <text x="44" y="57" textAnchor="end" fill={indigo} fontSize="10" fontWeight="700">BAC</text>
        {/* PV (蓝色) */}
        <path d="M 48 158 C 125 152, 200 102, 345 54" fill="none" stroke={sky} strokeWidth="2.5" />
        {/* AC (红色超支) */}
        <path d="M 48 158 C 120 140, 175 96, 225 76" fill="none" stroke={rose} strokeWidth="2.5" />
        {/* 典型 EAC 虚线 */}
        <path d="M 225 76 C 280 56, 330 40, 385 36" fill="none" stroke={rose} strokeWidth="1.8" strokeDasharray="5,3" />
        {/* EV (绿色滞后) */}
        <path d="M 48 158 C 130 154, 180 128, 225 112" fill="none" stroke={emerald} strokeWidth="2.5" />
        {/* 数据日垂线 */}
        <line x1="225" y1="34" x2="225" y2="158" stroke={muted} strokeDasharray="3,3" strokeWidth="1.2" />
        <text x="225" y="172" textAnchor="middle" fill={muted} fontSize="10">数据日期</text>
        {/* 标注点 */}
        <circle cx="225" cy="76" r="3.5" fill={rose} />
        <text x="218" y="70" textAnchor="end" fill={rose} fontSize="10" fontWeight="700">AC</text>
        <circle cx="225" cy="96" r="3.5" fill={sky} />
        <text x="233" y="96" fill={sky} fontSize="10" fontWeight="700">PV</text>
        <circle cx="225" cy="112" r="3.5" fill={emerald} />
        <text x="233" y="118" fill={emerald} fontSize="10" fontWeight="700">EV</text>
        <text x="385" y="33" textAnchor="end" fill={rose} fontSize="10" fontWeight="700">EAC(预计超支)</text>
        <text x="200" y="186" textAnchor="middle" fill={muted} fontSize="9.5">CV = EV−AC ＜ 0（超支）｜ SV = EV−PV ＜ 0（滞后）</text>

        {/* 右侧预算堆叠柱 */}
        <text x="545" y="22" textAnchor="middle" fill={amber} fontSize="12" fontWeight="800">成本基准与储备层级</text>
        <rect x="465" y="36" width="160" height="28" rx="6" fill={dk ? '#4c0519' : '#ffe4e6'} stroke={rose} strokeWidth="1.4" />
        <text x="545" y="54" textAnchor="middle" fill={rose} fontSize="10.5" fontWeight="700">管理储备（未知-未知）</text>
        <rect x="465" y="68" width="160" height="28" rx="6" fill={dk ? '#451a03' : '#fef3c7'} stroke={amber} strokeWidth="1.4" />
        <text x="545" y="86" textAnchor="middle" fill={amber} fontSize="10.5" fontWeight="700">应急储备（已知-未知）</text>
        <rect x="465" y="100" width="160" height="58" rx="6" fill={dk ? '#1e3a5f' : '#e0f2fe'} stroke={sky} strokeWidth="1.4" />
        <text x="545" y="126" textAnchor="middle" fill={sky} fontSize="11" fontWeight="700">工作包/控制账户估算</text>
        <text x="545" y="142" textAnchor="middle" fill={muted} fontSize="9.5">（不含管理储备）</text>
        <text x="458" y="114" textAnchor="end" fill={indigo} fontSize="10" fontWeight="800">BAC</text>
        <line x1="460" y1="68" x2="460" y2="158" stroke={indigo} strokeWidth="2.5" />
        <text x="545" y="176" textAnchor="middle" fill={muted} fontSize="10">项目总预算 = BAC + 管理储备</text>
      </svg>
    );
  }

  // Ch12: 控制图 + 帕累托图
  if (chapterId === 12) {
    const bars = [
      { l: '缺陷A', h: 72, p: 45 },
      { l: '缺陷B', h: 48, p: 75 },
      { l: '缺陷C', h: 22, p: 89 },
      { l: '其他', h: 16, p: 100 }
    ];
    return wrap(
      '图 12-1 · 质量控制图（±3σ 与七点规则） & 帕累托 80/20 图',
      '《教程（第4版）》第12.5节',
      <svg viewBox="0 0 680 175" className="w-full min-w-[540px] h-auto" style={{ fontFamily: F }}>
        <rect width="680" height="175" rx="12" fill={bg} />
        {/* 左侧控制图 */}
        <text x="175" y="22" textAnchor="middle" fill={indigo} fontSize="12" fontWeight="800">控制图（七点规则判定失控）</text>
        <line x1="48" y1="44" x2="315" y2="44" stroke={rose} strokeWidth="1.5" strokeDasharray="5,3" />
        <text x="44" y="48" textAnchor="end" fill={rose} fontSize="9.5" fontWeight="700">UCL</text>
        <line x1="48" y1="90" x2="315" y2="90" stroke={emerald} strokeWidth="1.5" />
        <text x="44" y="94" textAnchor="end" fill={emerald} fontSize="9.5" fontWeight="700">CL</text>
        <line x1="48" y1="136" x2="315" y2="136" stroke={rose} strokeWidth="1.5" strokeDasharray="5,3" />
        <text x="44" y="140" textAnchor="end" fill={rose} fontSize="9.5" fontWeight="700">LCL</text>
        <polyline
          points="60,82 95,78 130,72 165,68 200,64 235,60 270,56 300,36"
          fill="none"
          stroke={sky}
          strokeWidth="2"
        />
        {[[60,82],[95,78],[130,72],[165,68],[200,64],[235,60],[270,56],[300,36]].map(([x,y], i) => (
          <circle key={i} cx={x} cy={y} r="3.5" fill={i === 7 ? rose : sky} />
        ))}
        <text x="175" y="158" textAnchor="middle" fill={rose} fontSize="10" fontWeight="700">连续 7 点同侧/同向趋势，或超出 ±3σ 即失控！</text>

        {/* 右侧帕累托图 */}
        <text x="505" y="22" textAnchor="middle" fill={amber} fontSize="12" fontWeight="800">帕累托图（80/20 关键少数）</text>
        <line x1="380" y1="138" x2="635" y2="138" stroke={stroke} strokeWidth="1.5" />
        {bars.map((b, i) => (
          <g key={b.l}>
            <rect x={398 + i * 58} y={138 - b.h} width="36" height={b.h} rx="4" fill={i < 2 ? indigo : muted} />
            <text x={416 + i * 58} y="153" textAnchor="middle" fill={text} fontSize="10">{b.l}</text>
          </g>
        ))}
        <polyline
          points="416,96 474,64 532,48 590,38"
          fill="none"
          stroke={rose}
          strokeWidth="2"
        />
        <line x1="380" y1="58" x2="635" y2="58" stroke={amber} strokeDasharray="3,3" strokeWidth="1" />
        <text x="638" y="61" fill={amber} fontSize="9.5" fontWeight="700">80%</text>
        <text x="505" y="166" textAnchor="middle" fill={muted} fontSize="10">优先解决前 2 类“关键少数”问题</text>
      </svg>
    );
  }

  // Ch13: 塔克曼五阶段 + 冲突5策略二维图
  if (chapterId === 13) {
    return wrap(
      '图 13-1 · 塔克曼五阶段曲线 & 冲突管理 5 策略二维坐标',
      '《教程（第4版）》第13.6–13.7节',
      <svg viewBox="0 0 680 175" className="w-full min-w-[540px] h-auto" style={{ fontFamily: F }}>
        <rect width="680" height="175" rx="12" fill={bg} />
        <text x="180" y="22" textAnchor="middle" fill={indigo} fontSize="12" fontWeight="800">塔克曼五阶段团队绩效曲线</text>
        <path d="M 35 128 C 75 118, 95 142, 130 132 C 165 118, 200 72, 240 52 C 280 34, 300 58, 325 102" fill="none" stroke={indigo} strokeWidth="2.8" />
        {[['形成',46,118],['震荡',118,148],['规范',186,98],['成熟',250,43],['解散',316,116]].map(([t,x,y]) => (
          <text key={t as string} x={x as number} y={y as number} textAnchor="middle" fill={text} fontSize="10.5" fontWeight="700">{t as string}</text>
        ))}
        <text x="180" y="164" textAnchor="middle" fill={muted} fontSize="10">形成→震荡→规范→成熟→解散（遇成员变更可回退）</text>

        {/* 右侧冲突二维图 */}
        <text x="515" y="22" textAnchor="middle" fill={emerald} fontSize="12" fontWeight="800">冲突管理 5 策略二维坐标</text>
        <rect x="415" y="34" width="200" height="114" rx="8" fill={card} stroke={stroke} />
        <line x1="515" y1="34" x2="515" y2="148" stroke={stroke} strokeDasharray="3,3" />
        <line x1="415" y1="91" x2="615" y2="91" stroke={stroke} strokeDasharray="3,3" />
        <text x="462" y="55" textAnchor="middle" fill={rose} fontSize="11" fontWeight="700">强迫/命令</text>
        <text x="568" y="55" textAnchor="middle" fill={emerald} fontSize="11" fontWeight="800">合作/解决 ★</text>
        <text x="515" y="95" textAnchor="middle" fill={amber} fontSize="11" fontWeight="700">妥协/调解</text>
        <text x="462" y="133" textAnchor="middle" fill={muted} fontSize="11" fontWeight="700">撤退/回避</text>
        <text x="568" y="133" textAnchor="middle" fill={sky} fontSize="11" fontWeight="700">缓和/包容</text>
        <text x="515" y="164" textAnchor="middle" fill={muted} fontSize="10">横轴：关注他人（合作度）→ ｜ 纵轴：坚持自我 ↑</text>
      </svg>
    );
  }

  // Ch14: 沟通模型 + 渠道对比图
  if (chapterId === 14) {
    const n4 = [[450,60],[520,60],[520,120],[450,120]];
    const n6 = [0,1,2,3,4,5].map(i => [590 + 42*Math.cos(i*Math.PI/3), 90 + 42*Math.sin(i*Math.PI/3)]);
    return wrap(
      '图 14-1 · 沟通模型 & 沟通渠道数爆炸对比（n=4 → 6条 vs n=6 → 15条）',
      '《教程（第4版）》第14.1–14.3节',
      <svg viewBox="0 0 680 155" className="w-full min-w-[540px] h-auto" style={{ fontFamily: F }}>
        <rect width="680" height="155" rx="12" fill={bg} />
        <rect x="26" y="42" width="76" height="36" rx="8" fill={indigo} />
        <text x="64" y="64" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">发送方</text>
        <text x="122" y="55" textAnchor="middle" fill={muted} fontSize="9.5">编码</text>
        <text x="122" y="68" textAnchor="middle" fill={indigo} fontSize="14" fontWeight="800">→</text>
        <rect x="142" y="42" width="108" height="36" rx="8" fill={dk ? '#451a03' : '#fef3c7'} stroke={amber} />
        <text x="196" y="64" textAnchor="middle" fill={amber} fontSize="11" fontWeight="700">媒介 + 噪声⚡</text>
        <text x="270" y="55" textAnchor="middle" fill={muted} fontSize="9.5">解码</text>
        <text x="270" y="68" textAnchor="middle" fill={indigo} fontSize="14" fontWeight="800">→</text>
        <rect x="290" y="42" width="76" height="36" rx="8" fill={emerald} />
        <text x="328" y="64" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">接收方</text>
        <path d="M 328 78 L 328 112 L 64 112 L 64 78" fill="none" stroke={sky} strokeWidth="1.6" strokeDasharray="4,3" />
        <text x="196" y="106" textAnchor="middle" fill={sky} fontSize="10.5" fontWeight="700">← 反馈确认（防止误解）</text>

        {/* n=4 */}
        {n4.map((a,i) => n4.slice(i+1).map((b,j) => <line key={`a${i}-${j}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={indigo} strokeWidth="1.4" />))}
        {n4.map(([x,y],i) => <circle key={i} cx={x} cy={y} r="5" fill={indigo} />)}
        <text x="485" y="142" textAnchor="middle" fill={text} fontSize="10.5" fontWeight="700">n=4 → 6 条</text>

        {/* n=6 */}
        {n6.map((a,i) => n6.slice(i+1).map((b,j) => <line key={`b${i}-${j}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={rose} strokeWidth="1" opacity="0.7" />))}
        {n6.map(([x,y],i) => <circle key={i} cx={x} cy={y} r="4.5" fill={rose} />)}
        <text x="590" y="142" textAnchor="middle" fill={rose} fontSize="10.5" fontWeight="700">n=6 → 15 条</text>
      </svg>
    );
  }

  // Ch15: 风险概率与影响 5x5 热力矩阵
  if (chapterId === 15) {
    const pLabels = ['很高 0.9', '高 0.7', '中 0.5', '低 0.3', '很低 0.1'];
    const iLabels = ['0.05', '0.1', '0.2', '0.4', '0.8'];
    const pVals = [0.9, 0.7, 0.5, 0.3, 0.1];
    const iVals = [0.05, 0.1, 0.2, 0.4, 0.8];
    return wrap(
      '图 15-1 · 风险概率和影响矩阵（P × I 定性优先级热力图）',
      '《教程（第4版）》第15.5节',
      <div className="overflow-x-auto">
        <table className="w-full min-w-[440px] text-[11px] border-collapse text-center">
          <thead>
            <tr className={dk ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-700'}>
              <th className="p-1.5 border border-slate-300 dark:border-slate-700">概率 \ 影响</th>
              {iLabels.map((lbl) => <th key={lbl} className="p-1.5 border border-slate-300 dark:border-slate-700">{lbl}</th>)}
            </tr>
          </thead>
          <tbody>
            {pVals.map((p, r) => (
              <tr key={p}>
                <td className={`p-1.5 font-bold border border-slate-300 dark:border-slate-700 ${dk ? 'bg-slate-800' : 'bg-slate-50'}`}>{pLabels[r]}</td>
                {iVals.map((iv) => {
                  const score = Number((p * iv).toFixed(2));
                  const cls = score >= 0.18
                    ? 'bg-rose-500/85 text-white font-extrabold'
                    : score >= 0.06
                    ? 'bg-amber-400/80 text-slate-900 font-bold'
                    : 'bg-emerald-500/30 text-emerald-900 dark:text-emerald-200';
                  return (
                    <td key={iv} className={`p-1.5 border border-slate-300 dark:border-slate-700 font-mono ${cls}`}>
                      {score}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="text-[10px] text-slate-500 mt-1.5">
          红区(≥0.18)=高风险优先应对 ｜ 黄区(0.06–0.17)=中风险 ｜ 绿区(＜0.06)=低风险放入观察清单
        </div>
      </div>
    );
  }

  // Ch16: 合同风险光谱 + FPIF PTA 折点图
  if (chapterId === 16) {
    return wrap(
      '图 16-1 · 合同类型风险光谱图 & FPIF 最高限价点（PTA）折点图',
      '《教程（第4版）》第16.6.1节',
      <svg viewBox="0 0 680 175" className="w-full min-w-[540px] h-auto" style={{ fontFamily: F }}>
        <rect width="680" height="175" rx="12" fill={bg} />
        <text x="175" y="24" textAnchor="middle" fill={indigo} fontSize="12" fontWeight="800">买卖双方成本风险光谱</text>
        <defs>
          <linearGradient id="riskGrad" x1="0" x2="1">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#f43f5e" />
          </linearGradient>
        </defs>
        <rect x="24" y="42" width="302" height="24" rx="12" fill="url(#riskGrad)" />
        <text x="36" y="58" fill="#fff" fontSize="10" fontWeight="800">FFP 固定总价</text>
        <text x="175" y="58" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800">T&amp;M 工料</text>
        <text x="314" y="58" textAnchor="end" fill="#fff" fontSize="10" fontWeight="800">CPPC 成本</text>
        <text x="24" y="84" fill={emerald} fontSize="10.5" fontWeight="700">卖方风险最高 ↑（买方最稳）</text>
        <text x="326" y="84" textAnchor="end" fill={rose} fontSize="10.5" fontWeight="700">买方风险最高 ↑</text>
        <rect x="24" y="102" width="302" height="50" rx="8" fill={card} stroke={stroke} />
        <text x="175" y="122" textAnchor="middle" fill={text} fontSize="10.5" fontWeight="700">范围越清晰 → 越选 FFP 总价合同</text>
        <text x="175" y="140" textAnchor="middle" fill={muted} fontSize="10">研发/范围不清 → 选成本补偿或 T&amp;M（设上限）</text>

        {/* 右侧 PTA 折点 */}
        <text x="515" y="24" textAnchor="middle" fill={amber} fontSize="12" fontWeight="800">FPIF 合同 PTA 折点（总价封顶）</text>
        <line x1="382" y1="142" x2="648" y2="142" stroke={stroke} strokeWidth="1.5" />
        <line x1="382" y1="38" x2="382" y2="142" stroke={stroke} strokeWidth="1.5" />
        <line x1="382" y1="54" x2="640" y2="54" stroke={rose} strokeDasharray="4,3" strokeWidth="1.4" />
        <text x="640" y="49" textAnchor="end" fill={rose} fontSize="9.5" fontWeight="700">最高限价 Ceiling</text>
        <polyline points="395,126 530,54 635,54" fill="none" stroke={indigo} strokeWidth="2.6" />
        <line x1="530" y1="54" x2="530" y2="142" stroke={amber} strokeDasharray="3,3" strokeWidth="1.4" />
        <circle cx="530" cy="54" r="4" fill={amber} />
        <text x="530" y="156" textAnchor="middle" fill={amber} fontSize="10.5" fontWeight="800">PTA（总价最高限价点）</text>
        <text x="585" y="72" textAnchor="middle" fill={rose} fontSize="9.5">卖方100%担超支</text>
      </svg>
    );
  }

  // Ch17: 权力利益方格 + 凸显模型韦恩图
  if (chapterId === 17) {
    return wrap(
      '图 17-1 · 干系人权力/利益方格 & 凸显模型三圆韦恩图',
      '《教程（第4版）》第17.3节',
      <svg viewBox="0 0 680 175" className="w-full min-w-[540px] h-auto" style={{ fontFamily: F }}>
        <rect width="680" height="175" rx="12" fill={bg} />
        {/* 2x2 权力/利益 */}
        <text x="175" y="22" textAnchor="middle" fill={indigo} fontSize="12" fontWeight="800">权力 / 利益方格</text>
        <rect x="45" y="34" width="130" height="58" rx="6" fill={dk ? '#451a03' : '#fef3c7'} stroke={amber} />
        <text x="110" y="59" textAnchor="middle" fill={amber} fontSize="11.5" fontWeight="800">令其满意</text>
        <text x="110" y="76" textAnchor="middle" fill={muted} fontSize="9.5">高权力 · 低利益</text>
        <rect x="179" y="34" width="130" height="58" rx="6" fill={dk ? '#4c0519' : '#ffe4e6'} stroke={rose} strokeWidth="1.8" />
        <text x="244" y="59" textAnchor="middle" fill={rose} fontSize="11.5" fontWeight="800">重点管理 ★</text>
        <text x="244" y="76" textAnchor="middle" fill={muted} fontSize="9.5">高权力 · 高利益</text>
        <rect x="45" y="96" width="130" height="58" rx="6" fill={card} stroke={stroke} />
        <text x="110" y="121" textAnchor="middle" fill={muted} fontSize="11.5" fontWeight="700">监督</text>
        <text x="110" y="138" textAnchor="middle" fill={muted} fontSize="9.5">低权力 · 低利益</text>
        <rect x="179" y="96" width="130" height="58" rx="6" fill={dk ? '#064e3b' : '#d1fae5'} stroke={emerald} />
        <text x="244" y="121" textAnchor="middle" fill={emerald} fontSize="11.5" fontWeight="800">随时告知</text>
        <text x="244" y="138" textAnchor="middle" fill={muted} fontSize="9.5">低权力 · 高利益</text>
        <text x="177" y="168" textAnchor="middle" fill={muted} fontSize="9.5">横轴：利益 → ｜ 纵轴：权力 ↑</text>

        {/* 右侧凸显模型 */}
        <text x="515" y="22" textAnchor="middle" fill={sky} fontSize="12" fontWeight="800">凸显模型（三圆韦恩图）</text>
        <circle cx="485" cy="84" r="46" fill={indigo} fillOpacity="0.22" stroke={indigo} strokeWidth="1.6" />
        <circle cx="545" cy="84" r="46" fill={rose} fillOpacity="0.22" stroke={rose} strokeWidth="1.6" />
        <circle cx="515" cy="120" r="46" fill={emerald} fillOpacity="0.22" stroke={emerald} strokeWidth="1.6" />
        <text x="458" y="64" textAnchor="middle" fill={indigo} fontSize="11" fontWeight="700">权力</text>
        <text x="572" y="64" textAnchor="middle" fill={rose} fontSize="11" fontWeight="700">紧迫性</text>
        <text x="515" y="152" textAnchor="middle" fill={emerald} fontSize="11" fontWeight="700">合法性</text>
        <text x="515" y="97" textAnchor="middle" fill={text} fontSize="10.5" fontWeight="800">核心</text>
      </svg>
    );
  }

  // Ch18: 八大绩效域协同环形拓扑图
  if (chapterId === 18) {
    const names = ['干系人', '团队', '开发方法', '规划', '项目工作', '交付', '度量', '不确定性'];
    return wrap(
      '图 18-1 · 项目八大绩效域协同交互拓扑图（第4版核心）',
      '《教程（第4版）》第18章',
      <svg viewBox="0 0 660 220" className="w-full min-w-[500px] h-auto" style={{ fontFamily: F }}>
        <rect width="660" height="220" rx="12" fill={bg} />
        <circle cx="330" cy="110" r="78" fill="none" stroke={stroke} strokeWidth="2" strokeDasharray="5,4" />
        <circle cx="330" cy="110" r="38" fill={indigo} />
        <text x="330" y="106" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="800">价值交付</text>
        <text x="330" y="121" textAnchor="middle" fill="#e0e7ff" fontSize="9.5">12 项原则</text>
        {names.map((nm, i) => {
          const ang = (i * Math.PI) / 4 - Math.PI / 2;
          const x = 330 + Math.cos(ang) * 145;
          const y = 110 + Math.sin(ang) * 76;
          return (
            <g key={nm}>
              <line x1="330" y1="110" x2={x} y2={y} stroke={indigo} strokeOpacity="0.3" strokeWidth="1.5" />
              <rect x={x - 42} y={y - 16} width="84" height="32" rx="16" fill={card} stroke={i === 5 || i === 6 || i === 7 ? rose : indigo} strokeWidth="1.6" />
              <text x={x} y={y + 4} textAnchor="middle" fill={text} fontSize="11.5" fontWeight="700">{nm}</text>
            </g>
          );
        })}
      </svg>
    );
  }

  // Ch19: 三大配置库权限流转图
  if (chapterId === 19) {
    return wrap(
      '图 19-1 · 三大配置库权限隔离与版本演进流程图',
      '《教程（第4版）》第19.1节',
      <svg viewBox="0 0 660 140" className="w-full min-w-[500px] h-auto" style={{ fontFamily: F }}>
        <rect width="660" height="140" rx="12" fill={bg} />
        {[
          { t: '开发库（动态库）', s: '版本：0.YZ（草稿）', p: '开发人员自由读写', c: sky },
          { t: '受控库（主库）★', s: '版本：X.YZ（修改）/ X.Y', p: 'CMO管理 · 须变更审批', c: indigo },
          { t: '产品库（静态库）', s: '版本：X.Y（正式交付）', p: '严格只读 · 禁止直改', c: emerald }
        ].map((box, i) => (
          <g key={box.t}>
            <rect x={22 + i * 214} y="24" width="188" height="74" rx="10" fill={card} stroke={box.c} strokeWidth="2" />
            <text x={116 + i * 214} y="48" textAnchor="middle" fill={box.c} fontSize="12" fontWeight="800">{box.t}</text>
            <text x={116 + i * 214} y="68" textAnchor="middle" fill={text} fontSize="10.5" fontWeight="700">{box.s}</text>
            <text x={116 + i * 214} y="86" textAnchor="middle" fill={muted} fontSize="10">{box.p}</text>
            {i < 2 && <text x={223 + i * 214} y="66" textAnchor="middle" fill={rose} fontSize="16" fontWeight="800">⇄</text>}
          </g>
        ))}
        <text x="330" y="122" textAnchor="middle" fill={muted} fontSize="10">入库/检出铁律：提交变更申请 → CCB批准 → CMO授权检出 → 评审测试通过后升版检入</text>
      </svg>
    );
  }

  // Ch20: 项目/项目集/项目组合/OPM 金字塔图
  if (chapterId === 20) {
    return wrap(
      '图 20-1 · 组织级项目管理（OPM）层级关系金字塔',
      '《教程（第4版）》第20.1–20.3节',
      <svg viewBox="0 0 660 158" className="w-full min-w-[500px] h-auto" style={{ fontFamily: F }}>
        <rect width="660" height="158" rx="12" fill={bg} />
        <polygon points="330,12 200,52 460,52" fill={rose} opacity="0.88" />
        <text x="330" y="42" textAnchor="middle" fill="#fff" fontSize="11.5" fontWeight="800">组织战略与愿景</text>
        <polygon points="196,56 464,56 510,92 150,92" fill={indigo} opacity="0.88" />
        <text x="330" y="79" textAnchor="middle" fill="#fff" fontSize="11.5" fontWeight="800">项目组合（做正确的事 · 资源排序 · 可不关联）</text>
        <polygon points="146,96 514,96 558,132 102,132" fill={sky} opacity="0.9" />
        <text x="330" y="119" textAnchor="middle" fill="#fff" fontSize="11.5" fontWeight="800">项目集（必须相互关联 · 获取协同收益）</text>
        <rect x="64" y="135" width="532" height="19" rx="5" fill={emerald} />
        <text x="330" y="148" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="800">单个项目（把事做对 · 交付具体成果）</text>
      </svg>
    );
  }

  // Ch21: 现金流量图 + 线性规划可行域交点图
  if (chapterId === 21) {
    return wrap(
      '图 21-1 · 工程经济现金流量图 & 线性规划可行域最优交点图',
      '《教程（第4版）》第21.1–21.2节',
      <svg viewBox="0 0 680 175" className="w-full min-w-[540px] h-auto" style={{ fontFamily: F }}>
        <rect width="680" height="175" rx="12" fill={bg} />
        {/* 左侧现金流量图 */}
        <text x="170" y="22" textAnchor="middle" fill={indigo} fontSize="12" fontWeight="800">现金流量图（向下流出/向上流入）</text>
        <line x1="36" y1="100" x2="310" y2="100" stroke={text} strokeWidth="1.8" />
        {[0, 1, 2, 3].map((yr) => (
          <text key={yr} x={56 + yr * 75} y="114" textAnchor="middle" fill={muted} fontSize="10">{yr}</text>
        ))}
        {/* 初始流出 -100 */}
        <line x1="56" y1="100" x2="56" y2="148" stroke={rose} strokeWidth="3" />
        <text x="56" y="162" textAnchor="middle" fill={rose} fontSize="10" fontWeight="700">-100</text>
        {/* 流入 40/50/60 */}
        {[[1,40,34],[2,50,46],[3,60,58]].map(([yr,val,h]) => (
          <g key={yr}>
            <line x1={56 + yr * 75} y1="100" x2={56 + yr * 75} y2={100 - h} stroke={emerald} strokeWidth="3" />
            <text x={56 + yr * 75} y={92 - h} textAnchor="middle" fill={emerald} fontSize="10" fontWeight="700">+{val}</text>
          </g>
        ))}

        {/* 右侧线性规划可行域 */}
        <text x="515" y="22" textAnchor="middle" fill={amber} fontSize="12" fontWeight="800">线性规划：最优解必在可行域顶点！</text>
        <line x1="405" y1="145" x2="625" y2="145" stroke={text} strokeWidth="1.5" />
        <line x1="405" y1="36" x2="405" y2="145" stroke={text} strokeWidth="1.5" />
        <polygon points="405,145 405,72 485,84 555,145" fill={indigo} fillOpacity="0.22" stroke={indigo} strokeWidth="1.5" />
        <line x1="395" y1="70" x2="600" y2="100" stroke={sky} strokeWidth="1.3" strokeDasharray="3,2" />
        <line x1="435" y1="40" x2="568" y2="156" stroke={rose} strokeWidth="1.3" strokeDasharray="3,2" />
        <circle cx="485" cy="84" r="5" fill={rose} />
        <text x="498" y="79" fill={rose} fontSize="10.5" fontWeight="800">最优交点</text>
        <text x="515" y="164" textAnchor="middle" fill={muted} fontSize="10">联立约束边界方程求交点，代入目标函数 Z 比大小</text>
      </svg>
    );
  }

  // Ch22: BSC 因果链
  if (chapterId === 22) {
    return wrap(
      '图 22-1 · 平衡计分卡（BSC）四维度战略因果链',
      '《教程（第4版）》第22.2节',
      <svg viewBox="0 0 660 110" className="w-full min-w-[500px] h-auto" style={{ fontFamily: F }}>
        <rect width="660" height="110" rx="12" fill={bg} />
        {[
          { t: '学习与成长', s: '人才/信息/文化', c: emerald },
          { t: '内部业务流程', s: '效率/质量/创新', c: sky },
          { t: '客户维度', s: '满意度/留存率', c: amber },
          { t: '财务维度', s: '营收/利润/ROI', c: rose }
        ].map((d, i) => (
          <g key={d.t}>
            <rect x={22 + i * 158} y="24" width="136" height="54" rx="10" fill={card} stroke={d.c} strokeWidth="1.8" />
            <text x={90 + i * 158} y="47" textAnchor="middle" fill={d.c} fontSize="12" fontWeight="800">{d.t}</text>
            <text x={90 + i * 158} y="65" textAnchor="middle" fill={muted} fontSize="10">{d.s}</text>
            {i < 3 && <text x={169 + i * 158} y="56" textAnchor="middle" fill={indigo} fontSize="16" fontWeight="800">→</text>}
          </g>
        ))}
        <text x="330" y="98" textAnchor="middle" fill={muted} fontSize="10">因果驱动顺序：学 → 内 → 客 → 财（平衡短期财务指标与长期战略能力）</text>
      </svg>
    );
  }

  // Ch23: SECI 螺旋转化四象限
  if (chapterId === 23) {
    return wrap(
      '图 23-1 · 野中郁次郎知识转化 SECI 模型（四象限闭环）',
      '《教程（第4版）》第23.3.3节',
      <svg viewBox="0 0 660 155" className="w-full min-w-[500px] h-auto" style={{ fontFamily: F }}>
        <rect width="660" height="155" rx="12" fill={bg} />
        <rect x="65" y="20" width="245" height="50" rx="10" fill={dk ? '#1e1b4b' : '#eef2ff'} stroke={indigo} strokeWidth="1.6" />
        <text x="187" y="42" textAnchor="middle" fill={indigo} fontSize="12" fontWeight="800">S 潜移默化（隐 → 隐）</text>
        <text x="187" y="59" textAnchor="middle" fill={muted} fontSize="10">师带徒 · 观察模仿 · 共情体验</text>

        <rect x="350" y="20" width="245" height="50" rx="10" fill={dk ? '#064e3b' : '#d1fae5'} stroke={emerald} strokeWidth="1.6" />
        <text x="472" y="42" textAnchor="middle" fill={emerald} fontSize="12" fontWeight="800">E 外部明示（隐 → 显）</text>
        <text x="472" y="59" textAnchor="middle" fill={muted} fontSize="10">写操作手册 · 复盘文档 · 建模</text>

        <rect x="65" y="85" width="245" height="50" rx="10" fill={dk ? '#451a03' : '#fef3c7'} stroke={amber} strokeWidth="1.6" />
        <text x="187" y="107" textAnchor="middle" fill={amber} fontSize="12" fontWeight="800">I 内部升华（显 → 隐）</text>
        <text x="187" y="124" textAnchor="middle" fill={muted} fontSize="10">学手册 → 实操融会贯通</text>

        <rect x="350" y="85" width="245" height="50" rx="10" fill={dk ? '#0c4a6e' : '#e0f2fe'} stroke={sky} strokeWidth="1.6" />
        <text x="472" y="107" textAnchor="middle" fill={sky} fontSize="12" fontWeight="800">C 汇总组合（显 → 显）</text>
        <text x="472" y="124" textAnchor="middle" fill={muted} fontSize="10">归档知识库 · 分类检索 · 培训课件</text>

        <text x="330" y="50" textAnchor="middle" fill={emerald} fontSize="16" fontWeight="800">→</text>
        <text x="472" y="82" textAnchor="middle" fill={sky} fontSize="14" fontWeight="800">↓</text>
        <text x="330" y="115" textAnchor="middle" fill={amber} fontSize="16" fontWeight="800">←</text>
        <text x="187" y="82" textAnchor="middle" fill={indigo} fontSize="14" fontWeight="800">↑</text>
      </svg>
    );
  }

  // Ch24: 我国五级标准层级金字塔图
  return wrap(
    '图 24-1 · 我国五级标准体系金字塔（上位约束下位）',
    '《教程（第4版）》第24.2节',
    <svg viewBox="0 0 660 160" className="w-full min-w-[500px] h-auto" style={{ fontFamily: F }}>
      <rect width="660" height="160" rx="12" fill={bg} />
      {[
        { lbl: '国家标准（GB 强制 / GB/T 推荐）', w: 230, c: rose },
        { lbl: '行业标准（如 YD/T、JR/T）', w: 300, c: amber },
        { lbl: '地方标准（DB）', w: 370, c: sky },
        { lbl: '团体标准（T/）', w: 440, c: indigo },
        { lbl: '企业标准（Q/ · 须严于或等于上级强制标）', w: 510, c: emerald }
      ].map((lv, i) => (
        <g key={lv.lbl}>
          <rect x={330 - lv.w / 2} y={12 + i * 28} width={lv.w} height="24" rx="6" fill={lv.c} opacity={dk ? 0.86 : 0.92} />
          <text x="330" y={28 + i * 28} textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">{lv.lbl}</text>
        </g>
      ))}
    </svg>
  );
};
