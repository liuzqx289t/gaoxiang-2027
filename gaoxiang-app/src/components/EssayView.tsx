import React, { useState, useEffect } from 'react';
import {
  FileEdit,
  FolderKanban,
  BookOpen,
  Clock,
  Play,
  Pause,
  RotateCcw,
  Download,
  Copy,
  Check,
  Eye,
  EyeOff,
  CheckSquare,
  Square,
  Sparkles
} from 'lucide-react';
import {
  ESSAY_PROJECT_TEMPLATES,
  ESSAY_TOPIC_GUIDES,
  ESSAY_CHECKLIST
} from '../data/essays';
import type { StudyProgressState } from '../types';

interface EssayViewProps {
  progress: StudyProgressState;
  initialSubTab?: string;
  onSaveDraft: (topicId: string, title: string, content: string) => void;
}

const displayTopic=(s:string)=>s.replace('2024-2026真题还原','历年主题练习（待核）').replace('2027高频预测','拓展训练');
export const EssayView: React.FC<EssayViewProps> = ({
  progress,
  initialSubTab,
  onSaveDraft
}) => {
  const [subTab, setSubTab] = useState<'workspace' | 'projects' | 'topics'>('workspace');
  const [selectedTopicId, setSelectedTopicId] = useState<string>(ESSAY_TOPIC_GUIDES[0].id);
  const [content, setContent] = useState<string>('');
  const [blindMode, setBlindMode] = useState<boolean>(false);

  // 120-min exam countdown & typing speed
  const [secLeft, setSecLeft] = useState<number>(120 * 60);
  const [running, setRunning] = useState<boolean>(false);
  const [typingStartMs, setTypingStartMs] = useState<number | null>(null);
  const [startCharCount, setStartCharCount] = useState<number>(0);

  // Checklist & copy state
  const [checkedRedlines, setCheckedRedlines] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string>('');
  const [topicFilter, setTopicFilter] = useState<'全部' | '2024-2026真题还原' | '八大绩效域核心' | '2027高频预测'>('全部');

  useEffect(() => {
    if (initialSubTab === 'workspace' || initialSubTab === 'projects' || initialSubTab === 'topics') {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  const activeTopic = ESSAY_TOPIC_GUIDES.find((t) => t.id === selectedTopicId) || ESSAY_TOPIC_GUIDES[0];

  // Load saved draft when topic switches
  useEffect(() => {
    const saved = progress.essayDrafts[selectedTopicId];
    setContent(saved ? saved.content : '');
    setTypingStartMs(null);
    setStartCharCount(saved ? saved.content.replace(/\s+/g, '').length : 0);
  }, [selectedTopicId]);

  // Timer tick
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const cleanWordCount = content.replace(/\s+/g, '').length;

  const handleTextChange = (val: string) => {
    setContent(val);
    if (!typingStartMs) {
      setTypingStartMs(Date.now());
      setStartCharCount(val.replace(/\s+/g, '').length);
    }
    onSaveDraft(activeTopic.id, activeTopic.title, val);
  };

  const insertProjectIntro = (projId: string) => {
    const proj = ESSAY_PROJECT_TEMPLATES.find((p) => p.id === projId);
    if (!proj) return;
    const next = content.trim() ? `${proj.readyIntroParagraph}\n\n${content}` : `${proj.readyIntroParagraph}\n\n`;
    handleTextChange(next);
  };

  const insertOutlineSkeleton = () => {
    const skeleton = [
      `【题目】${activeTopic.title}`,
      '',
      '一、项目背景介绍（约400字）',
      '（可点上方按钮直接插入项目A或项目B开篇背景）',
      '',
      ...activeTopic.wordDistribution.slice(1).map((s) => `${s.section}（建议 ${s.words}）\n写作要点：${s.focus}\n`)
    ].join('\n');
    handleTextChange(content.trim() ? `${content}\n\n${skeleton}` : skeleton);
  };

  const exportEssayTxt = () => {
    const blob = new Blob([`${activeTopic.title}\n\n${content}`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeTopic.title}-${cleanWordCount}字.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyText = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 2000);
  };

  const elapsedMinutes = typingStartMs ? Math.max(0.2, (Date.now() - typingStartMs) / 60000) : 0;
  const typingSpeed =
    typingStartMs && cleanWordCount > startCharCount
      ? Math.round((cleanWordCount - startCharCount) / elapsedMinutes)
      : 0;

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const wordStatus =
    cleanWordCount < 2000
      ? { label: `还差 ${2000 - cleanWordCount} 字达最低线`, cls: 'text-rose-600 bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800' }
      : cleanWordCount <= 3000
      ? { label: '已进入 2400–2800 黄金高分区！', cls: 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800' }
      : cleanWordCount <= 3500
      ? { label: '字数充实（注意不超3500上限）', cls: 'text-amber-700 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800' }
      : { label: '超过 3500 字上限，请精简！', cls: 'text-rose-600 bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800' };

  const dk = progress.darkMode;

  return (
    <div className="space-y-4">
      {/* Sub-navigation */}
      <div className={`rounded-2xl border p-2 flex flex-wrap gap-1.5 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
        {[
          { id: 'workspace', label: '120分钟仿真机考写作台', icon: FileEdit },
          { id: 'projects', label: '0基础万能项目母版库 (2套)', icon: FolderKanban },
          { id: 'topics', label: `12大高频论文提纲与范文`, icon: BookOpen }
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id as typeof subTab)}
              className={`flex-1 min-w-[165px] inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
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

      {/* TAB 1: Machine Exam Essay Simulator */}
      {subTab === 'workspace' && (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className={`rounded-2xl border p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="flex flex-wrap items-center gap-2">
              <label className="text-xs font-bold text-slate-500">当前选题：</label>
              <select
                value={selectedTopicId}
                onChange={(e) => setSelectedTopicId(e.target.value)}
                className={`px-3 py-2 rounded-xl border text-xs sm:text-sm font-bold max-w-full ${
                  dk ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-300'
                }`}
              >
                {ESSAY_TOPIC_GUIDES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}（{displayTopic(t.tag)}）
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-amber-300 font-mono text-xs font-bold">
                <Clock className="w-3.5 h-3.5" />
                {formatClock(secLeft)}
                <button
                  onClick={() => setRunning((v) => !v)}
                  className="ml-1 p-1 rounded bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                  title={running ? '暂停计时' : '开始120分钟机考计时'}
                >
                  {running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                </button>
                <button
                  onClick={() => {
                    setRunning(false);
                    setSecLeft(120 * 60);
                  }}
                  className="p-1 rounded bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                  title="重置120分钟"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              </div>

              <button
                onClick={() => setBlindMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  blindMode
                    ? 'bg-rose-600 text-white border-rose-600'
                    : dk
                    ? 'border-slate-600 text-slate-200'
                    : 'border-slate-300 text-slate-700'
                }`}
              >
                {blindMode ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {blindMode ? '退出纯盲打考场模式' : '切换纯盲打考场模式'}
              </button>

              <button
                onClick={exportEssayTxt}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> 导出文本
              </button>
            </div>
          </div>

          {/* Live Metrics Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-3 py-1 rounded-xl border text-xs font-bold ${wordStatus.cls}`}>
                当前字数：{cleanWordCount} 字 · {wordStatus.label}
              </span>
              <span className="text-xs text-slate-500">
                实时速度：<strong>{typingSpeed} 字/分</strong>（考场建议 ≥35字/分）
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => insertProjectIntro('proj-a')}
                className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold hover:opacity-80 cursor-pointer"
              >
                + 插入项目A开篇(400字)
              </button>
              <button
                onClick={() => insertProjectIntro('proj-b')}
                className="px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 text-xs font-semibold hover:opacity-80 cursor-pointer"
              >
                + 插入项目B(AI)开篇
              </button>
              <button
                onClick={insertOutlineSkeleton}
                className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-semibold hover:opacity-80 cursor-pointer"
              >
                + 插入本题小标题骨架
              </button>
            </div>
          </div>

          {/* Main Split Area */}
          <div className={`grid grid-cols-1 ${blindMode ? '' : 'lg:grid-cols-12'} gap-4 items-start`}>
            {/* Editor */}
            <div className={`${blindMode ? '' : 'lg:col-span-7'} rounded-2xl border p-4 space-y-3 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-indigo-600 dark:text-indigo-400">【机考审题要求——必须逐条回应】</div>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                    {displayTopic(activeTopic.tag)}
                  </span>
                </div>
                {activeTopic.subQuestions.map((sq, i) => (
                  <div key={i} className="text-slate-700 dark:text-slate-300">{sq}</div>
                ))}
              </div>

              <textarea
                rows={19}
                value={content}
                onChange={(e) => handleTextChange(e.target.value)}
                placeholder="在此模拟软考机考直接打字撰写论文（每敲一个字自动保存到本地，绝不丢失）...&#10;&#10;小贴士：机考没有摘要框，直接写正文的“一、项目背景”即可！正文建议 2500 字左右。"
                className={`w-full rounded-xl border p-4 text-sm leading-7 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  dk ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-800'
                }`}
              />

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>0字</span>
                  <span>2000字及格底线</span>
                  <span className="text-emerald-600 font-bold">2500字黄金目标</span>
                  <span>3500字上限</span>
                </div>
                <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      cleanWordCount < 2000
                        ? 'bg-rose-500'
                        : cleanWordCount <= 3000
                        ? 'bg-emerald-500'
                        : cleanWordCount <= 3500
                        ? 'bg-amber-500'
                        : 'bg-rose-600'
                    }`}
                    style={{ width: `${Math.min(100, (cleanWordCount / 3500) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Right Reference + Self-Check Panel */}
            {!blindMode && (
              <div className="lg:col-span-5 space-y-4">
                <div className={`rounded-2xl border p-4 space-y-3 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                  <h3 className="font-bold text-sm text-indigo-600 dark:text-indigo-400">
                    🎯 本题段落分配 & 必杀冲突素材
                  </h3>
                  <div className="space-y-1.5 text-xs">
                    {activeTopic.wordDistribution.map((w, i) => (
                      <div key={i} className={`p-2.5 rounded-lg ${dk ? 'bg-slate-900' : 'bg-slate-50'}`}>
                        <div className="font-bold flex justify-between">
                          <span>{w.section}</span>
                          <span className="text-indigo-600 dark:text-indigo-400">{w.words}</span>
                        </div>
                        <div className="text-slate-500 dark:text-slate-400 mt-0.5">{w.focus}</div>
                      </div>
                    ))}
                  </div>
                  <div className="text-xs p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-950 dark:text-amber-100 leading-relaxed">
                    {activeTopic.conflictAndSolution}
                  </div>
                  <div className="text-xs p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 leading-relaxed">
                    <div className="font-bold text-emerald-700 dark:text-emerald-300 mb-1">高分示范段落（学习落地感与数据写法）：</div>
                    {activeTopic.modelParagraph}
                  </div>
                </div>

                {/* 8-Point Redline Self-Check */}
                <div className={`rounded-2xl border p-4 space-y-2.5 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm">完稿 8 大阅卷红线自检表</h3>
                    <span className="text-xs font-bold text-emerald-600">
                      {Object.values(checkedRedlines).filter(Boolean).length} / {ESSAY_CHECKLIST.length}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {ESSAY_CHECKLIST.map((item) => {
                      const ok = !!checkedRedlines[item.id];
                      return (
                        <button
                          key={item.id}
                          onClick={() => setCheckedRedlines((p) => ({ ...p, [item.id]: !p[item.id] }))}
                          className="w-full text-left flex items-start gap-2 text-xs p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700/50 cursor-pointer"
                        >
                          {ok ? (
                            <CheckSquare className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          )}
                          <span className={ok ? 'line-through text-slate-400' : ''}>{item.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: 2 Zero-Foundation Turnkey Project Backgrounds */}
      {subTab === 'projects' && (
        <div className="space-y-4">
          <div className="rounded-2xl p-5 bg-gradient-to-r from-indigo-600 to-purple-700 text-white space-y-1.5">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-300" />
              零基础没带过大型IT项目？把这 2 套项目背景背熟就能通杀全部论文题！
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100">
              考场阅卷最看重“真实落地感与逻辑自洽”。建议把项目A（传统+企业数字化）和项目B（AI大模型+数据安全合规）的投资额、周期、模块和收益指标烂熟于胸，微调成属于你自己的专属背景！
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {ESSAY_PROJECT_TEMPLATES.map((p) => (
              <div
                key={p.id}
                className={`rounded-2xl border p-5 space-y-4 flex flex-col justify-between ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}
              >
                <div className="space-y-3">
                  <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                    {p.badge}
                  </span>
                  <h3 className="text-lg font-bold leading-snug">{p.name}</h3>
                  <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs p-3 rounded-xl ${dk ? 'bg-slate-900' : 'bg-slate-50'}`}>
                    <div><strong>行业：</strong>{p.industry}</div>
                    <div><strong>工期：</strong>{p.duration}</div>
                    <div className="sm:col-span-2"><strong>预算：</strong>{p.budget}</div>
                    <div className="sm:col-span-2"><strong>团队：</strong>{p.teamSize}</div>
                    <div className="sm:col-span-2"><strong>技术栈：</strong>{p.techStack}</div>
                  </div>
                  <div className="text-xs space-y-1">
                    <div className="font-bold text-indigo-600 dark:text-indigo-400">核心交付物：</div>
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-300">
                      {p.deliverables.map((d, i) => <li key={i}>{d}</li>)}
                    </ul>
                  </div>
                  <div className="text-xs space-y-1">
                    <div className="font-bold text-emerald-600 dark:text-emerald-400">硬核量化成效（结尾直接用）：</div>
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-300">
                      {p.keyMetrics.map((m, i) => <li key={i}>{m}</li>)}
                    </ul>
                  </div>
                  <div className={`p-3.5 rounded-xl border text-xs leading-relaxed ${dk ? 'bg-slate-900 border-slate-700' : 'bg-amber-50/60 border-amber-200'}`}>
                    <div className="font-bold text-amber-800 dark:text-amber-300 mb-1">400字可直接套用的标准开篇背景：</div>
                    {p.readyIntroParagraph}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    onClick={() => copyText(p.id, p.readyIntroParagraph)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 text-xs font-bold cursor-pointer"
                  >
                    {copiedId === p.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copiedId === p.id ? '已复制开篇' : '复制开篇段落'}
                  </button>
                  <button
                    onClick={() => {
                      setSubTab('workspace');
                      insertProjectIntro(p.id);
                    }}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                  >
                    载入到机考写作台 →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: 12 Essay Topic Blueprints */}
      {subTab === 'topics' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(['全部', '2024-2026真题还原', '八大绩效域核心', '2027高频预测'] as const).map((tag) => (
              <button
                key={tag}
                onClick={() => setTopicFilter(tag)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  topicFilter === tag
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : dk
                    ? 'bg-slate-800 border-slate-700 text-slate-300'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                {displayTopic(tag)}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {ESSAY_TOPIC_GUIDES.filter((t) => topicFilter === '全部' || t.tag === topicFilter).map((topic) => (
              <div
                key={topic.id}
                className={`rounded-2xl border p-5 space-y-3 flex flex-col justify-between ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300">
                      {displayTopic(topic.tag)}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      推荐素材：{topic.recommendedProjectId === 'proj-b' ? '项目B (AI政务)' : '项目A (制造数字化)'}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold">{topic.title}</h3>
                  <div className="inline-flex items-center px-2.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                    论文训练
                  </div>
                  <div className="text-xs space-y-1 text-slate-600 dark:text-slate-300">
                    <div className="font-bold text-indigo-600 dark:text-indigo-400">核心必答子问题：</div>
                    {topic.subQuestions.map((s, i) => <div key={i}>{s}</div>)}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {topic.mustUseTools.map((tool, i) => (
                      <span
                        key={i}
                        className="text-[11px] px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-medium"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                  <div className="text-xs p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 text-amber-950 dark:text-amber-100 leading-relaxed">
                    {topic.conflictAndSolution}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedTopicId(topic.id);
                    setSubTab('workspace');
                  }}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer mt-2"
                >
                  打开本题提纲并开始机考写作 →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
