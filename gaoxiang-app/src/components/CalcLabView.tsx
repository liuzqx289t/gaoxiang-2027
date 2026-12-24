import React, { useState, useEffect } from 'react';
import {
  Calculator,
  GitBranch,
  Activity,
  CheckCircle2,
  Eye,
  Lightbulb,
  Sparkles
} from 'lucide-react';
import { CALCULATION_DRILLS } from '../data/calculationsAndCases';
import type { StudyProgressState } from '../types';

interface CalcLabViewProps {
  progress: StudyProgressState;
  initialSubTab?: string;
  onToggleCalcDone: (calcId: string) => void;
}

interface CpmNode {
  id: string;
  label: string;
  dur: number;
  es: number;
  ef: number;
  ls: number;
  lf: number;
  tf: number;
  ff: number;
  critical: boolean;
  x: number;
  y: number;
  explain: string;
}

const CPM_DEMO_NODES: CpmNode[] = [
  {
    id: 'A',
    label: '需求分析 A',
    dur: 4,
    es: 0,
    ef: 4,
    ls: 0,
    lf: 4,
    tf: 0,
    ff: 0,
    critical: true,
    x: 40,
    y: 120,
    explain: '起点活动，ES=0，EF=0+4=4；逆推 LF=min(B的LS=4, C的LS=6)=4，总时差TF=0，在关键路径上。'
  },
  {
    id: 'B',
    label: '核心研发 B',
    dur: 6,
    es: 4,
    ef: 10,
    ls: 4,
    lf: 10,
    tf: 0,
    ff: 0,
    critical: true,
    x: 230,
    y: 45,
    explain: '紧前为A，ES=4，EF=10；逆推受紧后D(LS=10)约束，TF=0，属于关键活动，一天都不能延误！'
  },
  {
    id: 'C',
    label: '界面设计 C',
    dur: 5,
    es: 4,
    ef: 9,
    ls: 6,
    lf: 11,
    tf: 2,
    ff: 0,
    critical: false,
    x: 230,
    y: 195,
    explain: '非关键活动！总时差TF=6-4=2天；但自由时差FF=紧后E的ES(9)-本EF(9)=0天（延迟1天就会挤占E的开始时间，但只要不超过2天就不影响总工期）！'
  },
  {
    id: 'D',
    label: '系统联调 D',
    dur: 5,
    es: 10,
    ef: 15,
    ls: 10,
    lf: 15,
    tf: 0,
    ff: 0,
    critical: true,
    x: 430,
    y: 45,
    explain: '紧前为B，ES=10，EF=15；决定紧后F的ES=max(15,13)=15，总时差TF=0，关键活动。'
  },
  {
    id: 'E',
    label: '操作手册 E',
    dur: 4,
    es: 9,
    ef: 13,
    ls: 11,
    lf: 15,
    tf: 2,
    ff: 2,
    critical: false,
    x: 430,
    y: 195,
    explain: '总时差TF=11-9=2天；自由时差FF=紧后F的ES(15)-本EF(13)=2天（自己有2天宽裕时间，且不影响F最早开始）！'
  },
  {
    id: 'F',
    label: '上线验收 F',
    dur: 3,
    es: 15,
    ef: 18,
    ls: 15,
    lf: 18,
    tf: 0,
    ff: 0,
    critical: true,
    x: 620,
    y: 120,
    explain: '终点活动，多紧前顺推取最大：ES=max(D的EF=15, E的EF=13)=15，总工期=15+3=18天！关键路径 A→B→D→F。'
  }
];

export const CalcLabView: React.FC<CalcLabViewProps> = ({
  progress,
  initialSubTab,
  onToggleCalcDone
}) => {
  const [subTab, setSubTab] = useState<'evm' | 'cpm' | 'pert' | 'drills'>('evm');

  // EVM Lab State
  const [bac, setBac] = useState<number>(200);
  const [pv, setPv] = useState<number>(80);
  const [ev, setEv] = useState<number>(70);
  const [ac, setAc] = useState<number>(80);

  // CPM Lab State
  const [highlightCritical, setHighlightCritical] = useState<boolean>(true);
  const [selectedNode, setSelectedNode] = useState<CpmNode>(CPM_DEMO_NODES[2]);

  // PERT Lab State
  const [optO, setOptO] = useState<number>(6);
  const [mostM, setMostM] = useState<number>(9);
  const [pessP, setPessP] = useState<number>(18);

  // Drills State
  const [activeDrillId, setActiveDrillId] = useState<string>(CALCULATION_DRILLS[0].id);
  const [showHints, setShowHints] = useState<boolean>(false);
  const [showSolution, setShowSolution] = useState<boolean>(false);
  const [scratch, setScratch] = useState<string>('');

  useEffect(() => {
    if (
      initialSubTab === 'evm' ||
      initialSubTab === 'cpm' ||
      initialSubTab === 'pert' ||
      initialSubTab === 'drills'
    ) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  const dk = progress.darkMode;

  // EVM Derived Metrics
  const cv = ev - ac;
  const sv = ev - pv;
  const cpi = ac > 0 ? ev / ac : 0;
  const spi = pv > 0 ? ev / pv : 0;
  const eacNonTypical = ac + (bac - ev);
  const eacTypical = cpi > 0 ? bac / cpi : 0;
  const eacBoth = cpi * spi > 0 ? ac + (bac - ev) / (cpi * spi) : 0;
  const tcpi = bac - ac !== 0 ? (bac - ev) / (bac - ac) : 0;

  const evmStatusText = `${sv > 0 ? '进度超前' : sv < 0 ? '进度落后' : '进度持平'} · ${
    cv > 0 ? '成本节约' : cv < 0 ? '成本超支' : '成本持平'
  }`;

  // PERT Derived Metrics
  const pertTE = (optO + 4 * mostM + pessP) / 6;
  const pertSigma = Math.max(0, (pessP - optO) / 6);
  const pertVar = pertSigma * pertSigma;

  const activeDrill = CALCULATION_DRILLS.find((d) => d.id === activeDrillId) || CALCULATION_DRILLS[0];
  const isDrillDone = progress.completedCalcIds.includes(activeDrill.id);

  return (
    <div className="space-y-4">
      {/* Sub-tabs */}
      <div className={`rounded-2xl border p-2 flex flex-wrap gap-1.5 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
        {[
          { id: 'evm', label: '挣值管理(EVM)交互实验室', icon: Calculator },
          { id: 'cpm', label: '关键路径(CPM)可视化图解', icon: GitBranch },
          { id: 'pert', label: '三点估算(PERT)概率器', icon: Activity },
          { id: 'drills', label: `真题分步计算实战 (${progress.completedCalcIds.length}/${CALCULATION_DRILLS.length})`, icon: Sparkles }
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id as typeof subTab)}
              className={`flex-1 min-w-[155px] inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                subTab === t.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : dk
                  ? 'text-slate-300 hover:bg-slate-700'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: EVM Interactive Lab */}
      {subTab === 'evm' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className={`lg:col-span-5 rounded-2xl border p-5 space-y-4 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="space-y-1.5">
              <h2 className="font-bold text-base">拖拽滑块，零基础 3 分钟彻底秒懂挣值管理</h2>
              <span className="inline-block px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                出处：第4版官方教材·第11章挣值管理（EVM）经典模型
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                口诀：所有偏差都是 EV 减别人，所有指数都是 EV 除以别人；大于 0 / 大于 1 就是好！
              </p>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '真题经典(落后超支)', b: 200, p: 80, e: 70, a: 80 },
                { label: '理想状态(超前节约)', b: 200, p: 80, e: 95, a: 85 },
                { label: '花少干更少陷阱', b: 100, p: 50, e: 30, a: 40 }
              ].map((pre) => (
                <button
                  key={pre.label}
                  onClick={() => {
                    setBac(pre.b);
                    setPv(pre.p);
                    setEv(pre.e);
                    setAc(pre.a);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold hover:opacity-80 cursor-pointer"
                >
                  {pre.label}
                </button>
              ))}
            </div>

            {[
              { label: 'BAC（成本基准/完工预算，万元）', val: bac, set: setBac, max: 500 },
              { label: 'PV（截至当前计划值，万元）', val: pv, set: setPv, max: bac },
              { label: 'EV（实际已完成工作挣值，万元）', val: ev, set: setEv, max: bac },
              { label: 'AC（实际花费成本，万元）', val: ac, set: setAc, max: Math.round(bac * 1.5) }
            ].map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{item.label}</span>
                  <input
                    type="number"
                    min={1}
                    value={item.val}
                    onChange={(e) => item.set(Math.max(1, Number(e.target.value) || 1))}
                    className={`w-20 text-right px-2 py-0.5 rounded border font-mono ${
                      dk ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
                <input
                  type="range"
                  min={1}
                  max={Math.max(item.max, item.val)}
                  value={item.val}
                  onChange={(e) => item.set(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
            ))}
          </div>

          <div className={`lg:col-span-7 rounded-2xl border p-5 space-y-4 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-base">实时绩效诊断与规范得分步骤</h3>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  cv >= 0 && sv >= 0
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                }`}
              >
                诊断结论：{evmStatusText}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { k: 'CV (EV-AC)', v: `${cv.toFixed(1)}万`, good: cv >= 0 },
                { k: 'SV (EV-PV)', v: `${sv.toFixed(1)}万`, good: sv >= 0 },
                { k: 'CPI (EV/AC)', v: cpi.toFixed(3), good: cpi >= 1 },
                { k: 'SPI (EV/PV)', v: spi.toFixed(3), good: spi >= 1 }
              ].map((m) => (
                <div
                  key={m.k}
                  className={`p-3 rounded-xl border ${
                    m.good
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                      : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800'
                  }`}
                >
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{m.k}</div>
                  <div className={`text-xl font-extrabold font-mono mt-0.5 ${m.good ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
                    {m.v}
                  </div>
                </div>
              ))}
            </div>

            <div className={`p-4 rounded-xl space-y-2 text-xs font-mono leading-relaxed ${dk ? 'bg-slate-900' : 'bg-slate-50 border border-slate-200'}`}>
              <div className="font-sans font-bold text-sm text-indigo-600 dark:text-indigo-400 mb-1">
                📝 考场自动生成的满分预测公式步骤：
              </div>
              <div>1) 非典型偏差（今后按原计划效率）：EAC = AC + (BAC - EV) = {ac} + ({bac} - {ev}) = <strong>{eacNonTypical.toFixed(2)} 万元</strong></div>
              <div>2) 典型偏差（继续按当前CPI效率）：EAC = BAC / CPI = {bac} / {cpi.toFixed(3)} = <strong>{eacTypical.toFixed(2)} 万元</strong></div>
              <div>3) 同时受CPI与SPI影响：EAC = AC + (BAC - EV) / (CPI × SPI) = <strong>{eacBoth.toFixed(2)} 万元</strong></div>
              <div>4) 完工偏差（按典型）：VAC = BAC - EAC = {bac} - {eacTypical.toFixed(2)} = <strong>{(bac - eacTypical).toFixed(2)} 万元</strong></div>
              <div>5) 完工尚需绩效指数：TCPI = (BAC - EV) / (BAC - AC) = <strong>{tcpi.toFixed(3)}</strong> {tcpi > 1 ? '（需提升后续省钱效率！）' : '（资金充裕较易达标）'}</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CPM Visual SVG Explorer */}
      {subTab === 'cpm' && (
        <div className={`rounded-2xl border p-5 space-y-4 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-bold text-base">关键路径法（CPM）单代号六标时可视化图解</h2>
                <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                  出处：第4版官方教材·第10章六标时经典网络图模型
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                记住口诀：<strong>顺推算最早（多紧前取最大），逆推算最迟（多紧后取最小），TF=0 连起来就是关键路径！</strong>点击任意节点查看推算细节。
              </p>
            </div>
            <button
              onClick={() => setHighlightCritical((v) => !v)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                highlightCritical ? 'bg-rose-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              {highlightCritical ? '已标红关键路径 (A→B→D→F = 18天)' : '点击标红关键路径'}
            </button>
          </div>

          <div className={`rounded-xl border p-3 overflow-x-auto ${dk ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
            <svg viewBox="0 0 780 310" className="w-full min-w-[660px] h-auto">
              <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#94a3b8" />
                </marker>
                <marker id="arrowCrit" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#e11d48" />
                </marker>
              </defs>

              {/* Edges */}
              {[
                { x1: 170, y1: 155, x2: 230, y2: 85, crit: true },
                { x1: 170, y1: 175, x2: 230, y2: 235, crit: false },
                { x1: 360, y1: 85, x2: 430, y2: 85, crit: true },
                { x1: 360, y1: 235, x2: 430, y2: 235, crit: false },
                { x1: 560, y1: 85, x2: 620, y2: 155, crit: true },
                { x1: 560, y1: 235, x2: 620, y2: 175, crit: false }
              ].map((e, i) => (
                <line
                  key={i}
                  x1={e.x1}
                  y1={e.y1}
                  x2={e.x2}
                  y2={e.y2}
                  stroke={highlightCritical && e.crit ? '#e11d48' : '#94a3b8'}
                  strokeWidth={highlightCritical && e.crit ? 3 : 2}
                  markerEnd={highlightCritical && e.crit ? 'url(#arrowCrit)' : 'url(#arrow)'}
                />
              ))}

              {/* Nodes */}
              {CPM_DEMO_NODES.map((n) => {
                const isCrit = highlightCritical && n.critical;
                const isSel = selectedNode.id === n.id;
                return (
                  <g
                    key={n.id}
                    transform={`translate(${n.x}, ${n.y})`}
                    onClick={() => setSelectedNode(n)}
                    className="cursor-pointer"
                  >
                    <rect
                      width="130"
                      height="82"
                      rx="10"
                      fill={dk ? '#1e293b' : '#ffffff'}
                      stroke={isSel ? '#4f46e5' : isCrit ? '#e11d48' : '#cbd5e1'}
                      strokeWidth={isSel ? 3 : isCrit ? 2.5 : 1.5}
                    />
                    {/* Top row ES | DU | EF */}
                    <text x="20" y="20" fontSize="11" fontWeight="700" fill="#64748b" textAnchor="middle">ES:{n.es}</text>
                    <text x="65" y="20" fontSize="11" fontWeight="800" fill={isCrit ? '#e11d48' : '#4f46e5'} textAnchor="middle">{n.dur}天</text>
                    <text x="110" y="20" fontSize="11" fontWeight="700" fill="#64748b" textAnchor="middle">EF:{n.ef}</text>
                    <line x1="0" y1="28" x2="130" y2="28" stroke="#e2e8f0" strokeWidth="1" />
                    {/* Middle Title */}
                    <text x="65" y="48" fontSize="13" fontWeight="800" fill={dk ? '#f8fafc' : '#0f172a'} textAnchor="middle">
                      {n.label}
                    </text>
                    <line x1="0" y1="56" x2="130" y2="56" stroke="#e2e8f0" strokeWidth="1" />
                    {/* Bottom LS | TF/FF | LF */}
                    <text x="20" y="74" fontSize="10" fontWeight="700" fill="#64748b" textAnchor="middle">LS:{n.ls}</text>
                    <text x="65" y="74" fontSize="10" fontWeight="800" fill={n.tf === 0 ? '#e11d48' : '#059669'} textAnchor="middle">
                      TF:{n.tf} FF:{n.ff}
                    </text>
                    <text x="110" y="74" fontSize="10" fontWeight="700" fill="#64748b" textAnchor="middle">LF:{n.lf}</text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 space-y-1.5">
            <div className="font-bold text-sm text-indigo-800 dark:text-indigo-300">
              当前选中节点：【{selectedNode.label}】（工期 {selectedNode.dur} 天，总时差 TF={selectedNode.tf}，自由时差 FF={selectedNode.ff}）
            </div>
            <p className="text-sm text-indigo-950 dark:text-indigo-100 leading-relaxed">{selectedNode.explain}</p>
          </div>
        </div>
      )}

      {/* TAB 3: PERT Calculator */}
      {subTab === 'pert' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className={`lg:col-span-5 rounded-2xl border p-5 space-y-4 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="space-y-1.5">
              <h2 className="font-bold text-base">三点估算（PERT 贝塔分布）交互计算器</h2>
              <span className="inline-block px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                出处：第4版官方教材·第10章三点估算贝塔分布公式
              </span>
            </div>
            <p className="text-xs text-slate-500">输入乐观 O、最可能 M、悲观 P，自动推算期望值、标准差与考场高频概率区间。</p>
            {[
              { label: '乐观时间 O（天）', val: optO, set: setOptO },
              { label: '最可能时间 M（天）', val: mostM, set: setMostM },
              { label: '悲观时间 P（天）', val: pessP, set: setPessP }
            ].map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span>{item.label}</span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400">{item.val} 天</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={60}
                  value={item.val}
                  onChange={(e) => item.set(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
            ))}
          </div>

          <div className={`lg:col-span-7 rounded-2xl border p-5 space-y-4 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800">
                <div className="text-xs text-slate-500">期望工期 TE</div>
                <div className="text-2xl font-extrabold font-mono text-indigo-700 dark:text-indigo-300 mt-1">
                  {pertTE.toFixed(2)} 天
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800">
                <div className="text-xs text-slate-500">标准差 σ</div>
                <div className="text-2xl font-extrabold font-mono text-emerald-700 dark:text-emerald-300 mt-1">
                  {pertSigma.toFixed(2)} 天
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800">
                <div className="text-xs text-slate-500">方差 V = σ²</div>
                <div className="text-2xl font-extrabold font-mono text-amber-700 dark:text-amber-300 mt-1">
                  {pertVar.toFixed(2)}
                </div>
              </div>
            </div>

            <div className={`p-4 rounded-xl space-y-2 text-xs ${dk ? 'bg-slate-900' : 'bg-slate-50 border border-slate-200'}`}>
              <div className="font-bold text-sm mb-1">🎯 必背正态分布概率对照（按当前数值自动算出）：</div>
              <div>• <strong>±1σ 区间 (68.26%)</strong>：[{(pertTE - pertSigma).toFixed(2)} 天 , {(pertTE + pertSigma).toFixed(2)} 天]</div>
              <div>• <strong>±2σ 区间 (95.46%)</strong>：[{(pertTE - 2 * pertSigma).toFixed(2)} 天 , {(pertTE + 2 * pertSigma).toFixed(2)} 天]</div>
              <div>• <strong>±3σ 区间 (99.73%)</strong>：[{(pertTE - 3 * pertSigma).toFixed(2)} 天 , {(pertTE + 3 * pertSigma).toFixed(2)} 天]</div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 text-indigo-700 dark:text-indigo-300 font-semibold">
                • 单侧累计（高频考法）：≤ {(pertTE + pertSigma).toFixed(2)} 天完工概率 = <strong>84.13%</strong>；≤ {(pertTE + 2 * pertSigma).toFixed(2)} 天 = <strong>97.73%</strong>！
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Exam-Grade Calculation Drills */}
      {subTab === 'drills' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className={`lg:col-span-4 rounded-2xl border p-3 space-y-2 max-h-[420px] lg:max-h-[calc(100vh-200px)] overflow-y-auto ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="text-xs font-bold px-2 py-1 text-slate-500">
              {CALCULATION_DRILLS.length} 道历年计算真题吃透，案例计算稳拿 20–25 分！
            </div>
            {CALCULATION_DRILLS.map((d) => {
              const done = progress.completedCalcIds.includes(d.id);
              const active = d.id === activeDrill.id;
              return (
                <button
                  key={d.id}
                  onClick={() => {
                    setActiveDrillId(d.id);
                    setShowHints(false);
                    setShowSolution(false);
                    setScratch('');
                  }}
                  className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : dk
                      ? 'bg-slate-900 border-slate-700 hover:border-indigo-500'
                      : 'bg-slate-50 border-slate-200 hover:bg-indigo-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${active ? 'bg-white/20' : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300'}`}>
                      {d.type}
                    </span>
                    {done && <CheckCircle2 className={`w-4 h-4 ${active ? 'text-emerald-300' : 'text-emerald-500'}`} />}
                  </div>
                  <div className="text-xs sm:text-sm font-bold mt-1.5">{d.title}</div>
                  {d.source && (
                    <div className={`text-[11px] mt-1 font-medium ${active ? 'text-indigo-100' : 'text-emerald-600 dark:text-emerald-400'}`}>
                      出处：{d.source}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className={`lg:col-span-8 rounded-2xl border p-5 sm:p-6 space-y-5 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300">
                    {activeDrill.type} · {activeDrill.difficulty}
                  </span>
                  {activeDrill.source && (
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                      出处：{activeDrill.source}
                    </span>
                  )}
                </div>
                <h2 className="text-lg sm:text-xl font-bold mt-1.5">{activeDrill.title}</h2>
              </div>
              <button
                onClick={() => onToggleCalcDone(activeDrill.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  isDrillDone ? 'bg-emerald-600 text-white' : 'bg-indigo-600 text-white'
                }`}
              >
                {isDrillDone ? '✓ 已吃透本题' : '打卡：本题已掌握'}
              </button>
            </div>

            <div className={`p-4 rounded-xl text-sm whitespace-pre-line leading-relaxed ${dk ? 'bg-slate-900 border border-slate-700' : 'bg-slate-50 border border-slate-200'}`}>
              {activeDrill.scenario}
            </div>

            <div className="space-y-2">
              <div className="text-sm font-bold">考题要求：</div>
              {activeDrill.questions.map((q, idx) => (
                <div key={idx} className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
                  {q}
                </div>
              ))}
            </div>

            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1.5">
                模拟机考计算草稿区（建议先亲手敲一遍公式和结果，再点下方核对答案！）
              </label>
              <textarea
                rows={5}
                value={scratch}
                onChange={(e) => setScratch(e.target.value)}
                placeholder="在这里列公式、写步骤，例如：&#10;PV = ...&#10;EV = ...&#10;CV = EV - AC = ..."
                className={`w-full rounded-xl border p-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  dk ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300'
                }`}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setShowHints((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 text-xs font-bold cursor-pointer"
              >
                <Lightbulb className="w-4 h-4" />
                {showHints ? '隐藏解题思路提示' : '卡住了？看一步思路提示'}
              </button>
              <button
                onClick={() => setShowSolution((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                {showSolution ? '隐藏完整步骤解析' : '查看满分标准步骤与采分点'}
              </button>
            </div>

            {showHints && (
              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs space-y-1.5 text-amber-950 dark:text-amber-100">
                <div className="font-bold">💡 拆题提示：</div>
                {activeDrill.hints.map((h, i) => (
                  <div key={i}>• {h}</div>
                ))}
              </div>
            )}

            {showSolution && (
              <div className="space-y-3">
                <div className={`p-4 rounded-xl border text-xs sm:text-sm whitespace-pre-line font-mono leading-relaxed ${dk ? 'bg-slate-900 border-emerald-700' : 'bg-emerald-50/60 border-emerald-200'}`}>
                  {activeDrill.stepByStepSolution.join('\n')}
                </div>
                <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs space-y-1">
                  <div className="font-bold text-indigo-800 dark:text-indigo-300">🎯 阅卷采分点分布：</div>
                  {activeDrill.scoringPoints.map((sp, i) => (
                    <div key={i}>• {sp}</div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
