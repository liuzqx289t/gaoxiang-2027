import type { AppTab, StudyWeekPlan, DailyTaskBlock } from '../types';

interface WeekBlueprint {
  week: number;
  phase: 1 | 2 | 3 | 4 | 5;
  phaseName: string;
  dateRange: string;
  title: string;
  goal: string;
  isHoliday?: boolean;
  isMilestone?: string;
  days: {
    focus: string;
    b1: [string, string, DailyTaskBlock['targetTab'], string?];
    b2: [string, string, DailyTaskBlock['targetTab'], string?];
    b3: [string, string, DailyTaskBlock['targetTab'], string?];
  }[];
}

const DAY_NAMES = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

// 方案 B（用户 2026-12-27 在对话中选定）：计算、案例、论文专项资料及“计算与运筹学”独立题类尚未接入时，
// 计划任务明确显示“资料筹备中 / 待补充资料（可先学对应精讲）”，按钮直达对应的章节精讲小节。
// targetFilter 格式为 "<chapterId>:<0-based section index>"（ChaptersView 按 lessons[idx] 定位，全站 sectionNo 均为连续 1..N）。
interface LessonTarget {
  ch: number;
  sec: number;
  label: string;
}

const TARGETS = {
  change: { ch: 8, sec: 8, label: '8.8 实施整体变更控制' },
  scopeControl: { ch: 9, sec: 8, label: '9.8 控制范围' },
  wbs: { ch: 9, sec: 6, label: '9.6 创建 WBS' },
  cpm: { ch: 10, sec: 7, label: '10.7 制订进度计划' },
  pert: { ch: 10, sec: 6, label: '10.6 估算活动持续时间' },
  scheduleControl: { ch: 10, sec: 8, label: '10.8 控制进度' },
  costControl: { ch: 11, sec: 6, label: '11.6 控制成本' },
  qualityMgmt: { ch: 12, sec: 4, label: '12.4 管理质量' },
  teamBuild: { ch: 13, sec: 6, label: '13.6 建设团队' },
  commMgmt: { ch: 14, sec: 4, label: '14.4 管理沟通' },
  emv: { ch: 15, sec: 6, label: '15.6 实施定量风险分析' },
  riskResp: { ch: 15, sec: 7, label: '15.7 规划风险应对' },
  contract: { ch: 16, sec: 6, label: '16.6 项目合同管理' },
  stakePlan: { ch: 17, sec: 4, label: '17.4 规划干系人参与' },
  stakeManage: { ch: 17, sec: 5, label: '17.5 管理干系人参与' },
  domainStake: { ch: 18, sec: 1, label: '18.1 干系人绩效域' },
  domainTeam: { ch: 18, sec: 2, label: '18.2 团队绩效域' },
  domainDev: { ch: 18, sec: 3, label: '18.3 开发方法和生命周期绩效域' },
  domainPlan: { ch: 18, sec: 4, label: '18.4 规划绩效域' },
  domainWork: { ch: 18, sec: 5, label: '18.5 项目工作绩效域' },
  domainDelivery: { ch: 18, sec: 6, label: '18.6 交付绩效域' },
  domainMeasure: { ch: 18, sec: 7, label: '18.7 度量绩效域' },
  domainUncertain: { ch: 18, sec: 8, label: '18.8 不确定性绩效域' },
  config: { ch: 19, sec: 1, label: '19.1 配置管理' },
  econ: { ch: 21, sec: 1, label: '21.1 工程经济学' },
  or: { ch: 21, sec: 2, label: '21.2 运筹学' },
  feasibility: { ch: 7, sec: 2, label: '7.2 项目可行性研究' }
} satisfies Record<string, LessonTarget>;

const TOPIC_RULES: [RegExp, LessonTarget][] = [
  [/交付绩效域/, TARGETS.domainDelivery],
  [/不确定性绩效域/, TARGETS.domainUncertain],
  [/度量绩效域/, TARGETS.domainMeasure],
  [/规划绩效域/, TARGETS.domainPlan],
  [/团队绩效域/, TARGETS.domainTeam],
  [/干系人绩效域/, TARGETS.domainStake],
  [/生命周期绩效域|开发方法和生命周期/, TARGETS.domainDev],
  [/项目工作绩效域/, TARGETS.domainWork],
  [/AI[^。]{0,12}安全|安全与风险|风险与AI安全/i, TARGETS.riskResp],
  [/整合/, TARGETS.change],
  [/范围/, TARGETS.wbs],
  [/进度|工期/, TARGETS.cpm],
  [/成本/, TARGETS.costControl],
  [/质量/, TARGETS.qualityMgmt],
  [/资源|人力资源/, TARGETS.teamBuild],
  [/沟通/, TARGETS.commMgmt],
  [/风险/, TARGETS.riskResp],
  [/采购|合同/, TARGETS.contract],
  [/干系人/, TARGETS.stakePlan],
  [/配置/, TARGETS.config],
  [/立项|可行性/, TARGETS.feasibility]
];

const CALC_RULES: [RegExp, LessonTarget][] = [
  [/线性规划|运输问题|指派问题|运筹|图论/, TARGETS.or],
  [/投资回收期|净现值|NPV|IRR/, TARGETS.econ],
  [/决策树|EMV|预期货币价值/, TARGETS.emv],
  [/三点估算|PERT|区间概率/, TARGETS.pert],
  [/CPM|关键路径|六标时|六时标|网络图|工期压缩|赶工/, TARGETS.cpm],
  [/EVM|挣值|TCPI|EAC/, TARGETS.costControl]
];

function firstRuleTarget(text: string, rules: [RegExp, LessonTarget][]): LessonTarget | undefined {
  let bestIndex = Infinity;
  let bestOrder = Infinity;
  let found: LessonTarget | undefined;
  for (let i = 0; i < rules.length; i++) {
    const m = rules[i][0].exec(text);
    if (m && (m.index < bestIndex || (m.index === bestIndex && i < bestOrder))) {
      bestIndex = m.index;
      bestOrder = i;
      found = rules[i][1];
    }
  }
  return found;
}

const CASE_TARGETS: Record<string, LessonTarget> = {
  'case-integration': TARGETS.change,
  'case-scope': TARGETS.scopeControl,
  'case-schedule': TARGETS.scheduleControl,
  'case-cost': TARGETS.costControl,
  'case-quality': TARGETS.qualityMgmt,
  'case-risk': TARGETS.riskResp,
  'case-procurement': TARGETS.contract,
  'case-stakeholder': TARGETS.stakeManage,
  'case-config': TARGETS.config
};

export type PlanBlockAction =
  | { kind: 'check-only' }
  | { kind: 'export'; label: string }
  | { kind: 'navigate'; tab: AppTab | 'mine'; filter?: string; label?: string };

// P3-02：原 19 个 targetTab='dashboard' 的计划项逐条分类处理（ID、分钟、勾选与预览逻辑保持不变）：
// 1) 导出直达已有导出功能：w20-d6-b3；2) 数据/成绩回顾直达已有功能：4 条；
// 3) 其余 14 条线下提醒只保留完成勾选，不渲染前进跳转按钮（其中 w16-d7-b2 原标题含未开放承诺需去误导）。
const EXPORT_BACKUP_TASK_ID = 'w20-d6-b3';

interface DashboardReviewSpec {
  tab: AppTab | 'mine';
  filter?: string;
  title?: string;
  detail: string;
  buttonLabel: string;
}

const DASHBOARD_REVIEW_SPECS: Record<string, DashboardReviewSpec> = {
  'w10-d6-b3': {
    tab: 'quiz',
    filter: 'mock',
    detail: '前往刷题页模考入口查看“历史模考成绩曲线”（完成模考后自动记录成绩），并结合错题制定下周补强点',
    buttonLabel: '查看模考成绩'
  },
  'w12-d7-b1': {
    tab: 'quiz',
    filter: 'wrong',
    detail: '前往错题本按到期、仍答错、待巩固分组回顾近期错题（计算与案例专项题库暂未开放）',
    buttonLabel: '回顾错题本'
  },
  'w19-d7-b1': {
    tab: 'quiz',
    filter: 'mock',
    title: '复核个人成绩曲线（模考成绩记录）',
    detail: '前往刷题页模考入口查看已有的历史模考成绩记录（每日小节与作答统计也可在「我的」页查看）',
    buttonLabel: '查看成绩曲线'
  },
  'w21-d7-b1': {
    tab: 'mine',
    detail: '前往「我的」页查看完成小节、作答进度、最近答对占比等已有学习统计',
    buttonLabel: '查看学习统计'
  }
};

export function planBlockAction(block: DailyTaskBlock): PlanBlockAction {
  if (block.id === EXPORT_BACKUP_TASK_ID && block.targetTab === 'dashboard') {
    return { kind: 'export', label: '导出进度备份' };
  }
  const review = DASHBOARD_REVIEW_SPECS[block.id];
  if (review && block.targetTab === (review.tab === 'mine' ? 'dashboard' : review.tab)) {
    if (review.tab === 'mine') return { kind: 'navigate', tab: 'mine', label: review.buttonLabel };
    return { kind: 'navigate', tab: review.tab, filter: review.filter, label: review.buttonLabel };
  }
  if (block.targetTab === 'dashboard') {
    // 原首页自跳转中剩余的均为线下提醒：只保留完成勾选，不做原地跳转
    return { kind: 'check-only' };
  }
  if (block.materialPending) {
    return { kind: 'navigate', tab: 'chapters', filter: block.targetFilter, label: '查看对应精讲' };
  }
  return { kind: 'navigate', tab: block.targetTab, filter: block.targetFilter };
}

function normalizePlanBlock(block: DailyTaskBlock): DailyTaskBlock {
  if (block.targetTab === 'dashboard') {
    if (block.id === EXPORT_BACKUP_TASK_ID) {
      return { ...block, targetTab: 'dashboard', targetFilter: 'export-backup' };
    }
    const review = DASHBOARD_REVIEW_SPECS[block.id];
    if (review) {
      return {
        ...block,
        title: review.title ?? block.title,
        detail: review.detail,
        targetTab: review.tab === 'mine' ? 'dashboard' : review.tab,
        targetFilter: review.tab === 'mine' ? 'mine-stats' : review.filter
      };
    }
    if (block.id === 'w16-d7-b2') {
      return {
        ...block,
        title: '回顾阶段三进度（自我复盘）',
        detail: '案例与论文专项资料暂未开放，本条仅作线下阶段进度自我复盘提醒，完成后勾选即可',
        targetTab: 'dashboard',
        targetFilter: ''
      };
    }
    return { ...block, targetTab: 'dashboard', targetFilter: '' };
  }

  const isSpecPending = block.targetTab === 'calc' || block.targetTab === 'cases' || block.targetTab === 'essay';
  const isQuizCalcPending = block.targetTab === 'quiz' && block.targetFilter === '计算与运筹学';
  if (!isSpecPending && !isQuizCalcPending) return block;

  let target: LessonTarget;
  let categoryText: string;
  let extraTip = '';

  if (block.targetTab === 'calc') {
    categoryText = '计算专项题库、计算器与演算实验室';
    if (block.targetFilter === 'pert') target = TARGETS.pert;
    else if (block.targetFilter === 'evm') target = TARGETS.costControl;
    else if (block.targetFilter === 'cpm') target = TARGETS.cpm;
    else target = firstRuleTarget(block.title, CALC_RULES) ?? firstRuleTarget(block.detail, CALC_RULES) ?? TARGETS.costControl;
  } else if (block.targetTab === 'cases') {
    categoryText = '案例分析题库、评分点与万能话术模板';
    if (block.targetFilter === 'case-domain') {
      target = firstRuleTarget(block.title, TOPIC_RULES) ?? TARGETS.domainWork;
    } else if (block.targetFilter === 'templates') {
      target = TARGETS.change;
    } else {
      target = (block.targetFilter && CASE_TARGETS[block.targetFilter]) || TARGETS.change;
    }
  } else if (block.targetTab === 'essay') {
    categoryText = '论文提纲范文库与论文写作工作台';
    if (block.targetFilter === 'projects') {
      target = TARGETS.feasibility;
      extraTip = '个人项目背景也可先在顶部「素材」页自行整理。';
    } else {
      target = firstRuleTarget(block.title, TOPIC_RULES) ?? firstRuleTarget(block.detail, TOPIC_RULES) ?? TARGETS.feasibility;
    }
  } else {
    categoryText = '“计算与运筹学”独立题库分类（第21章亦暂无配套截图题）';
    target = block.title.includes('进度') ? TARGETS.cpm : TARGETS.or;
  }

  // 保留全部章节目的地映射；title/detail 保留原任务本意，不再用“先学对应精讲”覆盖标题造成重复与重名
  const normalized: DailyTaskBlock = {
    ...block,
    label: '资料筹备中',
    targetTab: 'chapters',
    targetFilter: `${target.ch}:${target.sec - 1}`,
    materialPending: true
  };
  // 保留参考变量说明未开放类别来源（extraTip/categoryText 供后续维护对照，不在标题/详情中重复堆叠提示）
  void categoryText;
  void extraTip;
  return normalized;
}

const buildWeeks = (blueprints: WeekBlueprint[]): StudyWeekPlan[] =>
  blueprints.map((w) => ({
    week: w.week,
    phase: w.phase,
    phaseName: w.phaseName,
    dateRange: w.dateRange,
    title: w.title,
    goal: w.goal,
    isHoliday: w.isHoliday,
    isMilestone: w.isMilestone,
    dailyTemplate: w.days.map((d, idx) => {
      const m1 = w.isHoliday ? 25 : 50;
      const m2 = w.isHoliday ? 20 : 45;
      const m3 = w.isHoliday ? 15 : 25;
      return {
        dayOffset: idx + 1,
        dayName: DAY_NAMES[idx],
        focus: d.focus,
        blocks: [
          {
            id: `w${w.week}-d${idx + 1}-b1`,
            label: w.isHoliday ? '轻学核心' : '精讲输入',
            minutes: m1,
            title: d.b1[0],
            detail: d.b1[1],
            targetTab: d.b1[2],
            targetFilter: d.b1[3]
          },
          {
            id: `w${w.week}-d${idx + 1}-b2`,
            label: w.isHoliday ? '手感刷题' : '刷题实战',
            minutes: m2,
            title: d.b2[0],
            detail: d.b2[1],
            targetTab: d.b2[2],
            targetFilter: d.b2[3]
          },
          {
            id: `w${w.week}-d${idx + 1}-b3`,
            label: '巩固记忆',
            minutes: m3,
            title: d.b3[0],
            detail: d.b3[1],
            targetTab: d.b3[2],
            targetFilter: d.b3[3]
          }
        ].map(normalizePlanBlock)
      };
    })
  }));

const WEEK_BLUEPRINTS: WeekBlueprint[] = [
  {
    week: 1,
    phase: 1,
    phaseName: '阶段一：核心筑基',
    dateRange: '2026.12.09 - 12.15',
    title: '从第1章启程：信息化基础、IT技术、治理管理与工程标准',
    goal: '按教材顺序从第1章稳步起步，轻松拿下前5章选择题高频考点（数字中国2522、云计算/大数据、DCMM、CMMI、ITSS、RPO/RTO），同步巩固已学章节闪卡！',
    days: [
      {
        focus: '第1章：信息化发展与数字中国',
        b1: ['精读第1章：信息基础、新基建与数字中国“2522”', '先看每节置顶核心与速查表，重点掌握信息质量7属性、信融创、数字经济四化', 'chapters', '1'],
        b2: ['刷第1章配套真题与高频题', '边看解析边记清“龙头/核心任务/根本保障”等高频题眼', 'quiz', 'chapter:1'],
        b3: ['背诵第1章高频记忆闪卡', '自动锁定已学章节，3分钟记牢数字中国2522与新基建口诀', 'memory', 'flashcards']
      },
      {
        focus: '第2章：信息技术发展（网络/IoT/云/大数据/AI）',
        b1: ['精读第2章：OSI七层、物联网、云计算与大数据4V', '用生活类比秒懂 IaaS/PaaS/SaaS、价值密度低、联盟链与VR 3I', 'chapters', '2'],
        b2: ['刷第2章配套真题与高频题', '重点巩固二层交换机、三层路由器、TCP/UDP与云计算选型', 'quiz', 'chapter:2'],
        b3: ['背诵第1-2章高频记忆闪卡', '巩固 OSI/4V/区块链/云计算高频辨析卡片', 'memory', 'flashcards']
      },
      {
        focus: '第3章：信息系统治理与IT审计',
        b1: ['精读第3章：IT治理(EDM) vs IT管理与IT审计四阶段', '抓清治理主体是董事会/高层，审计强调独立性与穿行测试', 'chapters', '3'],
        b2: ['刷第3章配套真题与高频题', '重点区分 EDM 与 PBRM 活动边界及审计常用方法', 'quiz', 'chapter:3'],
        b3: ['巩固第1-3章高频记忆闪卡', '优先消灭标记为“不会/模糊”的卡片', 'memory', 'flashcards']
      },
      {
        focus: '第4章：信息系统管理与DCMM',
        b1: ['精读第4章：战略三角、DCMM五级与等保2.0', '必背 DCMM 5级（初受稳量优）及3级“稳健级”、事件vs问题管理', 'chapters', '4'],
        b2: ['刷第4章配套真题与高频题', '把第4版超高频国标 DCMM 与等保三级测评周期刷透', 'quiz', 'chapter:4'],
        b3: ['巩固第1-4章高频记忆闪卡', '强化 DCMM 与等保2.0 必背红线', 'memory', 'flashcards']
      },
      {
        focus: '第5章：信息系统工程（CMMI/ITSS/安全）',
        b1: ['精读第5章：黑白盒测试、CMMI、ITSS与容灾安全', '重点区分 CMMI 3级“已定义级” vs DCMM 3级“稳健级”、RPO vs RTO', 'chapters', '5'],
        b2: ['刷第5章配套真题与高频题', '打通前5章全部选择题高频得分点', 'quiz', 'chapter:5'],
        b3: ['巩固第1-5章高频记忆闪卡', '用闪卡一次性串记三大标准与信息安全核心', 'memory', 'flashcards']
      },
      {
        focus: '周末深化：前5章综合检测',
        b1: ['速览第1-5章“一页速背”核心口诀卡片', '把还没打勾的小节补齐，形成完整前5章知识框架', 'chapters', '1'],
        b2: ['做1次20题阶段随机自测', '检验第1-5章吸收效果，自动沉淀错题', 'quiz', 'random'],
        b3: ['清空本周错题本', '逐题看懂解析与来源出处，彻底扫清盲区', 'quiz', 'wrong']
      },
      {
        focus: '周复盘与轻量休整',
        b1: ['回顾第1-5章置顶重点与速查表', '重点巩固带 ★★★★★ 与 ★★★★ 的高频小节', 'chapters', '4'],
        b2: ['复盘第1-5章剩余错题', '确保基础概念不留尾巴，准备下周进入项目管理主干', 'quiz', 'wrong'],
        b3: ['刷已学章节高频记忆闪卡', '保持手感，10分钟轻松巩固第1-5章', 'memory', 'flashcards']
      }
    ]
  },
  {
    week: 2,
    phase: 1,
    phaseName: '阶段一：核心筑基',
    dateRange: '2026.12.16 - 12.22',
    title: '进入主干：项目管理概论、12原则与立项',
    goal: '进入项目管理主干：理解底层逻辑（第6、7章）与12项原则，建立完整全局观。',
    days: [
      {
        focus: '第6章：项目概念与五大过程组',
        b1: ['精读第6章：项目管理概论', '理解项目特点、PMO类型、组织结构（职能/矩阵/项目型）及价值交付系统', 'chapters', '6'],
        b2: ['刷“项目管理基础与整合”10道题', '边看解析边理解，不用追求全对，重点看懂题干术语', 'quiz', '项目管理基础与整合'],
        b3: ['背诵专业英语前8个高频词', '熟悉 Project/PMO/Stakeholder/Sponsor/EEF/OPA', 'memory', 'flashcards']
      },
      {
        focus: '12项项目管理原则精学',
        b1: ['通读“12项项目管理原则”全景卡', '用白话理解管家精神、聚焦价值、系统思考、裁剪、韧性等核心思想', 'memory', 'principles'],
        b2: ['刷“八大绩效域与12原则”10道题', '检验对12项原则典型应用场景的判断能力', 'quiz', '八大绩效域与12原则'],
        b3: ['49过程总览初认', '打开49过程全景矩阵，认识五大过程组的整体排布规律', 'memory', 'matrix']
      },
      {
        focus: '第7章：项目立项管理',
        b1: ['精读第7章：项目立项与可行性研究', '掌握项目建议书、初步/详细可行性研究、项目评估与立项审批流程', 'chapters', '7'],
        b2: ['复习第6-7章错题并补刷10题', '区分承建方立项与建设方立项的核心差异', 'quiz', '项目管理基础与整合'],
        b3: ['闪卡复习15分钟', '巩固本周已学概念与专业英语词汇', 'memory', 'flashcards']
      },
      {
        focus: '第8章：项目整合管理（上）',
        b1: ['精读第8章：章程、计划、执行与知识', '搞懂项目章程的权威性与发起人签发原则、项目管理计划的整合性', 'chapters', '8'],
        b2: ['在49过程矩阵精查整合管理7个过程', '逐个点击查看整合管理7个过程的白话解释与关键输出', 'memory', 'matrix'],
        b3: ['默背整合管理口诀', '“章程计划指管监，变更收尾记心间”+ 闪卡5张', 'memory', 'flashcards']
      },
      {
        focus: '第8章：整体变更控制与收尾（下）',
        b1: ['吃透整体变更控制8步标准流程', '变更流程是三科超级高频考点！务必背熟提出-评估-CCB审批-实施-验证-归档', 'chapters', '8'],
        b2: ['练1道整合与变更控制案例找错题', '先自己找茬，再对照“三段式模板”和踩分点复盘', 'cases', 'case-integration'],
        b3: ['总结本周高频错题与术语', '整理错题本，确保本周基础概念无死角', 'quiz', 'wrong']
      },
      {
        focus: '周末深化：选定论文项目背景雏形',
        b1: ['精读论文工作台2个零基础范例项目', '选定1个企业数字化平台 + 1个AI政务平台作为自己的备考主素材', 'essay', 'projects'],
        b2: ['做1次20题阶段随机自测', '检验第6-8章吸收效果，标记薄弱知识点', 'quiz', 'random'],
        b3: ['49过程矩阵自测（整合模块）', '逐个核对整合管理7过程在五大过程组中的位置', 'memory', 'matrix']
      },
      {
        focus: '周复盘与轻量休整',
        b1: ['回顾第6-8章导读卡片与口诀', '查漏补缺，把没打卡的章节完成标记', 'chapters', '6'],
        b2: ['清空本周错题本', '逐题重做错题，理解后移出错题本', 'quiz', 'wrong'],
        b3: ['闪卡间隔复习', '强化标记为“模糊/不会”的卡片', 'memory', 'flashcards']
      }
    ]
  },
  {
    week: 3,
    phase: 1,
    phaseName: '阶段一：核心筑基',
    dateRange: '2026.12.23 - 12.29',
    title: '铁三角攻坚（上）：范围管理与进度管理',
    goal: '攻克第9章（范围）和第10章（进度），彻底搞懂WBS、确认范围vs控制质量、网络图基础概念。',
    days: [
      {
        focus: '第9章：范围管理（规划、需求、定义）',
        b1: ['精读第9章：收集需求与定义范围', '掌握需求跟踪矩阵、产品范围vs项目范围、范围说明书内容', 'chapters', '9'],
        b2: ['刷“范围进度成本”10道选择题', '聚焦范围管理与需求工具（亲和图、思维导图、原型法、焦点小组）', 'quiz', '范围进度成本'],
        b3: ['背诵范围管理6过程口诀', '“规收定创，认控范围”并点击矩阵查看ITTO', 'memory', 'matrix']
      },
      {
        focus: '第9章：创建WBS、确认与控制范围',
        b1: ['吃透WBS分解原则与范围基准组成', '牢记100%原则、独立责任原则、控制账户、规划包、工作包与WBS词典', 'chapters', '9'],
        b2: ['练1道范围蔓延与WBS案例找错题', '重点区分“确认范围（客户正式验收）”与“控制质量（内部核实正确性）”', 'cases', 'case-scope'],
        b3: ['闪卡巩固范围核心辨析与英语词', '重点记 Scope Creep / WBS / Validate vs Verify', 'memory', 'flashcards']
      },
      {
        focus: '第10章：进度管理（定义与排列活动）',
        b1: ['精读第10章前半部分：活动与逻辑关系', '掌握紧前关系绘图法PDM（FS/FF/SS/SF）、提前量与滞后量、强制/选择依赖', 'chapters', '10'],
        b2: ['在计算实验室体验关键路径可视化图', '直观理解顺推取大、逆推取小、总时差TF与自由时差FF', 'calc', 'cpm'],
        b3: ['背诵进度管理6过程口诀', '“规定义排估，制计控进度”', 'memory', 'matrix']
      },
      {
        focus: '第10章：估算时间、制订与控制进度',
        b1: ['精读第10章后半部分：估算与压缩工期', '对比类比/参数/三点/自下而上估算；吃透赶工vs快速跟进、资源平衡vs资源平滑', 'chapters', '10'],
        b2: ['刷“范围进度成本”12道题', '强化关键路径、资源优化与进度压缩的选择题辨析', 'quiz', '范围进度成本'],
        b3: ['体验三点估算PERT计算器', '记住 68.26% / 95.46% / 99.73% 三组经典正态分布概率', 'calc', 'pert']
      },
      {
        focus: '进度网络图基础计算演练',
        b1: ['完成计算题特训营第1-2道CPM/PERT题', '拿纸笔亲手推一遍六标时，不要只看答案', 'calc', 'drills'],
        b2: ['练1道进度延误案例找错题', '熟记“进度落后的6大标准补救措施”', 'cases', 'case-schedule'],
        b3: ['英语与ITTO闪卡15张', '巩固 CPM / PERT / Milestone / Fast Tracking / Crashing', 'memory', 'flashcards']
      },
      {
        focus: '周末深化：范围+进度综合串联',
        b1: ['阅读论文《进度管理》与《范围管理》提纲', '看看如何把WBS、甘特图、赶工写进真实项目案例里', 'essay', 'topics'],
        b2: ['做1次20题随机自测', '检验前两周累计正确率（目标≥65%）', 'quiz', 'random'],
        b3: ['49过程矩阵自测（整合+范围+进度）', '连续挑战19个过程全部答对', 'memory', 'matrix']
      },
      {
        focus: '周复盘与错题清零',
        b1: ['重读第9-10章易错避坑卡片', '总结自己最容易混淆的2-3组概念', 'chapters', '10'],
        b2: ['重做本周错题本全部错题', '确保每道错题都能说出为什么选该项', 'quiz', 'wrong'],
        b3: ['复习闪卡队列', '优先攻克“不会”和“模糊”卡片', 'memory', 'flashcards']
      }
    ]
  },
  {
    week: 4,
    phase: 1,
    phaseName: '阶段一：核心筑基',
    dateRange: '2026.12.30 - 2027.01.05',
    title: '铁三角收官与品质保障：成本管理与质量管理',
    goal: '攻克第11章（成本+挣值EVM入门）和第12章（质量管理与老七种工具），突破成本计算第一关。',
    days: [
      {
        focus: '第11章：成本估算与成本预算',
        b1: ['精读第11章前半部分：成本分类与预算', '掌握直接/间接、固定/可变、沉没/机会成本；牢记成本基准=预算不含管理储备', 'chapters', '11'],
        b2: ['刷“范围进度成本”成本类选择题', '重点攻克估算精度区间（粗略量级-25%~+75%，确定性-5%~+10%）', 'quiz', '范围进度成本'],
        b3: ['背诵成本4过程口诀', '“规估预控，成本有数”并核对矩阵ITTO', 'memory', 'matrix']
      },
      {
        focus: '第11章核心：挣值管理（EVM）完全入门',
        b1: ['用EVM交互实验室亲手调滑块理解公式', '彻底搞懂 PV/EV/AC、CV/SV、CPI/SPI、典型vs非典型EAC', 'calc', 'evm'],
        b2: ['完成计算题特训营第3-4道EVM计算题', '训练“先列公式→再代数字→下状态结论→给纠偏措施”四步法', 'calc', 'drills'],
        b3: ['背诵公式闪卡10张', '达到闭眼写出全部8个挣值核心公式的熟练度', 'memory', 'flashcards']
      },
      {
        focus: '第12章：规划质量管理与质量成本',
        b1: ['精读第12章前半部分：质量vs等级、COQ', '掌握一致性成本（预防+评估）与非一致性成本（内部失败+外部失败）', 'chapters', '12'],
        b2: ['刷“质量资源沟通干系人”质量类题目', '重点辨析质量保证（管理质量，面向过程）与质量控制（面向可交付成果）', 'quiz', '质量资源沟通干系人'],
        b3: ['背诵质量3过程口诀', '“规管控，质量通”并熟悉因果图/帕累托图/控制图', 'memory', 'matrix']
      },
      {
        focus: '第12章：管理质量、控制质量与质量工具',
        b1: ['精读第12章后半部分：质量审计与七工具', '记住质量审计属于“管理质量”、核实的可交付成果出自“控制质量”', 'chapters', '12'],
        b2: ['练1道质量管理案例找错题', '熟悉2026年高项刚考过的质量管理高频套路', 'cases', 'case-quality'],
        b3: ['专业英语质量与成本词汇闪卡', '熟记 EVM/PV/EV/AC/QA/QC/Grade/Quality', 'memory', 'flashcards']
      },
      {
        focus: '成本+质量综合巩固',
        b1: ['研读论文《质量管理》与《成本管理》提纲', '学习在论文中如何写质量审计、缺陷密度与EVM监控数据', 'essay', 'topics'],
        b2: ['练1道成本超支案例题', '掌握成本偏差纠偏与变更审批的标准话术', 'cases', 'case-cost'],
        b3: ['复习本周错题本', '重点复查成本储备和质量工具辨析题', 'quiz', 'wrong']
      },
      {
        focus: '周末强化：前6大知识领域大串联',
        b1: ['在49过程矩阵测试前6大领域（29个过程）', '遮罩模式检验：整合7+范围6+进度6+成本4+质量3', 'memory', 'matrix'],
        b2: ['做1次25题综合自测', '检验前3周核心章节掌握度（目标≥70%）', 'quiz', 'random'],
        b3: ['用EVM计算器自拟2组数字做心算训练', '做到看到CPI/SPI立刻判断“进度快慢+成本盈亏”', 'calc', 'evm']
      },
      {
        focus: '周复盘与知识整理',
        b1: ['速览第11-12章导读与易错点', '完成章节掌握打卡', 'chapters', '12'],
        b2: ['清空错题本', '确保本周错题彻底消化', 'quiz', 'wrong'],
        b3: ['闪卡轻松复习', '巩固薄弱闪卡', 'memory', 'flashcards']
      }
    ]
  },
  {
    week: 5,
    phase: 1,
    phaseName: '阶段一：核心筑基',
    dateRange: '2027.01.06 - 01.12',
    title: '人的艺术：资源、沟通与干系人管理',
    goal: '攻克第13、14、17章，掌握塔克曼五阶段、冲突解决五策略、沟通渠道公式与权力利益方格。',
    days: [
      {
        focus: '第13章：资源管理与团队建设',
        b1: ['精读第13章：RACI矩阵与塔克曼五阶段', '掌握形成-震荡-规范-发挥-解散；对比激励理论（马斯洛/赫茨伯格/X-Y理论）', 'chapters', '13'],
        b2: ['刷“质量资源沟通干系人”资源类题目', '重点区分“控制资源（仅限实物资源）”与“管理团队（人力资源）”', 'quiz', '质量资源沟通干系人'],
        b3: ['背诵资源6过程口诀', '“规估获，建管控资源”', 'memory', 'matrix']
      },
      {
        focus: '第13章：冲突管理五种策略',
        b1: ['吃透冲突解决五策略及适用场景', '撤退/回避、缓和/包容、妥协/调解、强迫/命令、合作/解决问题（最优选双赢）', 'chapters', '13'],
        b2: ['复习49过程矩阵（资源+沟通）', '重点对比“管理团队”与“建设团队”的工具差异', 'memory', 'matrix'],
        b3: ['闪卡巩固团队与激励理论', '熟记 RACI / RBS / 赫茨伯格双因素理论', 'memory', 'flashcards']
      },
      {
        focus: '第14章：项目沟通管理',
        b1: ['精读第14章：沟通模型与沟通渠道计算', '牢记沟通渠道公式 n(n-1)/2，注意“新增人数”陷阱；区分拉式/推式/交互式沟通', 'chapters', '14'],
        b2: ['刷沟通管理选择题 + 心算5道渠道题', '区分沟通管理计划内容与干系人参与计划内容', 'quiz', '质量资源沟通干系人'],
        b3: ['背诵沟通3过程口诀', '“规管监，通沟通”', 'memory', 'matrix']
      },
      {
        focus: '第17章：项目干系人管理',
        b1: ['精读第17章：识别干系人与权力/利益方格', '牢记四象限策略：重点管理/令其满意/随时告知/监督；参与度评估矩阵5级', 'chapters', '17'],
        b2: ['练1道干系人与沟通冲突案例题', '掌握干系人漏识别、需求抵触、沟通不畅的标准解题套路', 'cases', 'case-stakeholder'],
        b3: ['背诵干系人4过程口诀', '“识规管监，系人安”', 'memory', 'matrix']
      },
      {
        focus: '资源+沟通+干系人辨析专题',
        b1: ['对照第13、14、17章高频易错坑点', '明确：沟通解决“信息如何传”，干系人解决“如何赢得支持减少抵制”', 'chapters', '17'],
        b2: ['刷“质量资源沟通干系人”剩余题目', '把本板块全部题目刷透', 'quiz', '质量资源沟通干系人'],
        b3: ['阅读论文《干系人管理》提纲', '学习如何在论文中绘制权力利益方格与参与度评估矩阵', 'essay', 'topics']
      },
      {
        focus: '周末深化：元旦后节奏巩固',
        b1: ['49过程矩阵专项测试（覆盖8大领域）', '已掌握整合/范围/进度/成本/质量/资源/沟通/干系人', 'memory', 'matrix'],
        b2: ['做1次25题随机刷题', '检验跨章节综合识别能力', 'quiz', 'random'],
        b3: ['闪卡复习20张', '补强专业英语词汇', 'memory', 'flashcards']
      },
      {
        focus: '周复盘与错题整理',
        b1: ['回顾第13、14、17章核心口诀', '勾选章节已掌握', 'chapters', '13'],
        b2: ['清空错题本', '重点复盘冲突策略与沟通渠道计算', 'quiz', 'wrong'],
        b3: ['轻量闪卡记忆', '保持每天2小时轻松惯性', 'memory', 'flashcards']
      }
    ]
  },
  {
    week: 6,
    phase: 1,
    phaseName: '阶段一：核心筑基',
    dateRange: '2027.01.13 - 01.19',
    title: '护航防线：风险管理、采购管理与配置变更',
    goal: '收官十大知识领域（第15章风险、第16章采购）及第19章配置与变更管理，实现49个过程100%打通！',
    days: [
      {
        focus: '第15章：风险管理（识别与定性/定量分析）',
        b1: ['精读第15章前半部分：风险分类与分析', '区分已知/未知风险、应急储备vs管理储备；记住定性排优先级、定量算数值（EMV/决策树）', 'chapters', '15'],
        b2: ['刷“风险采购配置高级”风险类题目', '掌握SWOT、概率影响矩阵、蒙特卡洛模拟、敏感性分析（龙卷风图）', 'quiz', '风险采购配置高级'],
        b3: ['背诵风险7过程口诀', '“规识定定，规实监风险”', 'memory', 'matrix']
      },
      {
        focus: '第15章：威胁/机会应对策略与AI安全风险',
        b1: ['精读第15章后半部分：5种威胁+5种机会策略', '威胁：上报/规避/转移/减轻/接受；机会：上报/开拓/分享/提高/接受', 'chapters', '15'],
        b2: ['练1道风险与AI安全合规案例题', '对标2026最新考情，熟悉数据隐私、算法合规、安全应急演练等风险应对', 'cases', 'case-risk'],
        b3: ['闪卡记忆风险与储备核心辨析', '牢记“应急储备在基准内，管理储备在基准外”', 'memory', 'flashcards']
      },
      {
        focus: '第16章：项目采购与合同管理',
        b1: ['精读第16章：采购流程与三大合同类型', '吃透总价合同（FFP/FPIF/FPEPA）、成本补偿（CPFF/CPIF/CPAF）、工料合同风险分担', 'chapters', '16'],
        b2: ['练1道采购与合同管理案例题', '掌握合同违约、分包限制（主体不得分包/不得再分包）、索赔流程', 'cases', 'case-procurement'],
        b3: ['背诵采购3过程口诀', '“规实控，采购清”', 'memory', 'matrix']
      },
      {
        focus: '第19章：配置管理与变更管理',
        b1: ['精读第19章：三大配置库与版本号规则', '牢记开发库/受控库/产品库权限，草稿0.YZ、正式X.Y、修改X.YZ版本号规则', 'chapters', '19'],
        b2: ['练1道配置与收尾管理案例题', '掌握配置审计（功能配置审计vs物理配置审计）与基线管理', 'cases', 'case-config'],
        b3: ['刷“风险采购配置高级”选择题', '把配置库与合同类型题全部攻克', 'quiz', '风险采购配置高级']
      },
      {
        focus: '里程碑：49个过程全部通关验收',
        b1: ['在49过程全景矩阵进行全表复盘', '逐一检查五大过程组（启动2、规划24、执行10、监控12、收尾1）', 'memory', 'matrix'],
        b2: ['开展49过程全表自测挑战', '目标正确率 ≥ 85%，背熟十大管理口诀', 'memory', 'matrix'],
        b3: ['阅读论文《风险与AI安全》提纲', '提前熟悉2026年爆款真题的写作结构', 'essay', 'topics']
      },
      {
        focus: '周末深化：十大管理全盘检测',
        b1: ['做1次30题十大管理综合刷题', '检验全部十大知识领域综合水平', 'quiz', 'random'],
        b2: ['完成1道决策树EMV计算题', '巩固风险定量分析核心计算', 'calc', 'drills'],
        b3: ['整理错题本', '重点复盘合同类型与配置版本号', 'quiz', 'wrong']
      },
      {
        focus: '周复盘与休整',
        b1: ['浏览第15/16/19章避坑提示', '完成章节已学打卡', 'chapters', '19'],
        b2: ['清空错题本', '零遗留进入第18章八大绩效域', 'quiz', 'wrong'],
        b3: ['闪卡巩固本周词汇与口诀', '重点强化采购/风险英文术语', 'memory', 'flashcards']
      }
    ]
  },
  {
    week: 7,
    phase: 1,
    phaseName: '阶段一：核心筑基',
    dateRange: '2027.01.20 - 01.26',
    title: '第4版王牌：八大项目绩效域深度吃透',
    goal: '彻底拿下第18章“八大项目绩效域”（2025–2027论文与选择题绝对焦点），完成阶段一核心筑基！',
    isMilestone: '阶段一完成 · 建议关注人社部2027年度考试计划官宣！',
    days: [
      {
        focus: '绩效域总览 + 干系人 & 团队绩效域',
        b1: ['精读第18章导读 + 干系人/团队绩效域卡', '掌握预期目标、绩效要点、执行效果检查方法及服务型领导力', 'memory', 'domains'],
        b2: ['刷“八大绩效域与12原则”10题', '注意与传统干系人/资源管理的表述区别', 'quiz', '八大绩效域与12原则'],
        b3: ['用遮罩模式背诵前2个绩效域预期目标', '结合论文视角理解如何落地', 'memory', 'domains']
      },
      {
        focus: '开发方法与生命周期 + 规划绩效域',
        b1: ['精读开发方法与规划绩效域卡片', '掌握4种交付节奏、预测/适应/混合方法选择、规划估算的4个维度（区间/准确度/精确度/信心）', 'memory', 'domains'],
        b2: ['对照第18章核心考点精讲卡片', '理清开发方法与项目不确定性/需求变化率的匹配关系', 'chapters', '18'],
        b3: ['闪卡记忆绩效域要点', '强化高频选择题表述', 'memory', 'flashcards']
      },
      {
        focus: '项目工作 + 交付绩效域（2025真题重点）',
        b1: ['精读项目工作与交付绩效域卡片', '重点背熟交付绩效域5条预期目标、价值交付、可交付物与质量要点', 'memory', 'domains'],
        b2: ['研读2025真题论文《论交付绩效域》提纲', '搞懂“五大过程组 × 绩效域协同 + 测量指标”的最新考法', 'essay', 'topics'],
        b3: ['遮罩自测中段4个绩效域', '能复述每个域的核心关键词', 'memory', 'domains']
      },
      {
        focus: '度量 + 不确定性绩效域（2025真题重点）',
        b1: ['精读度量与不确定性绩效域卡片', '掌握SMART原则、霍桑效应/虚荣指标等度量陷阱；模糊性/复杂性/风险应对', 'memory', 'domains'],
        b2: ['研读2025真题论文《论不确定性绩效域》提纲', '学会把集合设计、增加韧性、迭代探针写入实战案例', 'essay', 'topics'],
        b3: ['刷完“八大绩效域与12原则”全部题目', '检验绩效域选择题准确率', 'quiz', '八大绩效域与12原则']
      },
      {
        focus: '八大绩效域综合案例与协同逻辑',
        b1: ['练1道绩效域综合案例分析题', '训练用第4版绩效域术语作答主观题的能力', 'cases', 'case-domain'],
        b2: ['用遮罩模式一口气过完8大绩效域', '检查是否能区分每个域的“检查方法/指标”', 'memory', 'domains'],
        b3: ['复习闪卡中全部八大绩效域卡片', '彻底固化记忆', 'memory', 'flashcards']
      },
      {
        focus: '阶段一总验收小测',
        b1: ['在题库进行一次40题阶段综合检测', '评估阶段一（第6-19章）掌握度（目标≥70%）', 'quiz', 'random'],
        b2: ['定稿个人2个论文项目背景卡片', '在论文工作台把项目背景微调成你顺口好记的版本并保存', 'essay', 'workspace'],
        b3: ['复盘阶段一错题本', '清理所有历史错题', 'quiz', 'wrong']
      },
      {
        focus: '阶段一总结与调整',
        b1: ['检查第6-19章全部打卡进度', '确认14个核心章节全部标绿', 'chapters', '18'],
        b2: ['查官网确认2027考试官方日期', '关注 ruankao.org.cn 2027年考试计划通知', 'dashboard', ''],
        b3: ['闪卡轻复习', '准备进入阶段二：广度补全+计算满分攻坚', 'memory', 'flashcards']
      }
    ]
  },
  {
    week: 8,
    phase: 2,
    phaseName: '阶段二：广度+计算',
    dateRange: '2027.01.27 - 02.02',
    title: '高级管理与科学基础（第20-21章）+ 挣值计算满分战',
    goal: '拿下第20章高级项目管理、第21章运筹学经典题型，并将挣值管理（EVM）计算练到100%稳拿满分。',
    days: [
      {
        focus: '第20章：项目集、项目组合与OPM',
        b1: ['精读第20章：项目/项目集/项目组合区别', '记住项目集重“收益协同”、项目组合重“战略对齐与资源优先级”、OPM组织级成熟度', 'chapters', '20'],
        b2: ['刷“风险采购配置高级”高级管理题目', '熟悉项目集5大绩效域与组合管理过程', 'quiz', '风险采购配置高级'],
        b3: ['EVM交互实验室深度推演', '熟练区分典型/非典型/既考虑CPI又考虑SPI的EAC公式', 'calc', 'evm']
      },
      {
        focus: '第21章：运筹学——最短路径与最小生成树',
        b1: ['精读第21章前半部分：图论与网络优化', '掌握最小生成树（避圈法找最省连线）和最短路径（逐点标号法）', 'chapters', '21'],
        b2: ['刷“计算与运筹学”选择题', '通过画图法秒杀图论选择题', 'quiz', '计算与运筹学'],
        b3: ['完成1道挣值+关键路径综合大题', '真题最常考进度网络图结合EVM的复合计算', 'calc', 'drills']
      },
      {
        focus: '第21章：线性规划、指派与决策树',
        b1: ['精读第21章后半部分：线性规划与决策', '学会列二元不等式求交点最优解（利润最大/成本最小）+ 乐观/悲观/后悔值决策法', 'chapters', '21'],
        b2: ['完成计算特训营运筹学与经济评估题目', '掌握动态/静态投资回收期、NPV净现值计算', 'calc', 'drills'],
        b3: ['公式闪卡强化记忆', '覆盖 EVM / PERT / 沟通渠道 / NPV / TCPI', 'memory', 'flashcards']
      },
      {
        focus: '挣值管理（EVM）魔鬼特训',
        b1: ['独立完成2道复杂挣值计算题（含TCPI与纠偏）', '训练找准“截至某天”的PV、EV、AC数值，防止看错进度百分比', 'calc', 'drills'],
        b2: ['刷“计算与运筹学”剩余题目', '检查每道计算选择题的解题速度（控制在2分钟/题）', 'quiz', '计算与运筹学'],
        b3: ['复盘计算题常见低级失误清单', '如单位万元/元混用、完工估算ETC vs EAC看混', 'calc', 'evm']
      },
      {
        focus: '第22-23章：组织通用治理与通用管理',
        b1: ['精读第22-23章高频考点', '掌握组织治理原则、战略管理、流程管理、绩效管理（平衡计分卡BSC四个维度）', 'chapters', '22'],
        b2: ['快速阅读第23章知识管理与营销/人力资源基础', '作为选择题常识性得分点轻松掌握', 'chapters', '23'],
        b3: ['闪卡复习20张', '重点记平衡计分卡四维度与专业英语', 'memory', 'flashcards']
      },
      {
        focus: '周末：节前阶段大复盘',
        b1: ['独立完成1次35题综合测验', '覆盖第1-23章全部知识域（目标≥70%）', 'quiz', 'random'],
        b2: ['复查计算特训营全部10道题', '把还没打勾的计算题全部补完', 'calc', 'drills'],
        b3: ['整理错题本为春节轻复习做准备', '春节只需每天轻松刷错题和闪卡即可', 'quiz', 'wrong']
      },
      {
        focus: '节前轻松收尾',
        b1: ['检查第20-23章打卡状态', '全书24章已完成23章！', 'chapters', '23'],
        b2: ['49过程矩阵轻松默测', '保持对十大管理过程的肌肉记忆', 'memory', 'matrix'],
        b3: ['闪卡复习15分钟', '开心迎接2027年新春佳节', 'memory', 'flashcards']
      }
    ]
  },
  {
    week: 9,
    phase: 2,
    phaseName: '阶段二：广度+计算',
    dateRange: '2027.02.03 - 02.09',
    title: '春节轻学习缓冲周（除夕2.5 — 初三2.8）',
    goal: '劳逸结合，每天仅需30–60分钟碎片学习保手感：刷错题、翻闪卡、记口诀，不掉队不焦虑！',
    isHoliday: true,
    isMilestone: '春节假期（2.5-2.13）弹性轻节奏模式',
    days: [
      {
        focus: '节前收尾：第24章法规初识',
        b1: ['速览第24章：招投标法与政府采购法', '先看一遍关键数字红线（5/10/15/20/30日、2%、10%）', 'chapters', '24'],
        b2: ['刷10道法律法规选择题', '感受真题对天数与百分比的考法', 'quiz', '法律法规与标准'],
        b3: ['法律法规闪卡12张', '轻松翻看混个眼熟', 'memory', 'flashcards']
      },
      {
        focus: '腊月廿九：轻量刷题',
        b1: ['翻看八大绩效域预期目标卡片', '挑4个绩效域快速过一遍', 'memory', 'domains'],
        b2: ['随机刷10道综合选择题', '利用碎片时间随时随地刷完', 'quiz', 'random'],
        b3: ['英语闪卡10张', '稳拿5分英语题', 'memory', 'flashcards']
      },
      {
        focus: '除夕（2月5日）：极简打卡',
        b1: ['翻看12项项目管理原则', '5分钟浏览一遍保持印象', 'memory', 'principles'],
        b2: ['随机刷5道选择题', '过年也要保住连续学习手感！', 'quiz', 'random'],
        b3: ['49过程口诀快速念一遍', '祝新春快乐，2027逢考必过！', 'memory', 'flashcards']
      },
      {
        focus: '大年初一（2月6日）：极简打卡',
        b1: ['翻看1篇自己选定的论文项目背景', '在脑海里过一遍项目投资额、工期和模块', 'essay', 'projects'],
        b2: ['随机刷5道选择题', '5分钟搞定打卡', 'quiz', 'random'],
        b3: ['英语闪卡5张', '轻松保持记忆曲线', 'memory', 'flashcards']
      },
      {
        focus: '大年初二（2月7日）：闪卡保鲜',
        b1: ['翻看剩余4个绩效域卡片', '巩固交付/度量/不确定性绩效域', 'memory', 'domains'],
        b2: ['重做5道历史错题', '温故知新', 'quiz', 'wrong'],
        b3: ['法律法规红线闪卡6张', '记住20天/15天/30天/2%/10%', 'memory', 'flashcards']
      },
      {
        focus: '大年初三（2月8日）：计算保鲜',
        b1: ['打开EVM计算器核对全部8个公式', '花10分钟在心里默背一遍公式', 'calc', 'evm'],
        b2: ['随机刷10道选择题', '保持题感', 'quiz', 'random'],
        b3: ['英语闪卡10张', '消灭生僻缩写', 'memory', 'flashcards']
      },
      {
        focus: '大年初四（2月9日）：逐步收心',
        b1: ['浏览49过程全景矩阵', '检查是否有遗忘的过程名称', 'memory', 'matrix'],
        b2: ['重做5道错题', '清理错题本', 'quiz', 'wrong'],
        b3: ['阅读1篇高分论文提纲', '提前为节后论文训练预热', 'essay', 'topics']
      }
    ]
  },
  {
    week: 10,
    phase: 2,
    phaseName: '阶段二：广度+计算',
    dateRange: '2027.02.10 - 02.16',
    title: '节后收心：第24章法律法规全通关 + 全书24章一轮收官',
    goal: '假期后半段轻量过渡，2月14日返工起恢复每天2小时节奏，拿下第24章法规标准，完成全书24章一轮通学！',
    isMilestone: '全书24章一轮全部学完！',
    days: [
      {
        focus: '初五（2.10）：轻量刷题',
        b1: ['精读第24章：知识产权与著作权保护期', '记住自然人终身+50年、法人/软件发表后50年、发明专利20年/实用新型10年/外观15年', 'chapters', '24'],
        b2: ['刷“法律法规与标准”10题', '重点攻克著作权归属（职务作品vs委托作品）', 'quiz', '法律法规与标准'],
        b3: ['闪卡巩固法规与标准', '区分国标GB/推荐GB/T/行标/企标', 'memory', 'flashcards']
      },
      {
        focus: '初六（2.11）：数据安全与网络安全法',
        b1: ['精读第24章：数据安全法、网安法与个保法', '这是2026-2027新热点，与AI安全论文直接联动', 'chapters', '24'],
        b2: ['刷“法律法规与标准”剩余题目', '把全部法律题刷透', 'quiz', '法律法规与标准'],
        b3: ['专业英语闪卡15张', '巩固合同与采购英文术语', 'memory', 'flashcards']
      },
      {
        focus: '初七（2.12）：招投标红线默背',
        b1: ['梳理第24章全部数字红线表', '5日/10日/15日/20日/30日、投标保证金不超过项目估算价的2%/10%、200万/10%', 'chapters', '24'],
        b2: ['随机刷15道综合题', '逐步恢复节前答题节奏', 'quiz', 'random'],
        b3: ['闪卡复习法规与公式', '清除所有模糊卡片', 'memory', 'flashcards']
      },
      {
        focus: '初八（2.13）：假期最后一天收心',
        b1: ['检查全书24章学习进度', '把遗漏的章节补齐打卡，达成24/24！', 'chapters', '24'],
        b2: ['做1道挣值管理EVM计算题', '找回计算题手感', 'calc', 'drills'],
        b3: ['复盘错题本', '清理春节期间积累的错题', 'quiz', 'wrong']
      },
      {
        focus: '返工恢复2小时：专业英语专项突破',
        b1: ['系统背诵闪卡库全部50+专业英语词', '将不认识的词标为“不会”，集中攻克', 'memory', 'flashcards'],
        b2: ['集中刷完题库全部“专业英语”真题', '学会通过关键词与PMBOK常识秒杀5分英语题', 'quiz', '专业英语'],
        b3: ['复盘英文题解题规律', '总结高频缩写对照表', 'memory', 'flashcards']
      },
      {
        focus: '周末：第一次75题全真摸底测试',
        b1: ['在综合知识题库进行完整75题全真模考', '严格限时120分钟，评估一轮复习真实水位（摸底≥40分即非常优秀！）', 'quiz', 'mock'],
        b2: ['逐题精析模考错题', '查看各板块得分率，找出最薄弱的2个板块', 'quiz', 'wrong'],
        b3: ['记录模考成绩并制定下周补强点', '一轮摸底重在暴露盲区，不焦虑分数', 'dashboard', '']
      },
      {
        focus: '周复盘与补强',
        b1: ['针对摸底最弱的2个章节重读精讲', '回炉吃透失分点', 'chapters', '8'],
        b2: ['重做模考全部错题', '确保同样考点不再错第二次', 'quiz', 'wrong'],
        b3: ['49过程全表快速复盘', '巩固十大管理主骨架', 'memory', 'matrix']
      }
    ]
  },
  {
    week: 11,
    phase: 2,
    phaseName: '阶段二：广度+计算',
    dateRange: '2027.02.17 - 02.23',
    title: '计算题魔鬼通关周（进度+挣值+三点+运筹学）',
    goal: '集中一周把高项所有会考的计算题型彻底打穿，做到“看到计算题就笑，稳拿20-25分”！',
    days: [
      {
        focus: '双代号/单代号网络图与六标时专练',
        b1: ['在CPM实验室精研六标时推算规则', '重点区分最早/最迟时间、总时差TF、自由时差FF的精确求法', 'calc', 'cpm'],
        b2: ['独立重算特训营CPM类全部题目', '要求不看提示独立写出全部路径与关键路径', 'calc', 'drills'],
        b3: ['刷“计算与运筹学”进度类选择题', '限时2分钟/题', 'quiz', '计算与运筹学']
      },
      {
        focus: '关键路径赶工优化与成本最省策略',
        b1: ['精研工期压缩与双关键路径转移规律', '记住：出现多条关键路径时，必须同时压缩才能缩短总工期！', 'calc', 'drills'],
        b2: ['练1道进度压缩综合计算大题', '写出每压缩1天的费用增量对比表', 'calc', 'drills'],
        b3: ['背诵赶工与快速跟进对比口诀', '赶工增成本换时间，快速跟进增风险换时间', 'memory', 'flashcards']
      },
      {
        focus: '挣值管理（EVM）全指标专练',
        b1: ['在EVM实验室演练4种项目状态组合', '超前节约/超前超支/落后节约/落后超支各自应对措施', 'calc', 'evm'],
        b2: ['独立完成特训营全部EVM计算题', '必须默写公式+步骤+中文诊断+至少3条纠偏措施', 'calc', 'drills'],
        b3: ['背诵TCPI完工尚需绩效指数公式', '(BAC-EV)/(BAC-AC) 与 (BAC-EV)/(EAC-AC)', 'memory', 'flashcards']
      },
      {
        focus: '进度网络图 + 挣值分析复合大题',
        b1: ['攻克最难也最常考的“网络图+表格+挣值”综合题', '学会按时间点切分，算出各活动的计划完成比例PV与实际完成EV', 'calc', 'drills'],
        b2: ['对照采分点检查自己的步骤规范度', '确保公式分、中间过程分一分不丢', 'calc', 'drills'],
        b3: ['刷15道综合知识随机题保持广度', '防止偏科', 'quiz', 'random']
      },
      {
        focus: '三点估算（PERT）与正态分布概率',
        b1: ['在PERT实验室演练区间概率计算', '熟练应用 68.26%、95.46%、99.73% 及单侧尾概率（如+1σ以内=84.13%）', 'calc', 'pert'],
        b2: ['完成特训营PERT与多活动路径标准差题', '牢记：路径总方差 = 各关键活动方差之和，再开根号！', 'calc', 'drills'],
        b3: ['复习公式闪卡', '彻底封存所有计算公式', 'memory', 'flashcards']
      },
      {
        focus: '周末：运筹学+经济评估全清',
        b1: ['完成线性规划、决策树EMV、NPV投资回收期全部计算题', '拿下综合知识里5-8分的高含金量计算题', 'calc', 'drills'],
        b2: ['限时刷完题库全部“计算与运筹学”题', '目标准确率 ≥ 85%', 'quiz', '计算与运筹学'],
        b3: ['复盘计算错题并打卡全部计算模块', '达成计算特训营 100% 通关', 'calc', 'drills']
      },
      {
        focus: '周复盘与综合刷题',
        b1: ['做1次25题跨章节随机自测', '保持综合知识整体热度', 'quiz', 'random'],
        b2: ['清空错题本', '逐题过关', 'quiz', 'wrong'],
        b3: ['闪卡复习20张', '重点记英文术语和法律法规', 'memory', 'flashcards']
      }
    ]
  },
  {
    week: 12,
    phase: 2,
    phaseName: '阶段二：广度+计算',
    dateRange: '2027.02.24 - 03.02',
    title: '综合知识二轮提分 + 案例找错方法论入门',
    goal: '把综合知识10大板块全部二刷一遍拉高到50+分，同时吃透案例找错“三段式”万能方法。',
    days: [
      {
        focus: '二刷：信息化技术 + 治理标准板块',
        b1: ['重刷“信息化与IT技术”+“治理工程与标准”', '目标正确率 ≥ 80%，查漏补缺前5章盲区', 'quiz', '信息化与IT技术'],
        b2: ['速览案例找错“三段式”模板与万金油漏洞库', '掌握4大排查维度：流程缺失/角色越权/沟通缺失/基准失控', 'cases', 'templates'],
        b3: ['闪卡巩固前5章标准与术语', 'DCMM/ITSS/CMMI/2522', 'memory', 'flashcards']
      },
      {
        focus: '二刷：项目管理基础 + 范围进度成本',
        b1: ['重刷“项目管理基础与整合”+“范围进度成本”', '重点消灭ITTO辨析类易错题', 'quiz', '范围进度成本'],
        b2: ['精练案例1（整合变更）+ 案例2（范围蔓延）', '在答题框亲手打字作答，适应机考输入节奏', 'cases', 'case-integration'],
        b3: ['49过程矩阵自测', '保持90%以上正确率', 'memory', 'matrix']
      },
      {
        focus: '二刷：质量资源沟通干系人',
        b1: ['重刷“质量资源沟通干系人”全部题', '把冲突策略、激励理论、质量工具彻底固化', 'quiz', '质量资源沟通干系人'],
        b2: ['精练案例3（进度延误）+ 案例4（成本超支）', '对比参考答案勾选自己命中的关键词', 'cases', 'case-schedule'],
        b3: ['复习错题本', '清空本板块错题', 'quiz', 'wrong']
      },
      {
        focus: '二刷：风险采购配置高级 + 绩效域',
        b1: ['重刷“风险采购配置高级”+“八大绩效域与12原则”', '重点吃透合同类型、配置库与八大绩效域检查方法', 'quiz', '八大绩效域与12原则'],
        b2: ['精练案例5（质量管理）+ 案例6（风险与AI安全）', '积累高含金量专业术语表达', 'cases', 'case-quality'],
        b3: ['背诵案例万能踩分话术15条', '烂熟于心，考场提笔即来', 'cases', 'templates']
      },
      {
        focus: '二刷：法律法规 + 专业英语',
        b1: ['重刷“法律法规与标准”+“专业英语”', '把这10分左右的高性价比记忆题稳稳收入囊中', 'quiz', '法律法规与标准'],
        b2: ['精练案例7（干系人沟通）+ 案例8（采购合同）', '强化找错定位精准度', 'cases', 'case-stakeholder'],
        b3: ['闪卡清空“不会”队列', '进入高效巩固循环', 'memory', 'flashcards']
      },
      {
        focus: '周末：第二次75题全真模拟考',
        b1: ['完成第2次75题全真模考（限时120分钟）', '目标达到 48-55 分，验证二轮复习跃升效果', 'quiz', 'mock'],
        b2: ['精析模考错题并回看对应精讲章节', '把每个失分点都变成得分点', 'quiz', 'wrong'],
        b3: ['精练案例9（配置收尾）+ 案例10（绩效域综合）', '完成第一轮10大案例全覆盖', 'cases', 'case-domain']
      },
      {
        focus: '阶段二圆满收官复盘',
        b1: ['回顾阶段二成绩变化与错题趋势', '确认计算题与综合知识基本稳过及格线', 'dashboard', ''],
        b2: ['打开论文工作台熟悉界面与字数监测', '为下周正式启动“论文攻坚月”热身', 'essay', 'workspace'],
        b3: ['闪卡轻松复习', '调整状态迎接阶段三（报名+案例+论文）', 'memory', 'flashcards']
      }
    ]
  },
  {
    week: 13,
    phase: 3,
    phaseName: '阶段三：案例+论文',
    dateRange: '2027.03.03 - 03.09',
    title: '论文破冰周：打磨项目母版 + 写出第1-2篇完整论文',
    goal: '攻克零基础最大心理关——亲手写出前2篇2500字完整论文（整合/变更 + 范围管理），建立可复用母版！',
    isMilestone: '3月中旬起密切关注本省报名通知，提前备好属地证明（社保/居住证/户口）！',
    days: [
      {
        focus: '打磨项目A/B背景与开篇段落（400字）',
        b1: ['在论文工作台精读并改编“项目A（企业数字化平台）”', '把项目名称、时间（近3年）、金额（1280万）、模块、架构背到张口就来', 'essay', 'projects'],
        b2: ['亲手机打400字开篇背景+200字过渡段', '做到15分钟内零卡顿盲打出600字高质量开头', 'essay', 'workspace'],
        b3: ['随机刷15道综合选择题保手感', '每天刷题不能停', 'quiz', 'random']
      },
      {
        focus: '论文第1篇（上）：《论信息系统项目整合管理》',
        b1: ['精读《整合管理》论文提纲与范文段落', '重点拆解：项目章程、项目管理计划、整体变更控制CCB、收尾经验教训', 'essay', 'topics'],
        b2: ['在论文工作台写出前半篇（背景+过程1-3，约1300字）', '务必融入具体角色、工具与真实冲突细节', 'essay', 'workspace'],
        b3: ['练1道案例找错题（整合变更）', '案例与论文联动，互为素材！', 'cases', 'case-integration']
      },
      {
        focus: '论文第1篇（下）：完稿 + 自检打分',
        b1: ['续写《整合管理》后半篇至2500字并自动保存', '补齐整体变更控制实例（含具体变更号、影响评估与CCB审批）与结尾反思', 'essay', 'workspace'],
        b2: ['用“论文8大红线自检表”逐项打分修改', '检查是否漏答子问题、是否过于空泛、量化指标是否具体', 'essay', 'workspace'],
        b3: ['刷错题本10题 + 英语闪卡10张', '维持综合知识高水平', 'quiz', 'wrong']
      },
      {
        focus: '论文第2篇（上）：《论信息系统项目范围管理》',
        b1: ['精读《范围管理》提纲：需求跟踪矩阵+WBS+范围蔓延治理', '套用项目A背景，重点设计1个客户口头加需求的真实冲突场景', 'essay', 'topics'],
        b2: ['机打完成《范围管理》前半篇（1300字）', '把收集需求、定义范围、创建WBS写细写实', 'essay', 'workspace'],
        b3: ['练1道范围蔓延案例题', '巩固范围管理标准话术', 'cases', 'case-scope']
      },
      {
        focus: '论文第2篇（下）：完稿 + 提速复盘',
        b1: ['完成《范围管理》后半篇（确认范围+控制范围+总结）', '全文达到2500字并自检修改', 'essay', 'workspace'],
        b2: ['做1道挣值/关键路径计算题防手生', '每周保持至少2道计算题演练', 'calc', 'drills'],
        b3: ['49过程矩阵快速默测', '保持过程顺序零错误', 'memory', 'matrix']
      },
      {
        focus: '周末：案例分析专项提分训练',
        b1: ['限时90分钟连续机打3道案例大题（1计算+2找错）', '训练考场打字组织答案的速度与分条排版习惯', 'cases', 'case-schedule'],
        b2: ['对照关键词清单给每题打分（目标≥50/75）', '把漏掉的踩分话术抄入自己的记忆重点', 'cases', 'templates'],
        b3: ['随机刷25道综合选择题', '维持综合知识55+分状态', 'quiz', 'random']
      },
      {
        focus: '周复盘：检查报名准备 + 复读2篇论文',
        b1: ['通读本周写完的2篇完整论文', '提炼出可通用的“万能过渡句、量化成效句和结尾反思句”', 'essay', 'workspace'],
        b2: ['核查本省软考办官网报名最新动态', '提前准备好照片电子版与属地证明材料', 'dashboard', ''],
        b3: ['清空错题本 + 闪卡复习', '稳步推进阶段三', 'quiz', 'wrong']
      }
    ]
  },
  {
    week: 14,
    phase: 3,
    phaseName: '阶段三：案例+论文',
    dateRange: '2027.03.10 - 03.16',
    title: '论文攻坚（二）：进度、成本与质量三大核心论文',
    goal: '完成进度、成本、质量（2024 & 2026真题主题）3篇核心论文框架与成稿，掌握“把数据写活”的高分秘诀。',
    isMilestone: '【重点提醒】3月中旬起各省陆续开启报名，切记及时登录 ruankao.org.cn 完成报名！',
    days: [
      {
        focus: '论文第3篇：《论信息系统项目进度管理》',
        b1: ['精读《进度管理》提纲与范文', '梳理关键路径、三点估算、资源平滑、赶工压缩工期实战案例', 'essay', 'topics'],
        b2: ['在论文工作台机打写出完整2500字初稿（或分两日完成）', '写出具体延误天数（如延误12天）及如何通过赶工+快速跟进追回', 'essay', 'workspace'],
        b3: ['刷15道综合选择题', '保持题感', 'quiz', 'random']
      },
      {
        focus: '《进度管理》润色 + 《成本管理》起草',
        b1: ['自检润色《进度管理》并保存', '确认6个过程全部落地且无逻辑矛盾', 'essay', 'workspace'],
        b2: ['精读《成本管理》提纲并写出前半篇（1200字）', '在论文里巧妙写入真实的PV/EV/AC/CPI/SPI挣值监控数据！', 'essay', 'topics'],
        b3: ['练1道EVM计算题', '让计算题和成本论文互相强化', 'calc', 'drills']
      },
      {
        focus: '论文第4篇：《成本管理》完稿',
        b1: ['完成《成本管理》后半篇至2500字', '写透预算汇总、管理储备审批、成本偏差根因分析与纠偏', 'essay', 'workspace'],
        b2: ['练1道成本控制案例分析题', '对照关键词评分', 'cases', 'case-cost'],
        b3: ['背诵法律法规与英语闪卡', '查缺补漏', 'memory', 'flashcards']
      },
      {
        focus: '论文第5篇（2026真题）：《项目质量管理》起草',
        b1: ['精读2026年真题《论信息系统项目质量管理》提纲', '准备质量测量指标（缺陷密度、自动化测试覆盖率）、质量审计、因果图/帕累托图案例', 'essay', 'topics'],
        b2: ['机打写出《质量管理》前半篇（1300字）', '重点区分“管理质量（抓过程防缺陷）”和“控制质量（抓测试查缺陷）”', 'essay', 'workspace'],
        b3: ['练1道质量管理案例题', '巩固老七种质量工具用法', 'cases', 'case-quality']
      },
      {
        focus: '《质量管理》完稿 + 自检打分',
        b1: ['完成《质量管理》后半篇至2500字并自检', '核对是否写出了量化质量提升成果（如上线缺陷率降至0.2‰）', 'essay', 'workspace'],
        b2: ['清空错题本全部错题', '确保综合知识零短板', 'quiz', 'wrong'],
        b3: ['49过程矩阵遮罩自测', '5分钟极速挑战', 'memory', 'matrix']
      },
      {
        focus: '周末：案例+综合双科强化',
        b1: ['限时做1套综合知识75题全真模考', '目标稳定突破 52+ 分', 'quiz', 'mock'],
        b2: ['精练2道案例分析题（干系人+采购）', '练习“先看问题→带着问题勾画题干→分条作答”节奏', 'cases', 'case-procurement'],
        b3: ['通读本周3篇新论文提纲', '强化记忆各自核心案例冲突点', 'essay', 'workspace']
      },
      {
        focus: '周复盘与轻松巩固',
        b1: ['核对本省报名时间并设好手机日历提醒', '千万不能错过短短十几天的报名窗口', 'dashboard', ''],
        b2: ['复习模考错题', '消灭高频易错概念', 'quiz', 'wrong'],
        b3: ['闪卡复习15分钟', '下周主攻第4版王牌：八大绩效域 + AI安全风险论文！', 'memory', 'flashcards']
      }
    ]
  },
  {
    week: 15,
    phase: 3,
    phaseName: '阶段三：案例+论文',
    dateRange: '2027.03.17 - 03.23',
    title: '论文攻坚（三）：八大绩效域 + AI安全风险（2025-2026新风向）',
    goal: '拿下第4版最容易拉开差距的论文阵地：交付绩效域、不确定性绩效域、规划/度量绩效域、以及AI时代安全与风险管理！',
    days: [
      {
        focus: '打磨项目B背景（AI大模型政务平台）',
        b1: ['精读论文工作台“项目B（AI政务审批决策平台）”', '熟悉RAG架构、数据脱敏、等保三级、算力调度与AI合规要求', 'essay', 'projects'],
        b2: ['亲手盲打一遍项目B背景介绍（400字）', '做到10分钟流畅写出具有时代感的前沿项目背景', 'essay', 'workspace'],
        b3: ['复盘八大绩效域预期目标卡片', '为本周绩效域论文备齐弹药', 'memory', 'domains']
      },
      {
        focus: '论文第6篇（2026爆款真题）：《AI时代的安全与风险管理》',
        b1: ['精读《AI时代的安全管理与风险管理》提纲', '牢记3大核心要求：AI安全政策合规 + 风险管理7过程 + 3条典型AI风险（数据投毒/幻觉/隐私泄露）与应对', 'essay', 'topics'],
        b2: ['在论文工作台机打写出完整2500字初稿（分今明两天或一口气完成）', '结合项目B写出极具说服力的实战内容', 'essay', 'workspace'],
        b3: ['刷“八大绩效域与12原则”错题', '同步巩固选择题', 'quiz', '八大绩效域与12原则']
      },
      {
        focus: '完成《AI安全与风险》+ 拆解《交付绩效域》',
        b1: ['自检润色《AI安全与风险管理》完稿', '对照8大红线核查政策合规与风险过程是否齐全', 'essay', 'workspace'],
        b2: ['精读2025真题《论交付绩效域》提纲', '重点练“价值交付 + 五大过程组与其他绩效域协同 + 交付测量指标”', 'essay', 'topics'],
        b3: ['练1道绩效域综合案例题', '熟悉绩效域主观题表述', 'cases', 'case-domain']
      },
      {
        focus: '论文第7篇（2025真题）：《论交付绩效域》完稿',
        b1: ['机打写出完整2500字《交付绩效域》论文', '清晰展示交付绩效域如何与干系人/规划/质量/度量域协同', 'essay', 'workspace'],
        b2: ['对照范文自评打分', '确认测量指标写得具体量化（如交付周期、验收一次通过率、业务收益）', 'essay', 'workspace'],
        b3: ['做1道CPM+EVM综合计算题', '保持计算满分状态', 'calc', 'drills']
      },
      {
        focus: '论文第8篇（2025真题）：《论不确定性绩效域》',
        b1: ['精读《不确定性绩效域》提纲与范文', '吃透模糊性（概念/情景）、复杂性、风险三大维度及应对策略（收集信息/集合设计/增加韧性）', 'essay', 'topics'],
        b2: ['在工作台写出《不确定性绩效域》核心主体与完整框架（2500字）', '结合项目B技术选型模糊与政策变化展开实战论述', 'essay', 'workspace'],
        b3: ['随机刷15道综合选择题', '保持题感', 'quiz', 'random']
      },
      {
        focus: '周末：规划/度量/团队/干系人绩效域提纲全覆盖',
        b1: ['精读《规划绩效域》《度量绩效域》《团队绩效域》《干系人管理》4份提纲', '确保2027无论考哪个绩效域或十大管理，你脑子里都有现成骨架！', 'essay', 'topics'],
        b2: ['挑出其中1篇（建议《度量绩效域》或《规划绩效域》）限时120分钟盲打完稿', '实战检验120分钟机考压力下的出稿能力', 'essay', 'workspace'],
        b3: ['复盘字数、打字速度与审题契合度', '检查是否能稳在 2400-2700 字黄金区间', 'essay', 'workspace']
      },
      {
        focus: '周复盘与查漏补缺',
        b1: ['检查本周已完成的全部论文草稿', '至此你已拥有 8-9 篇亲手写过的覆盖全方向的论文弹药库！', 'essay', 'workspace'],
        b2: ['清空综合知识错题本', '逐题消化', 'quiz', 'wrong'],
        b3: ['闪卡轻松复习', '重点巩固英语与法律法规', 'memory', 'flashcards']
      }
    ]
  },
  {
    week: 16,
    phase: 3,
    phaseName: '阶段三：案例+论文',
    dateRange: '2027.03.24 - 03.30',
    title: '案例分析满分策略 + 报名确认周',
    goal: '把案例分析10大高频专题全部二刷到“看题干3分钟圈出全部错误”，并确保顺利完成2027年软考报名缴费。',
    isMilestone: '【最后核查】确保已完成网上报名、属地审核及缴费成功！',
    days: [
      {
        focus: '案例二刷：整合变更 + 范围管理',
        b1: ['限时60分钟盲写案例1和案例2', '不看提示，完全用三段式模板打字作答', 'cases', 'case-integration'],
        b2: ['逐条比对关键词踩分点，查漏补缺', '记住自己漏写的专业术语', 'cases', 'case-scope'],
        b3: ['刷15道综合题 + 英语闪卡', '保持综合知识手感', 'quiz', 'random']
      },
      {
        focus: '案例二刷：进度 + 成本 + 计算综合',
        b1: ['限时60分钟完成1道复合计算大题 + 进度延误案例', '模拟上午案例真实得分结构（计算25分+问答25分）', 'calc', 'drills'],
        b2: ['复盘成本超支案例题', '背熟成本失控原因与应对措施6连击', 'cases', 'case-cost'],
        b3: ['默写全部计算公式1遍', '做到零犹豫、零写错符号', 'calc', 'evm']
      },
      {
        focus: '案例二刷：质量 + 风险与AI安全',
        b1: ['限时60分钟盲写质量案例 + AI风险安全案例', '强化质量工具与AI合规术语的准确表达', 'cases', 'case-quality'],
        b2: ['背诵案例万能找错库（质量/风险模块）', '把高频话术内化为自己的表达', 'cases', 'templates'],
        b3: ['刷“治理工程与标准”+“法规”巩固题', '消灭记忆遗忘', 'quiz', '法律法规与标准']
      },
      {
        focus: '案例二刷：干系人 + 采购合同',
        b1: ['限时60分钟盲写干系人沟通案例 + 采购合同案例', '重点巩固招投标违规、合同索赔、分包边界', 'cases', 'case-stakeholder'],
        b2: ['对照标准答案完善答题条理性', '坚持“① ② ③”序号化分条作答', 'cases', 'case-procurement'],
        b3: ['复习专业英语闪卡', '确保5分英语题全拿', 'memory', 'flashcards']
      },
      {
        focus: '案例二刷：配置变更 + 八大绩效域综合',
        b1: ['限时60分钟盲写配置收尾案例 + 绩效域综合案例', '熟悉版本号、配置库权限、功能/物理配置审计', 'cases', 'case-config'],
        b2: ['汇总10大案例中自己最常漏掉的10个高频踩分点', '考前重点背诵', 'cases', 'templates'],
        b3: ['随机刷20道综合题', '保持节奏', 'quiz', 'random']
      },
      {
        focus: '周末：限时论文盲打演练（120分钟）',
        b1: ['随机抽取1个高频题（如《规划绩效域》或《团队绩效域》）', '完全按考场规则开启120分钟倒计时盲打2500字', 'essay', 'workspace'],
        b2: ['对照8大红线复盘打分与改稿', '检查审题是否偏题、小标题是否清晰回应子问题', 'essay', 'workspace'],
        b3: ['清空错题本', '保持题库清爽', 'quiz', 'wrong']
      },
      {
        focus: '阶段三验收与报名状态确认',
        b1: ['登录官网确认报名缴费状态为“报名成功”', '截屏留存报名回执', 'dashboard', ''],
        b2: ['回顾阶段三进度：10大案例二刷 + 9篇论文库就绪', '建立强大的通关信心！', 'dashboard', ''],
        b3: ['闪卡轻松复习20分钟', '下周起进入高频综合打磨与全真机考模拟期', 'memory', 'flashcards']
      }
    ]
  },
  {
    week: 17,
    phase: 3,
    phaseName: '阶段三：案例+论文',
    dateRange: '2027.03.31 - 04.06',
    title: '盲区扫荡周：高频难点回炉 + 论文多题适配训练',
    goal: '消灭所有“似懂非懂”的边缘考点，训练用2个核心项目灵活适配12种不同论文出题角度。',
    days: [
      {
        focus: '扫荡盲区：ITTO核心流转与辨析',
        b1: ['在49过程矩阵专项梳理“工作绩效数据→信息→报告”流转链', '彻底区分确认范围/控制质量/结束项目三个环节的可交付成果流向', 'memory', 'matrix'],
        b2: ['刷“项目管理基础与整合”+“范围进度成本”易错题', '重点看每道题解析里的避坑口诀', 'quiz', '项目管理基础与整合'],
        b3: ['闪卡专攻“核心ITTO与辨析”分类', '全部刷到已掌握', 'memory', 'flashcards']
      },
      {
        focus: '扫荡盲区：第1-5章新技术与政策热词',
        b1: ['回看第1-5章精讲：数据要素、数字政府、大模型安全、云原生', '积累可用于论文与选择题的最新行业表达', 'chapters', '2'],
        b2: ['刷“信息化与IT技术”+“治理工程与标准”全部题', '目标90%以上正确率', 'quiz', '信息化与IT技术'],
        b3: ['背诵专业英语易混词', '重点区分 Validation / Verification / Mitigation / Contingency', 'memory', 'flashcards']
      },
      {
        focus: '论文一稿多用训练：15分钟极速列提纲',
        b1: ['连续抽取4个论文题（如干系人/采购/资源/度量），每个限时15分钟列详细提纲', '练习考场拿到任何陌生题目都能迅速拆解子问题、套入项目A/B的能力', 'essay', 'topics'],
        b2: ['挑选其中最不熟悉的一题写出核心主体段（1200字）', '攻克薄弱论文方向', 'essay', 'workspace'],
        b3: ['练1道挣值/网络图计算题', '维持满分手感', 'calc', 'drills']
      },
      {
        focus: '扫荡盲区：运筹学与法律法规零失分',
        b1: ['快速过一遍第21章和第24章核心精讲', '核对所有计算公式和法律天数红线', 'chapters', '24'],
        b2: ['刷完“计算与运筹学”+“法律法规与标准”', '把这2块高区分度板块彻底锁死', 'quiz', '法律法规与标准'],
        b3: ['法律法规闪卡全过一遍', '做到条件反射出数字', 'memory', 'flashcards']
      },
      {
        focus: '机考打字提速与排版专训',
        b1: ['在论文工作台进行45分钟高强度纯打字训练', '默打自己熟悉的背景段+变更控制段+结尾段，监测速度≥40字/分', 'essay', 'workspace'],
        b2: ['做1道综合案例分析题（绩效域或质量）', '练习电脑端快速敲出结构化三段式答案', 'cases', 'case-domain'],
        b3: ['清空错题本', '确保错题数归零', 'quiz', 'wrong']
      },
      {
        focus: '周末：第三次75题全真模考（冲刺58+分）',
        b1: ['完成第3次75题全真限时模考', '目标正确率 ≥ 75%（56分+），彻底拉开安全边际', 'quiz', 'mock'],
        b2: ['深度复盘每一道错题与蒙对的题', '凡是靠蒙对的题也按错题回看知识点', 'quiz', 'wrong'],
        b3: ['精读1篇高分范文完善自己论文的量化表达', '补充具体数据与图表描述', 'essay', 'topics']
      },
      {
        focus: '清明假期轻松复盘',
        b1: ['浏览49过程矩阵 + 八大绩效域卡片', '巩固两大支柱框架', 'memory', 'domains'],
        b2: ['重做本周错题', '轻装上阵', 'quiz', 'wrong'],
        b3: ['闪卡轻复习', '下周起进入高含金量全真连考模拟阶段', 'memory', 'flashcards']
      }
    ]
  },
  {
    week: 18,
    phase: 4,
    phaseName: '阶段四：机考模考',
    dateRange: '2027.04.07 - 04.13',
    title: '全真机考模拟周（一）：上午连考节奏 + 论文盲打',
    goal: '严格按真实机考规则演练上午240分钟连考分配和下午120分钟论文盲打，彻底适应机考体感。',
    days: [
      {
        focus: '上午连考策略演练：120分钟综合知识',
        b1: ['限时120分钟完成75题全真模考', '演练“90分钟做完 + 30分钟复查标记题，满120分钟准时交卷切入案例”', 'quiz', 'mock'],
        b2: ['即时分析错题并回炉知识点', '锁定稳定高分', 'quiz', 'wrong'],
        b3: ['复习计算公式表', '准备明天的案例连考实战', 'calc', 'evm']
      },
      {
        focus: '案例分析限时实战（120分钟3大题）',
        b1: ['限时100分钟完成3道案例大题（1计算+2找错问答）', '训练时间分配：计算30分钟、两道找错各30分钟、检查10分钟', 'cases', 'case-integration'],
        b2: ['按关键词评分表严格给自己打分', '检验是否稳定达到 52+ 分', 'cases', 'case-schedule'],
        b3: ['背诵漏掉的踩分话术', '巩固案例万能漏洞库', 'cases', 'templates']
      },
      {
        focus: '下午论文全真盲打（第1场）',
        b1: ['开启120分钟倒计时，盲打《论信息系统项目的交付绩效域》', '不看任何资料，独立完成2500字并回应全部子问题', 'essay', 'workspace'],
        b2: ['对照范文与8大红线深度批改自己的文章', '检查逻辑连贯性、小标题醒目度与量化指标', 'essay', 'topics'],
        b3: ['随机刷15道选择题放松大脑', '保持轻松手感', 'quiz', 'random']
      },
      {
        focus: '薄弱环节精准修补',
        b1: ['针对本周模考暴露出的薄弱章节重点复读', '查漏补缺，绝不带疑点上考场', 'chapters', '18'],
        b2: ['专刷本周新增错题 + 收藏难题', '逐题吃透', 'quiz', 'wrong'],
        b3: ['闪卡集中扫荡“模糊/不会”卡片', '大幅提高掌握率', 'memory', 'flashcards']
      },
      {
        focus: '下午论文全真盲打（第2场）',
        b1: ['开启120分钟倒计时，盲打《论AI时代的安全管理与风险管理》', '模拟2026最新考法，锻炼前沿热点+政策合规+3条具体AI风险的写作力', 'essay', 'workspace'],
        b2: ['自评打分并优化薄弱段落', '把优秀句子背下来', 'essay', 'topics'],
        b3: ['练1道PERT+运筹学计算题', '覆盖所有计算题型', 'calc', 'drills']
      },
      {
        focus: '周末：全天全真机考模拟体验（上午+下午）',
        b1: ['上午（2小时精简版全真）：75题快速刷 + 2道案例核心作答', '体验连考切屏时的脑力续航与节奏分配', 'quiz', 'mock'],
        b2: ['登录中国计算机技术职业资格网官方模拟机考系统体验界面', '熟悉考场输入法、计算器、标记按钮与画图/表格工具', 'dashboard', ''],
        b3: ['复盘今日全真模拟得失', '记录需要改进的时间分配细节', 'quiz', 'wrong']
      },
      {
        focus: '周复盘与能量恢复',
        b1: ['梳理本周2篇盲打论文的亮点与不足', '持续微调提升文字精炼度', 'essay', 'workspace'],
        b2: ['清空错题本', '保持0积压', 'quiz', 'wrong'],
        b3: ['闪卡复习15分钟', '好好休息，保持可持续状态', 'memory', 'flashcards']
      }
    ]
  },
  {
    week: 19,
    phase: 4,
    phaseName: '阶段四：机考模考',
    dateRange: '2027.04.14 - 04.20',
    title: '全真机考模拟周（二）：高频热点论文 + 计算/案例保稳',
    goal: '继续高频模考与论文盲打（不确定性绩效域 + 质量/进度管理），确保三科全部进入“55分+稳过区间”。',
    days: [
      {
        focus: '综合知识极限提速训练',
        b1: ['限时75分钟完成75道全真模考', '练就考场留足45分钟检查的从容心态（目标≥58分）', 'quiz', 'mock'],
        b2: ['精析错题并重读对应高频考点', '补全最后10%的知识死角', 'quiz', 'wrong'],
        b3: ['英语+法规闪卡速览', '确保10分送分题不失分', 'memory', 'flashcards']
      },
      {
        focus: '论文全真盲打（第3场）：《不确定性绩效域》',
        b1: ['120分钟全真盲打《论信息系统项目的不确定性绩效域》', '重点写出模糊性、复杂性、风险三大维度的具体治理措施', 'essay', 'workspace'],
        b2: ['对照8大红线自批改稿', '重点核对是否紧扣“不确定性”而非写成了纯传统风险管理', 'essay', 'topics'],
        b3: ['复习49过程与八大绩效域协同表', '加深理论高度', 'memory', 'domains']
      },
      {
        focus: '案例计算题全套保稳演练',
        b1: ['限时60分钟一口气完成3道不同类型计算题（CPM赶工+EVM+PERT）', '做到零计算失误、零公式写错', 'calc', 'drills'],
        b2: ['重刷2道案例找错题（质量+风险）', '训练一眼锁定题干“不妥之处”的鹰眼能力', 'cases', 'case-risk'],
        b3: ['复习计算实验室公式与易错陷阱', '牢记管理储备不计入BAC', 'calc', 'evm']
      },
      {
        focus: '论文全真盲打（第4场）：《质量管理》或《进度管理》',
        b1: ['120分钟全真盲打《论信息系统项目质量管理》', '结合项目A写出质量规划、审计、缺陷帕累托分析与改进闭环', 'essay', 'workspace'],
        b2: ['自评打分并检查打字速度', '力争95分钟写完2500字，留25分钟精修', 'essay', 'workspace'],
        b3: ['刷15道随机综合题', '保持节奏', 'quiz', 'random']
      },
      {
        focus: '十大管理+绩效域选择题全盘体检',
        b1: ['逐模块检查题库各板块正确率', '哪里低于80%就集中重刷该模块', 'quiz', '八大绩效域与12原则'],
        b2: ['重练案例9（配置收尾）与案例10（绩效域综合）', '确保冷门高分点同样稳拿', 'cases', 'case-config'],
        b3: ['闪卡全面过筛', '把剩余模糊卡片全部攻克', 'memory', 'flashcards']
      },
      {
        focus: '周末：模拟考复盘 + 论文“万能组件库”整理',
        b1: ['从自己已写的论文里提炼出“黄金开头/黄金结尾/变更实例/绩效协同表”', '考前只需要背熟这套高度浓缩的黄金组件即可应对一切考题', 'essay', 'workspace'],
        b2: ['完成1次75题全真模考', '检验连续高分稳定性', 'quiz', 'mock'],
        b3: ['清理错题本', '不留疑问', 'quiz', 'wrong']
      },
      {
        focus: '周复盘与休整',
        b1: ['复核个人成绩曲线（Dashboard数据面板）', '确认综合/计算/案例/论文四线齐稳', 'dashboard', ''],
        b2: ['轻刷10道错题或收藏题', '温故知新', 'quiz', 'wrong'],
        b3: ['闪卡轻松复习', '状态极佳！', 'memory', 'flashcards']
      }
    ]
  },
  {
    week: 20,
    phase: 4,
    phaseName: '阶段四：机考模考',
    dateRange: '2027.04.21 - 04.27',
    title: '全真机考模拟周（三）：预测新题盲打 + 精准查漏',
    goal: '针对2027高概率预测方向（规划/度量/团队绩效域、范围/成本/干系人）进行临场应变训练。',
    days: [
      {
        focus: '论文盲打（第5场）：《规划绩效域》',
        b1: ['120分钟盲打《论信息系统项目的规划绩效域》', '写透滚动式规划、估算4维度、资源/采购/变更一体化协同规划', 'essay', 'workspace'],
        b2: ['对照提纲自查打分', '确认有清晰的小标题与数据支撑', 'essay', 'topics'],
        b3: ['刷15道综合题', '维持题感', 'quiz', 'random']
      },
      {
        focus: '全题库错题总清扫（一）',
        b1: ['集中重刷全部历史错题与收藏题', '每一道都问自己“考点在教材第几章、干扰项错在哪”', 'quiz', 'wrong'],
        b2: ['快速复盘第1-12章精讲易错提示', '把前12章全部易混坑点再扫一遍', 'chapters', '8'],
        b3: ['49过程全景矩阵无提示全表过关', '100%准确', 'memory', 'matrix']
      },
      {
        focus: '论文盲打（第6场）：《度量绩效域》',
        b1: ['120分钟盲打《论信息系统项目的度量绩效域》', '重点写透SMART指标体系、提前/滞后指标、防范霍桑效应与虚荣指标陷阱', 'essay', 'workspace'],
        b2: ['自查润色并保存定稿', '至此你已实战盲打6篇不同风格高分论文！', 'essay', 'topics'],
        b3: ['练1道挣值+决策树计算题', '巩固计算手感', 'calc', 'drills']
      },
      {
        focus: '全题库错题总清扫（二）',
        b1: ['快速复盘第13-24章精讲易错提示', '重点过一遍资源冲突、合同类型、配置版本号、招投标天数', 'chapters', '19'],
        b2: ['练2道案例找错题（范围+干系人）', '保持打字答题的 crisp 结构感', 'cases', 'case-scope'],
        b3: ['闪卡总复习（专业英语+法律红线）', '零失误通过', 'memory', 'flashcards']
      },
      {
        focus: '论文临场“审题防偏题”专项训练',
        b1: ['挑选剩余全部论文提纲，逐一演练“审题→抓3个子问题→设计3个一级小标题”', '保证无论考场题目怎么问，小标题100%紧贴题目字眼', 'essay', 'topics'],
        b2: ['模拟1次完整案例分析90分钟（3大题）', '检验案例输出稳定在55+分', 'cases', 'case-cost'],
        b3: ['随机刷15道选择题', '保手感', 'quiz', 'random']
      },
      {
        focus: '周末：第五次75题全真模考',
        b1: ['严格计时完成75题全真模考', '目标稳稳突破 60+ 分，提前锁定综合知识通关权', 'quiz', 'mock'],
        b2: ['核查错题，消灭最后一点点知识漏洞', '绝不留死角', 'quiz', 'wrong'],
        b3: ['导出一次学习进度JSON备份', '养成定期备份数据的好习惯', 'dashboard', '']
      },
      {
        focus: '五一前收官复盘',
        b1: ['梳理五一假期冲刺安排', '五一长假是考前最后一次黄金整块提分期', 'dashboard', ''],
        b2: ['通读自己的2套核心项目背景与关键数据', '做到倒背如流', 'essay', 'projects'],
        b3: ['轻翻闪卡15分钟', '稳步迈向最后3周冲刺！', 'memory', 'flashcards']
      }
    ]
  },
  {
    week: 21,
    phase: 5,
    phaseName: '阶段五：考前冲刺',
    dateRange: '2027.04.28 - 05.04',
    title: '五一黄金冲刺周：全科拉通 + 论文最后定型',
    goal: '利用五一假期进行高质量全真拉通演练，把论文、计算、案例和综合知识四条线拧成一股绳！',
    days: [
      {
        focus: '考前3周启动：全知识体系脉络串讲',
        b1: ['快速通览12项原则 + 49个过程 + 八大绩效域', '用宏观视角把零散考点串成一张网', 'memory', 'domains'],
        b2: ['限时刷30道高频真题风格选择题', '检验瞬间反应速度', 'quiz', 'random'],
        b3: ['背诵案例找错万能话术前25条', '烂熟于心', 'cases', 'templates']
      },
      {
        focus: '计算题终极总检阅',
        b1: ['一口气过完计算特训营全部核心题型要点', '核对EVM/CPM/PERT/NPV/运筹学所有易错细节', 'calc', 'drills'],
        b2: ['用计算器复核几组边界案例（如TCPI>1、多条关键路径）', '做到任何变形题都能秒破', 'calc', 'evm'],
        b3: ['背诵案例找错万能话术剩余条目', '形成条件反射', 'cases', 'templates']
      },
      {
        focus: '五一冲刺（5月1日）：全真上午连考演练',
        b1: ['8:30起模拟完整上午连考：75题综合（120分钟内）+ 3道案例大题', '完全按真实考试时段训练大脑生物钟', 'quiz', 'mock'],
        b2: ['核对成绩与错题，复盘上午4小时精力分配', '提前演练带水、草稿纸使用等细节', 'cases', 'case-domain'],
        b3: ['下午休整，轻看15分钟英语闪卡', '张弛有度', 'memory', 'flashcards']
      },
      {
        focus: '五一冲刺（5月2日）：全真下午论文演练',
        b1: ['14:30起严格按考场时段盲打1篇完整论文（120分钟）', '建议选《团队绩效域》或《范围/整合管理》检验泛化能力', 'essay', 'workspace'],
        b2: ['对照8大红线精细复盘与打分', '确认2500字质量和排版无懈可击', 'essay', 'workspace'],
        b3: ['清空错题本', '保持题库全绿', 'quiz', 'wrong']
      },
      {
        focus: '五一冲刺（5月3日）：十大高频论文终极速览',
        b1: ['把12个高频论文选题的“子问题+工具+冲突案例”像放电影一样全过一遍', '确认每个方向你都知道怎么写3个主体段落', 'essay', 'topics'],
        b2: ['快速刷20道法规+IT新技术+英语题', '锁死记忆类得分点', 'quiz', '法律法规与标准'],
        b3: ['49过程矩阵极速通关', '5分钟全对', 'memory', 'matrix']
      },
      {
        focus: '五一收尾：薄弱点最终封口',
        b1: ['查看所有曾答错的题和标为“模糊”的闪卡', '做最后一次地毯式扫清', 'quiz', 'wrong'],
        b2: ['重练最容易丢分的2道案例题', '巩固专业术语精准度', 'cases', 'case-risk'],
        b3: ['闪卡全库快速翻阅', '保持高昂斗志', 'memory', 'flashcards']
      },
      {
        focus: '周复盘与休整',
        b1: ['回看自己的全部备考打卡统计', '已经坚持了21周，你已经战胜了80%的弃考者！', 'dashboard', ''],
        b2: ['轻刷15道随机题', '保手感', 'quiz', 'random'],
        b3: ['早睡养神', '进入最后两周黄金保温期', 'memory', 'flashcards']
      }
    ]
  },
  {
    week: 22,
    phase: 5,
    phaseName: '阶段五：考前冲刺',
    dateRange: '2027.05.05 - 05.11',
    title: '考前保温周：错题清零 + 高频押题默写',
    goal: '不再贪多做偏题，聚焦“核心记忆点保温 + 错题清零 + 论文提纲熟记”，把状态调到峰值！',
    days: [
      {
        focus: '核心记忆保温：第6-12章',
        b1: ['快速浏览第6-12章核心导读与避坑清单', '只看加粗高频点，1小时轻松扫完', 'chapters', '8'],
        b2: ['刷25道综合随机题', '保持高正确率信心', 'quiz', 'random'],
        b3: ['默背2个论文项目的核心数据表', '投资额/周期/团队/模块/收益指标一个不乱', 'essay', 'projects']
      },
      {
        focus: '核心记忆保温：第13-19章',
        b1: ['快速浏览第13-19章导读与八大绩效域检查方法', '强化记忆第18章与第19章高频考点', 'chapters', '18'],
        b2: ['重练2道核心案例（整合+范围/质量）', '强化踩分关键词', 'cases', 'case-quality'],
        b3: ['背诵专业英语必考50词', '考前最后巩固5分送分题', 'memory', 'flashcards']
      },
      {
        focus: '核心记忆保温：第1-5章 + 第20-24章',
        b1: ['快速扫览前5章新技术/标准 + 后5章法规天数红线', '重点再记一遍DCMM/ITSS/CMMI和招投标5/10/15/20/30日', 'chapters', '24'],
        b2: ['刷“法律法规与标准”+“专业英语”全套巩固', '目标全对', 'quiz', '专业英语'],
        b3: ['练1道EVM+CPM经典计算题', '计算题最后一次手算保温', 'calc', 'drills']
      },
      {
        focus: '论文最后一次限时全真演练',
        b1: ['限时110分钟盲打1篇最可能考的综合论文（如《规划/交付/AI风险》）', '验证稳定在100分钟内高质量写出2500字', 'essay', 'workspace'],
        b2: ['用8大红线做最终体检', '彻底消除对论文的紧张感', 'essay', 'workspace'],
        b3: ['刷10道错题', '查缺补漏', 'quiz', 'wrong']
      },
      {
        focus: '案例找错漏洞库总复习',
        b1: ['通读全部50+条案例找错万金油话术', '确保看到任何违背流程的描述都能秒出标准话术', 'cases', 'templates'],
        b2: ['完成1次75题轻松保温模考', '目标稳稳60+分，拉满考前信心', 'quiz', 'mock'],
        b3: ['复盘模考错题', '确保零知识盲区', 'quiz', 'wrong']
      },
      {
        focus: '周末：准考证提醒 + 全科轻量过关',
        b1: ['关注本省准考证打印开放时间（一般考前5-7天）', '及时下载PDF并打印2份备用', 'dashboard', ''],
        b2: ['速览12篇论文提纲核心小标题', '只记框架和案例要点，不死背全文', 'essay', 'topics'],
        b3: ['闪卡总刷20分钟', '全库掌握率冲刺95%+', 'memory', 'flashcards']
      },
      {
        focus: '周复盘与减压',
        b1: ['复核计算公式表 + 49过程口诀', '15分钟轻松过一遍', 'memory', 'matrix'],
        b2: ['清空错题本', '完美状态迎接最后冲刺周', 'quiz', 'wrong'],
        b3: ['适当运动放松，调整作息早睡早起', '保证上午8:30头脑最清醒', 'dashboard', '']
      }
    ]
  },
  {
    week: 23,
    phase: 5,
    phaseName: '阶段五：考前冲刺',
    dateRange: '2027.05.12 - 05.22',
    title: '决胜考场周：准考证打印 + 终极速览 + 一举通关！',
    goal: '打印准考证、核验考场路线、轻量过核心必背清单，带着23周扎实积累自信进考场，一次拿证！',
    isMilestone: '打印准考证 · 2027年5月下旬正式考试，祝三科全部45+一次通关！',
    days: [
      {
        focus: '倒计时7天：准考证与考场核验',
        b1: ['打印准考证（建议打2份+手机存PDF），查好考场地址与交通路线', '确认自己所在批次（周六还是周日）与入场时间', 'dashboard', ''],
        b2: ['过一遍计算公式表 + 经典EVM/CPM步骤', '稳住案例25分压舱石', 'calc', 'evm'],
        b3: ['刷20道高频易错题保温', '不做生偏难题', 'quiz', 'wrong']
      },
      {
        focus: '倒计时6天：49过程 + 八大绩效域总览',
        b1: ['通读49过程全景表与八大绩效域预期目标', '牢记交付/不确定性/规划/度量/干系人核心要点', 'memory', 'domains'],
        b2: ['通读案例万能找错话术库', '重点看变更控制、范围确认、质量审计、采购合规', 'cases', 'templates'],
        b3: ['专业英语闪卡最后过一遍', '稳拿5分', 'memory', 'flashcards']
      },
      {
        focus: '倒计时5天：法律法规 + 新技术热词',
        b1: ['过一遍第24章数字红线（5/10/15/20/30日、2%/10%）和著作权50年', '过一遍DCMM/ITSS/CMMI/2522框架', 'chapters', '24'],
        b2: ['刷15道随机综合题保手感', '轻松拿下高正确率', 'quiz', 'random'],
        b3: ['默念2个论文项目核心数据', '背景烂熟于胸', 'essay', 'projects']
      },
      {
        focus: '倒计时4天：12篇论文框架终极速览',
        b1: ['快速浏览全部12篇论文提纲的“子问题拆解 + 冲突解决案例”', '确保无论考十大管理、绩效域还是AI新题都能从容下笔', 'essay', 'topics'],
        b2: ['在工作台手敲10分钟项目背景段热身手指', '保持敲击流畅感', 'essay', 'workspace'],
        b3: ['复习错题本最后几道顽固错题', '彻底清零', 'quiz', 'wrong']
      },
      {
        focus: '倒计时3天：停止做新题，只看精华笔记',
        b1: ['翻看个人论文“黄金开头/结尾/工具数据”清单', '巩固自信，切忌焦虑', 'essay', 'workspace'],
        b2: ['轻翻闪卡库30张核心卡片', '公式+法规+绩效域+英语', 'memory', 'flashcards'],
        b3: ['核对考试物品清单：身份证原件、纸质准考证、黑色签字笔', '提前装进透明文件袋', 'dashboard', '']
      },
      {
        focus: '考前1天：全面减压，养精蓄锐',
        b1: ['上午15分钟过一遍核心公式与论文项目背景数据，然后彻底合书', '相信自己5个多月坚持每天2小时的积累！', 'calc', 'evm'],
        b2: ['熟悉考场周边路线（如需提前订酒店早作安顿）', '确认明天早餐与出行方案', 'dashboard', ''],
        b3: ['晚上10点半前入睡', '好睡眠比熬夜多背10个知识点值钱100倍！', 'dashboard', '']
      },
      {
        focus: '决胜考试日：冷静审题，一战上岸！',
        b1: ['上午连考策略：综合知识120分钟果断交卷，把完整120分钟留给案例分析', '案例先做计算题稳拿满分，问答分条①②③踩关键词', 'calc', 'evm'],
        b2: ['中午清淡饮食并小憩20分钟，下午14:30迎接论文决战', '前10分钟认真审题列小标题回应全部子问题，90分钟写出2500字，20分钟复查', 'essay', 'workspace'],
        b3: ['考完彻底放松！你已经完成了最棒的备考马拉松', '静候6月底佳音，高级证书稳稳到手！', 'dashboard', '']
      }
    ]
  }
];

export const STUDY_PLAN_WEEKS: StudyWeekPlan[] = buildWeeks(WEEK_BLUEPRINTS);

export const STUDY_PHASES = [
  {
    phase: 1,
    name: '阶段一：核心筑基',
    weeks: '第1-6周 (12.09 - 01.19)',
    color: 'indigo',
    summary: '从第1章循序渐进启动，第1周拿下信息化/IT技术/治理/工程基础（第1-5章），随后主攻分值最高的第6-19章（12原则 + 49过程 + 8大绩效域）。'
  },
  {
    phase: 2,
    name: '阶段二：广度+计算',
    weeks: '第7-12周 (01.20 - 03.02)',
    color: 'blue',
    summary: '补齐第20-24章与高级管理/法规标准（含春节轻学习周），集中攻克进度/挣值/三点/运筹学计算题到满分水平。'
  },
  {
    phase: 3,
    name: '阶段三：案例+论文',
    weeks: '第13-17周 (03.03 - 04.06)',
    color: 'emerald',
    summary: '完成网上报名；二刷10大高频案例找错题；亲手写出8-9篇覆盖十大管理/绩效域/AI安全的2500字论文。'
  },
  {
    phase: 4,
    name: '阶段四：机考模考',
    weeks: '第18-20周 (04.07 - 04.27)',
    color: 'amber',
    summary: '全真75题模考冲刺60+分；演练上午240分钟连考与下午120分钟论文盲打，彻底消灭偏题与打不完风险。'
  },
  {
    phase: 5,
    name: '阶段五：考前冲刺',
    weeks: '第21-23周 (04.28 - 05.22)',
    color: 'rose',
    summary: '五一全真拉通、错题清零、打印准考证、核心记忆保温，带着最佳状态一次通关三科！'
  }
];
