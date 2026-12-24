import React, { useState, useEffect } from 'react';
import {
  Gamepad2,
  Heart,
  Zap,
  Trophy,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  XCircle,
  Timer,
  Flame
} from 'lucide-react';
import type { StudyProgressState } from '../types';

interface GameArenaViewProps {
  progress: StudyProgressState;
}

interface ScenarioLevel {
  id: string;
  badge: string;
  source: string;
  title: string;
  situation: string;
  choices: {
    text: string;
    correct: boolean;
    outcome: string;
    examRule: string;
  }[];
}

const PM_SCENARIOS: ScenarioLevel[] = [
  {
    id: 'sc-1',
    badge: '第1关 · 整体变更控制',
    source: '历年高频案例与选择真题情景改编（第8/9章·整体变更与范围控制）',
    title: '饭桌上的“顺手加个小功能”',
    situation:
      '周五聚餐，甲方王主任拍着你肩膀说：“小兄弟，顺手帮我加个手机端导出PDF功能吧，下周一演示用，算哥欠你个人情！”开发小李在旁边说：“很简单，我周末加班半天就能改完。”你作为项目经理应该？',
    choices: [
      {
        text: '爽快答应，让小李周末直接改完上线，给足客户面子',
        correct: false,
        outcome: '💥 翻车现场：改完后牵连财务权限接口报错，周一演示崩溃，王主任翻脸拒签验收单！',
        examRule: '严禁口头变更与私改代码！必须走【书面变更请求 → 评估影响 → CCB审批 → 更新基准 → 实施验证】标准流程。'
      },
      {
        text: '礼貌记录需求，说明需周一走书面变更申请、评估对接口与工期的影响并报CCB审批',
        correct: true,
        outcome: '🎉 完美化解！周一评估后发现该功能涉及安全审计接口，经CCB批准安全纳入二期，赢得甲方高层极高信任！',
        examRule: '考点：第8章整体变更控制 + 第9章防止范围蔓延（Scope Creep）。'
      },
      {
        text: '当场黑脸拒绝：“合同里没写，加钱也不做！”',
        correct: false,
        outcome: '💥 翻车现场：王主任当场下不来台，后续故意卡你需求确认与付款审批！',
        examRule: '干系人管理切忌生硬拒绝！正确姿势是“肯定价值 + 走正规变更评估流程”。'
      }
    ]
  },
  {
    id: 'sc-2',
    badge: '第2关 · 挣值管理真相',
    source: '历年高频真题同源情景改编（第11章·挣值管理EVM与储备权限）',
    title: '老板表扬你“省了10万块钱”？',
    situation:
      '项目做到一半，原计划此时花 50 万（PV=50），财务报账实际只花了 40 万（AC=40）。老板高兴地夸你真会省钱！但你偷偷核对进度表，发现实际干完的活只值 30 万（EV=30）。此时项目真实状态是？',
    choices: [
      {
        text: '开心领奖！毕竟少花了10万，成本节约',
        correct: false,
        outcome: '💥 翻车现场：两个月后预算彻底打穿，老板发现你花40万只干了30万的活，直接给你记大过！',
        examRule: '超级大坑：绝对不能拿 AC 和 PV 比！必须看 CV = EV - AC = 30 - 40 = -10万（严重超支）！'
      },
      {
        text: '立刻向老板坦白预警：实际进度落后且成本超支（SV=-20万，CV=-10万），马上启动纠偏',
        correct: true,
        outcome: '🎉 精准排雷！老板赞赏你的专业数据洞察，批了2名资深骨干支援，成功扭亏为盈！',
        examRule: '考点：第11章挣值管理 EVM——SV=EV-PV<0落后，CV=EV-AC<0超支，CPI=0.75。'
      },
      {
        text: '不动声色，把管理储备偷偷挪10万填进去',
        correct: false,
        outcome: '💥 翻车现场：审计查出你越权动用管理储备，违规通报批评！',
        examRule: '管理储备在成本基准之外，项目经理无权擅自动用，必须走变更审批！'
      }
    ]
  },
  {
    id: 'sc-3',
    badge: '第3关 · 质量 vs 验收顺序',
    source: '历年高频真题同源情景改编（第9章确认范围 vs 第12章控制质量）',
    title: '赶工跳过测试直接请客户验收',
    situation:
      '核心功能刚写完代码，明天就是合同里程碑节点。开发拍胸脯说“我本地跑过没问题，别测了直接明天请客户签验收单吧！”，你会怎么决策？',
    choices: [
      {
        text: '相信开发，明天直接叫客户来做“确认范围”签字',
        correct: false,
        outcome: '💥 翻车现场：演示现场连续3次系统报错白屏，客户大怒直接发函要求罚款整改！',
        examRule: '顺序颠倒大忌！必须先内部【控制质量(QC)】产出“核实的可交付成果”，再请客户【确认范围】产出“验收的可交付成果”！'
      },
      {
        text: '坚决不行！先安排独立测试团队执行控制质量，修复缺陷形成“核实的可交付成果”后再请客户验收',
        correct: true,
        outcome: '🎉 稳如泰山！测试揪出2个隐藏并发死锁，连夜修复后演示丝滑通过，客户当场签字！',
        examRule: '考点：第9章确认范围 vs 第12章控制质量先后顺序与输出名称辨析。'
      },
      {
        text: '让开发自己测自己写的代码，写份测试报告应付一下',
        correct: false,
        outcome: '💥 翻车现场：自己查自己根本查不出思维盲区，上线第一天账单全算错！',
        examRule: '质量管理要求独立测试与独立QA质量审计，严禁开发自测自审充当最终质量把关。'
      }
    ]
  },
  {
    id: 'sc-4',
    badge: '第4关 · 进度延误救火',
    source: '历年高频案例真题情景改编（第10章·进度压缩与布鲁克斯法则）',
    title: '核心骨干突然离职，工期延误2周',
    situation:
      '系统研发第3个月，唯一熟悉核心引擎的架构师突然离职，关键路径延误14天！HR说公司刚招了6名零经验应届实习生可以全部塞给你，你怎么办？',
    choices: [
      {
        text: '太好了！把6名新手全塞进关键路径模块一起加班赶工',
        correct: false,
        outcome: '💥 翻车现场：触发“布鲁克斯法则”！老员工天天忙着带新人改低级Bug，工期从延误14天恶化到延误35天！',
        examRule: '向滞后软件项目盲目增加新手会推高沟通培训成本，反而更慢！'
      },
      {
        text: '申请高效率资深骨干支援关键路径精准赶工 + 用Mock接口开展可控快速跟进 + 严控返工',
        correct: true,
        outcome: '🎉 力挽狂澜！资深骨干3天接手核心模块，前后端基于冻结接口并行联调，4周成功追平全部延误！',
        examRule: '考点：第10章进度压缩（高效人员替换 + 关键路径优选赶工 + 快速跟进并行 + 质量防返工）。'
      },
      {
        text: '把非关键路径上有10天时差的活动疯狂赶工，显得大家很努力',
        correct: false,
        outcome: '💥 翻车现场：多花了8万加班费，总工期一天都没缩短！',
        examRule: '赶工只对【关键路径】上的活动有效！压缩非关键活动对总工期零帮助！'
      }
    ]
  },
  {
    id: 'sc-5',
    badge: '第5关 · 2026最新考情 · AI数据合规',
    source: '2026年5月高项考情方向情景改编（第15章风险管理 + 第24章数据安全法）',
    title: '把百万市民数据丢进公有云AI测试？',
    situation:
      '你负责政务AI智能审批项目。算法工程师兴奋地汇报：“我刚把生产库100万市民真实身份证和手机号导出来，准备传到国外某公有云大模型API做微调测试，效果超好！”你的反应是？',
    choices: [
      {
        text: '只要效果好就行，测完删掉没人知道',
        correct: false,
        outcome: '💥 翻车现场：触发《数据安全法》和《个人信息保护法》重大违法红线，项目被网信办叫停并追责！',
        examRule: '敏感个人信息明文出域属于严重违法合规灾难！'
      },
      {
        text: '立刻叫停！改用政务专网私有化部署大模型 + 全面数据脱敏匿名化 + 引入RAG溯源防幻觉',
        correct: true,
        outcome: '🎉 满分合规！项目一次性通过国家等保三级测评，幻觉率压至0.4%以下，成为省级标杆！',
        examRule: '考点：2026高项真题《AI时代的安全管理与风险管理》——数据合规规避 + RAG减轻幻觉。'
      },
      {
        text: '只传一半数据，留一半在本地降低概率',
        correct: false,
        outcome: '💥 翻车现场：50万条敏感信息泄露照样是特大安全事故！合规红线不能打折。',
        examRule: '对于致命合规威胁，必须采取【规避】策略彻底消除风险源！'
      }
    ]
  },
  {
    id: 'sc-6',
    badge: '第6关 · 第4版度量陷阱',
    source: '第4版官方教材·第18章度量绩效域核心考点情景改编',
    title: '按“每天代码行数”发奖金！',
    situation:
      '甲方领导觉得开发效率慢，要求你每天统计每个程序员写了多少行代码，写得最多的发奖金、最少的扣绩效。从第4版【度量绩效域】视角，你应该？',
    choices: [
      {
        text: '立刻执行！谁写代码行数多谁就是优秀员工',
        correct: false,
        outcome: '💥 翻车现场：程序员疯狂复制粘贴、把1行代码拆成30行刷KPI，系统彻底变成屎山崩溃！',
        examRule: '掉入第18章度量绩效域经典陷阱：【虚荣指标】+【霍桑效应/误用指标】！'
      },
      {
        text: '向领导科普度量陷阱，改用SMART价值指标：有效故事点交付率、缺陷密度、业务一次验收通过率',
        correct: true,
        outcome: '🎉 高级PM风范！团队聚焦高质量交付，缺陷密度下降60%，领导对可视化仪表盘赞不绝口！',
        examRule: '考点：第18章度量绩效域——SMART原则 + 识别并规避6大度量陷阱！'
      },
      {
        text: '彻底取消一切数据指标，全靠感觉管项目',
        correct: false,
        outcome: '💥 翻车现场：失去仪表盘盲开，项目偏离基准3个月才发现！',
        examRule: '度量绩效域强调“用充分且有效的数据支持科学决策”，拒绝虚荣指标不等于放弃度量。'
      }
    ]
  },
  {
    id: 'sc-7',
    badge: '第7关 · 干系人与变革驱动',
    source: '第4版官方教材·第17章干系人管理与第6章12原则情景改编',
    title: '老仓储主任带头抵制新系统上线',
    situation:
      '新智慧仓储系统上线前夕，工作20年的老仓储主任在车间放出狠话：“这套花里胡哨的新系统难用死了，谁爱录谁录！”手下40名仓管员集体观望。你怎么办？',
    choices: [
      {
        text: '直接去集团董事长那里告状，要求把老主任撤职',
        correct: false,
        outcome: '💥 翻车现场：激化劳资矛盾，一线员工消极怠工乱录假数据，新系统沦为摆设！',
        examRule: '违背干系人参与与驱动变革原则！反对派干系人靠打压只会把阻力转入地下。'
      },
      {
        text: '主动上门倾听痛点，聘他当“首席业务顾问”共创极简扫码界面，并把他的老经验写进预警规则',
        correct: true,
        outcome: '🎉 化敌为友！老主任备感尊重，主动带头培训40名仓管员，上线采纳率飙升至96%！',
        examRule: '考点：第17章干系人参与度评估矩阵（抵制C → 支持D）+ 12原则之“驱动变革”。'
      },
      {
        text: '不管他，只要信息部总监签了字就行',
        correct: false,
        outcome: '💥 翻车现场：系统没人用，商业价值归零，交付绩效域彻底失败！',
        examRule: '忽视【低权力、高利益】最终用户（应“随时告知+积极参与”）是信息化失败头号元凶。'
      }
    ]
  },
  {
    id: 'sc-8',
    badge: '第8关 · 招标投标法红线',
    source: '《中华人民共和国招标投标法》核心红线情景改编（第24章）',
    title: '甲方催你12天内火速开标！',
    situation:
      '国企财政资金600万公开招标，甲方领导嫌流程慢：“别等那么久了，招标文件今天发出去，12天后就截止投标开标！另外把履约保证金设成合同额20%吓唬一下骗子公司！”你怎么提醒领导？',
    choices: [
      {
        text: '领导英明，马上按12天和20%发公告',
        correct: false,
        outcome: '💥 翻车现场：直接被监管部门判定招标无效、全面废标重来，反而耽误2个月！',
        examRule: '同时踩爆两条《招标投标法》强制红线！'
      },
      {
        text: '专业提醒红线：发标到截标法定最短不少于20日，履约保证金上限为合同额10%（投标保证金≤2%）',
        correct: true,
        outcome: '🎉 合规护航！帮领导避免了一次重大审计合规事故，招标一次顺利合法中标！',
        examRule: '考点：第24章《招标投标法》——20日截标、15日前澄清、30日签约、2%投保、10%履保！'
      },
      {
        text: '改成15天截标折中一下',
        correct: false,
        outcome: '💥 翻车现场：15日是“澄清修改招标文件”的最晚截止线，发标到截标依然必须≥20日！',
        examRule: '千万别混：15日前澄清修改，20日发标到截标！'
      }
    ]
  }
];

interface MatchDeck {
  id: string;
  name: string;
  source: string;
  pairs: { left: string; right: string }[];
}

const MATCH_DECKS: MatchDeck[] = [
  {
    id: 'deck-en',
    name: '专业英语 5分必背配对',
    source: '历年专业英语真题高频术语（第4版官方教材）',
    pairs: [
      { left: 'Scope Creep', right: '范围蔓延' },
      { left: 'Fast Tracking', right: '快速跟进（并行）' },
      { left: 'Crashing', right: '赶工（加成本）' },
      { left: 'Validate Scope', right: '确认范围（客户验收）' },
      { left: 'Project Charter', right: '项目章程' },
      { left: 'Mitigation', right: '风险减轻' }
    ]
  },
  {
    id: 'deck-quality',
    name: '质量工具 & 标准秒杀配对',
    source: '第4版官方教材·第4/5/12章核心工具与国家标准',
    pairs: [
      { left: '帕累托图', right: '二八定律抓主要缺陷' },
      { left: '因果图（鱼骨图）', right: '深挖问题根本原因' },
      { left: '控制图', right: '七点规则监控过程稳定' },
      { left: '质量审计', right: '管理质量(QA)标志工具' },
      { left: 'DCMM', right: '数据管理成熟度(稳健级)' },
      { left: 'ITSS 四要素', right: '人员/过程/技术/资源' }
    ]
  },
  {
    id: 'deck-law',
    name: '招投标与专利数字红线配对',
    source: '《招标投标法》《专利法》《计算机软件保护条例》（第24章）',
    pairs: [
      { left: '发标到投标截止', right: '最短不少于 20 日' },
      { left: '澄清修改招标文件', right: '截标至少 15 日前书面' },
      { left: '发中标通知书签合同', right: '30 日内订立书面合同' },
      { left: '投标保证金上限', right: '估算价 2% (最高80万)' },
      { left: '外观设计专利(新法)', right: '保护期 15 年' },
      { left: '法人软件著作权', right: '首次发表后 50 年' }
    ]
  },
  {
    id: 'deck-risk',
    name: '风险策略 & 配置库配对',
    source: '第4版官方教材·第15章风险应对与第19章配置管理',
    pairs: [
      { left: '换成熟技术消除风险', right: '规避（威胁）' },
      { left: '买保险 / 签固定总价', right: '转移（威胁）' },
      { left: '找伙伴合资共享红利', right: '分享（机会）' },
      { left: '开发库（动态库）', right: '版本号草稿 0.YZ' },
      { left: '受控库（主库）', right: '存基线，CMO严格管控' },
      { left: '物理配置审计(PCA)', right: '查文档源码清单齐全' }
    ]
  }
];

export const GameArenaView: React.FC<GameArenaViewProps> = ({ progress }) => {
  const [gameTab, setGameTab] = useState<'scenario' | 'match'>('scenario');

  // Scenario Simulator State
  const [levelIdx, setLevelIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [xp, setXp] = useState(0);
  const [pickedChoice, setPickedChoice] = useState<number | null>(null);

  // Match Game State
  const [deckId, setDeckId] = useState(MATCH_DECKS[0].id);
  const [leftOrder, setLeftOrder] = useState<{ idx: number; text: string }[]>([]);
  const [rightOrder, setRightOrder] = useState<{ idx: number; text: string }[]>([]);
  const [selLeft, setSelLeft] = useState<number | null>(null);
  const [selRight, setSelRight] = useState<number | null>(null);
  const [matchedIds, setMatchedIds] = useState<number[]>([]);
  const [wrongFlash, setWrongFlash] = useState(false);
  const [combo, setCombo] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [matchRunning, setMatchRunning] = useState(false);

  const dk = progress.darkMode;

  const initMatchDeck = (id: string) => {
    const deck = MATCH_DECKS.find((d) => d.id === id) || MATCH_DECKS[0];
    const shuffle = <T,>(arr: T[]) => [...arr].sort(() => Math.random() - 0.5);
    setDeckId(deck.id);
    setLeftOrder(shuffle(deck.pairs.map((p, i) => ({ idx: i, text: p.left }))));
    setRightOrder(shuffle(deck.pairs.map((p, i) => ({ idx: i, text: p.right }))));
    setSelLeft(null);
    setSelRight(null);
    setMatchedIds([]);
    setCombo(0);
    setSeconds(0);
    setMatchRunning(true);
  };

  useEffect(() => {
    initMatchDeck(MATCH_DECKS[0].id);
  }, []);

  useEffect(() => {
    if (!matchRunning) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [matchRunning]);

  const tryMatch = (lIdx: number | null, rIdx: number | null) => {
    if (lIdx === null || rIdx === null) return;
    if (lIdx === rIdx) {
      const nextMatched = [...matchedIds, lIdx];
      setMatchedIds(nextMatched);
      setCombo((c) => c + 1);
      setSelLeft(null);
      setSelRight(null);
      const deck = MATCH_DECKS.find((d) => d.id === deckId)!;
      if (nextMatched.length === deck.pairs.length) {
        setMatchRunning(false);
      }
    } else {
      setWrongFlash(true);
      setCombo(0);
      setTimeout(() => {
        setWrongFlash(false);
        setSelLeft(null);
        setSelRight(null);
      }, 450);
    }
  };

  const currentScenario = PM_SCENARIOS[levelIdx];
  const pmRank =
    xp >= 700
      ? 'Lv.5 高级信息系统项目管理师 👑'
      : xp >= 500
      ? 'Lv.4 项目总监'
      : xp >= 300
      ? 'Lv.3 资深项目经理'
      : xp >= 100
      ? 'Lv.2 项目主管'
      : 'Lv.1 零基础实习PM';

  const handleScenarioPick = (cIdx: number) => {
    if (pickedChoice !== null) return;
    setPickedChoice(cIdx);
    const ch = currentScenario.choices[cIdx];
    if (ch.correct) {
      setXp((v) => v + 100);
    } else {
      setHearts((h) => Math.max(0, h - 1));
    }
  };

  const resetScenario = () => {
    setLevelIdx(0);
    setHearts(3);
    setXp(0);
    setPickedChoice(null);
  };

  return (
    <div className="space-y-4">
      <div className={`rounded-2xl border p-2 flex flex-wrap gap-1.5 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
        <button
          onClick={() => setGameTab('scenario')}
          className={`flex-1 min-w-[170px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
            gameTab === 'scenario' ? 'bg-indigo-600 text-white shadow-sm' : dk ? 'text-slate-300' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Gamepad2 className="w-4 h-4" />
          项目经理生存模拟器（情景闯关）
        </button>
        <button
          onClick={() => setGameTab('match')}
          className={`flex-1 min-w-[170px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
            gameTab === 'match' ? 'bg-indigo-600 text-white shadow-sm' : dk ? 'text-slate-300' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Zap className="w-4 h-4" />
          高频考点闪电连连看（消除记忆）
        </button>
      </div>

      {/* GAME 1: PM Crisis Decision Simulator */}
      {gameTab === 'scenario' && (
        <div className="max-w-3xl mx-auto space-y-4">
          {/* Status Bar */}
          <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-700 text-white p-4 flex flex-wrap items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-3">
              <div className="px-3 py-1 rounded-full bg-white/15 text-xs font-bold">{pmRank}</div>
              <div className="text-xs font-bold text-amber-300">XP: {xp} / {PM_SCENARIOS.length * 100}</div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Heart
                    key={i}
                    className={`w-5 h-5 ${i < hearts ? 'text-rose-400 fill-rose-400' : 'text-white/25'}`}
                  />
                ))}
              </div>
              <button
                onClick={resetScenario}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> 重开
              </button>
            </div>
          </div>

          {hearts === 0 ? (
            <div className={`rounded-2xl border p-8 text-center space-y-3 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
              <div className="text-4xl">💥</div>
              <h3 className="text-xl font-bold">项目连环翻车，血条清零啦！</h3>
              <p className="text-sm text-slate-500">别灰心，你刚才踩过的每一个坑，都是软考高项最爱考的真题陷阱，踩过一次考场绝对不再错！</p>
              <button
                onClick={resetScenario}
                className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-sm cursor-pointer"
              >
                满血复活再闯一次！
              </button>
            </div>
          ) : (
            <div className={`rounded-2xl border p-5 sm:p-6 space-y-5 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-bold">
                    {currentScenario.badge}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                    出处：{currentScenario.source}
                  </span>
                </div>
                <span className="text-xs text-slate-400">
                  关卡 {levelIdx + 1} / {PM_SCENARIOS.length}
                </span>
              </div>

              <div>
                <h2 className="text-lg sm:text-xl font-extrabold">{currentScenario.title}</h2>
                <p className={`mt-2.5 p-4 rounded-xl text-sm leading-7 ${dk ? 'bg-slate-900 text-slate-200' : 'bg-slate-50 text-slate-700 border border-slate-200'}`}>
                  🎭 {currentScenario.situation}
                </p>
              </div>

              <div className="space-y-2.5">
                {currentScenario.choices.map((ch, idx) => {
                  const answered = pickedChoice !== null;
                  const isSel = pickedChoice === idx;
                  let cls = dk
                    ? 'bg-slate-900 border-slate-700 hover:border-indigo-400'
                    : 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40';
                  if (answered) {
                    if (ch.correct) cls = 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500';
                    else if (isSel) cls = 'bg-rose-50 dark:bg-rose-950/50 border-rose-500';
                  }
                  return (
                    <button
                      key={idx}
                      onClick={() => handleScenarioPick(idx)}
                      className={`w-full text-left p-4 rounded-xl border-2 text-sm font-medium flex items-start gap-3 transition cursor-pointer ${cls}`}
                    >
                      <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-bold text-xs flex items-center justify-center shrink-0">
                        {['A', 'B', 'C'][idx]}
                      </span>
                      <span className="flex-1 leading-relaxed">{ch.text}</span>
                      {answered && ch.correct && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                      {answered && isSel && !ch.correct && <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {pickedChoice !== null && (
                <div className="space-y-3">
                  <div
                    className={`p-4 rounded-xl border text-sm leading-relaxed space-y-1.5 ${
                      currentScenario.choices[pickedChoice].correct
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800'
                        : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800'
                    }`}
                  >
                    <div className="font-bold">{currentScenario.choices[pickedChoice].outcome}</div>
                    <div className="text-xs opacity-90 pt-1">
                      📘 <strong>对应高项考点：</strong>{currentScenario.choices[pickedChoice].examRule}
                    </div>
                  </div>

                  <div className="flex justify-end">
                    {levelIdx < PM_SCENARIOS.length - 1 ? (
                      <button
                        onClick={() => {
                          setLevelIdx((i) => i + 1);
                          setPickedChoice(null);
                        }}
                        className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
                      >
                        进入下一关危机 →
                      </button>
                    ) : (
                      <button
                        onClick={resetScenario}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-bold cursor-pointer"
                      >
                        <Trophy className="w-4 h-4" /> 全部通关！再玩一轮冲满分
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* GAME 2: Flash Matching Game */}
      {gameTab === 'match' && (
        <div className="max-w-4xl mx-auto space-y-4">
          <div className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="flex flex-wrap gap-1.5">
              {MATCH_DECKS.map((d) => (
                <button
                  key={d.id}
                  onClick={() => initMatchDeck(d.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    deckId === d.id
                      ? 'bg-indigo-600 text-white'
                      : dk
                      ? 'bg-slate-900 text-slate-300'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {d.name}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 text-xs font-bold">
              <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-mono">
                <Timer className="w-4 h-4" /> {seconds}s
              </span>
              {combo > 1 && (
                <span className="inline-flex items-center gap-1 text-orange-500">
                  <Flame className="w-4 h-4" /> {combo} 连击!
                </span>
              )}
              <button
                onClick={() => initMatchDeck(deckId)}
                className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer"
              >
                洗牌重玩
              </button>
            </div>
          </div>

          {matchedIds.length === leftOrder.length && leftOrder.length > 0 ? (
            <div className={`rounded-2xl border p-8 text-center space-y-3 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
              <div className="text-4xl">🏆</div>
              <h3 className="text-xl font-bold">闪电通关！用时仅 {seconds} 秒！</h3>
              <p className="text-sm text-slate-500">你已经把这 6 组超高频考点刻进肌肉记忆了，切换下一套卡组继续挑战！</p>
              <button
                onClick={() => initMatchDeck(deckId)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
              >
                <Sparkles className="w-4 h-4" /> 再来一局破纪录
              </button>
            </div>
          ) : (
            <div className={`rounded-2xl border p-4 sm:p-6 ${dk ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-3">
                <span>👆 点选左侧一张概念卡 + 右侧一张对应含义卡，配对成功即消除！</span>
                <span className="px-2.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold">
                  出处：{(MATCH_DECKS.find((d) => d.id === deckId) || MATCH_DECKS[0]).source}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-5">
                <div className="space-y-2.5">
                  {leftOrder.map((item) => {
                    const gone = matchedIds.includes(item.idx);
                    const isSel = selLeft === item.idx;
                    return (
                      <button
                        key={`L-${item.idx}`}
                        disabled={gone}
                        onClick={() => {
                          setSelLeft(item.idx);
                          tryMatch(item.idx, selRight);
                        }}
                        className={`w-full p-3.5 rounded-xl border-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                          gone
                            ? 'opacity-20 bg-emerald-100 border-emerald-300 line-through cursor-default'
                            : isSel && wrongFlash
                            ? 'bg-rose-500 text-white border-rose-500'
                            : isSel
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-md scale-[1.02]'
                            : dk
                            ? 'bg-slate-900 border-slate-700 hover:border-indigo-400'
                            : 'bg-indigo-50/40 border-indigo-200 hover:border-indigo-500'
                        }`}
                      >
                        {item.text}
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-2.5">
                  {rightOrder.map((item) => {
                    const gone = matchedIds.includes(item.idx);
                    const isSel = selRight === item.idx;
                    return (
                      <button
                        key={`R-${item.idx}`}
                        disabled={gone}
                        onClick={() => {
                          setSelRight(item.idx);
                          tryMatch(selLeft, item.idx);
                        }}
                        className={`w-full p-3.5 rounded-xl border-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                          gone
                            ? 'opacity-20 bg-emerald-100 border-emerald-300 line-through cursor-default'
                            : isSel && wrongFlash
                            ? 'bg-rose-500 text-white border-rose-500'
                            : isSel
                            ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-md scale-[1.02]'
                            : dk
                            ? 'bg-slate-900 border-slate-700 hover:border-amber-400'
                            : 'bg-amber-50/40 border-amber-200 hover:border-amber-500'
                        }`}
                      >
                        {item.text}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
