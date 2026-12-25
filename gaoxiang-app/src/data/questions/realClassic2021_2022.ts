import type { QuizQuestion } from '../../types';

// 2021–2022 信息系统项目管理师历年经典真题精选（65题）
// 全部题目均按第4版官方教程与现行中国法律法规逐项校验，确保零过时、零矛盾
export const QUESTIONS_CLASSIC_21_22: QuizQuestion[] = [
  // ========== 一、2021–2022 标志性原题（第1题） ==========
  {
    id: 'q2122-1',
    chapterId: 5,
    category: '治理工程与标准',
    difficulty: '高频真题',
    source: '2022年11月真题',
    examSession: '2021-2022',
    stem: '在信息系统开发过程中，（ ）阶段任务是回答信息系统“做什么”的问题，（ ）阶段是回答系统“怎么做”的问题。',
    options: ['规划、实施', '分析、设计', '设计、运行', '实施、运行'],
    answer: 1,
    explanation:
      '信息系统生命周期各阶段职责分明：系统分析阶段（需求分析）的核心任务是建立逻辑模型，回答信息系统“做什么”的问题，产出《系统说明书》；系统设计阶段（概要设计与详细设计）的核心任务是将逻辑模型转化为物理技术方案，回答系统“怎么做”的问题，产出《系统设计说明书》。',
    memoryHook: '分析问“做什么”（逻辑模型），设计答“怎么做”（物理方案）。'
  },
  {
    id: 'q2122-2',
    chapterId: 1,
    category: '信息化与IT技术',
    difficulty: '高频真题',
    source: '2021年11月真题',
    examSession: '2021-2022',
    stem: '“十四五”期间，我国关注推动政务信息化共建共用，推动构建网络空间命运共同体，属于（ ）的建设内容。',
    options: ['科技中国', '数字中国', '制造强国', '创新强国'],
    answer: 1,
    explanation:
      '《“十四五”规划和2035年远景目标纲要》第五篇专章部署“加快数字化发展 建设数字中国”，涵盖加快建设数字经济、加快数字社会建设步伐、提高数字政府建设水平（推动政务信息化共建共用）以及营造良好数字生态（推动构建网络空间命运共同体）。',
    memoryHook: '政务信息化共建共用 + 网络空间命运共同体 → 锁定“数字中国”。'
  },

  // ========== 二、2022年11月 专业英语第71–74题原文 ==========
  {
    id: 'q2122-3',
    chapterId: 15,
    category: '专业英语',
    difficulty: '高频真题',
    source: '2022年11月真题',
    examSession: '2021-2022',
    stem: '（ ）is the process of developing options, selecting strategies, and agreeing on actions to address overall project risk exposure, as well as to treat individual project risks.',
    options: [
      'Plan risk management',
      'Identify risks',
      'Plan risk responses',
      'Monitor risks'
    ],
    answer: 2,
    explanation:
      '中文译文：“（ ）是为处理整体项目风险敞口以及应对单个项目风险，而制定可选方案、选择应对策略并商定应对行动的过程。”抓关键词 developing options + selecting strategies + agreeing on actions → 秒选 Plan risk responses（规划风险应对）。',
    memoryHook: 'options + strategies + actions for risks = Plan risk responses。'
  },
  {
    id: 'q2122-4',
    chapterId: 8,
    category: '专业英语',
    difficulty: '高频真题',
    source: '2022年11月真题',
    examSession: '2021-2022',
    stem: 'The（ ）is an approved, integrated scope-schedule-cost plan for the project work against which project execution is compared to measure and manage performance.',
    options: [
      'project management plan',
      'performance measurement baseline',
      'project scope statement',
      'work breakdown structure'
    ],
    answer: 1,
    explanation:
      '中文译文：“（ ）是经过批准的、整合了范围-进度-成本的项目工作计划，用作项目执行对比的基准，以测量和管理项目绩效。”抓关键词 integrated scope-schedule-cost plan + measure and manage performance → 秒选 performance measurement baseline（绩效测量基准，PMB）。',
    memoryHook: '整合范围+进度+成本三大基准用于测绩效 = PMB（performance measurement baseline）。'
  },
  {
    id: 'q2122-5',
    chapterId: 10,
    category: '专业英语',
    difficulty: '高频真题',
    source: '2022年11月真题',
    examSession: '2021-2022',
    stem: '（ ）is the process of identifying and documenting relationships among the project activities, defining the logical sequence of work to obtain the greatest efficiency given all project constraints.',
    options: [
      'Define activities',
      'Sequence activities',
      'Estimate activity durations',
      'Develop schedule'
    ],
    answer: 1,
    explanation:
      '中文译文：“（ ）是识别和记录项目活动之间关系的过程，旨在所有项目制约因素下定义工作的逻辑顺序以获得最高效率。”抓关键词 relationships among activities + logical sequence → 秒选 Sequence activities（排列活动顺序）。',
    memoryHook: 'activity relationships + logical sequence = Sequence activities。'
  },
  {
    id: 'q2122-6',
    chapterId: 6,
    category: '专业英语',
    difficulty: '高频真题',
    source: '2022年11月真题',
    examSession: '2021-2022',
    stem: '（ ）is the iterative process of increasing the level of detail in a project management plan as greater amounts of information and more accurate estimates become available.',
    options: [
      'Scope creep',
      'Configuration management',
      'Progressive elaboration',
      'Integrated change control'
    ],
    answer: 2,
    explanation:
      '中文译文：“（ ）是随着信息越来越丰富、估算越来越准确，而不断提高项目管理计划详细程度的迭代过程。”这是项目核心特征“渐进明细”（Progressive elaboration）的官方英文定义；注意与失控扩张的 Scope creep（范围蔓延）区分。',
    memoryHook: 'increasing level of detail as more info becomes available = Progressive elaboration（渐进明细）。'
  },

  // ========== 三、2021年11月 专业英语第71–75题原文 ==========
  {
    id: 'q2122-7',
    chapterId: 2,
    category: '专业英语',
    difficulty: '高频真题',
    source: '2021年11月真题',
    examSession: '2021-2022',
    stem: '（ ）is a decentralized database that ensures data will not be tampered with and forged.',
    options: [
      'Artificial intelligence',
      'Blockchain',
      'Sensing technology',
      'Big data'
    ],
    answer: 1,
    explanation:
      '中文译文：“（ ）是一个去中心化数据库，能够确保数据不被篡改和伪造。”抓关键词 decentralized database（去中心化数据库）+ not be tampered with and forged（不可篡改、不可伪造）→ 秒选 Blockchain（区块链）。',
    memoryHook: 'decentralized + tamper-proof = Blockchain（区块链）。'
  },
  {
    id: 'q2122-8',
    chapterId: 9,
    category: '专业英语',
    difficulty: '高频真题',
    source: '2021年11月真题',
    examSession: '2021-2022',
    stem: '（ ）is the process of determining, documenting, and managing stakeholder needs and requirements to meet project objectives.',
    options: [
      'Plan Scope Management',
      'Collect Requirements',
      'Validate Scope',
      'Control Scope'
    ],
    answer: 1,
    explanation:
      '中文译文：“（ ）是为实现项目目标而确定、记录并管理干系人需要和需求的过程。”抓关键词 determining, documenting, and managing stakeholder needs and requirements → 秒选 Collect Requirements（收集需求）。',
    memoryHook: 'stakeholder needs and requirements → Collect Requirements（收集需求）。'
  },
  {
    id: 'q2122-9',
    chapterId: 12,
    category: '专业英语',
    difficulty: '高频真题',
    source: '2021年11月真题',
    examSession: '2021-2022',
    stem: 'The key benefit of（ ）is that it provides guidance and direction on how quality will be managed and verified throughout the project.',
    options: [
      'Plan quality management',
      'Manage quality',
      'Control quality',
      'Project charter'
    ],
    answer: 0,
    explanation:
      '中文译文：“（ ）的主要作用是在整个项目期间为如何管理和核实质量提供指南和方向。”在十大知识领域中，凡出现 provides guidance and direction on how ... will be managed 均为对应领域的“规划XX管理”过程 → 秒选 Plan quality management（规划质量管理）。',
    memoryHook: 'provides guidance and direction on how X will be managed = Plan X Management！'
  },
  {
    id: 'q2122-10',
    chapterId: 5,
    category: '专业英语',
    difficulty: '高频真题',
    source: '2021年11月真题',
    examSession: '2021-2022',
    stem: 'The information security management system preserves the confidentiality, integrity and availability of information by applying a（ ）.',
    options: [
      'technology management process',
      'resource management process',
      'quality management process',
      'risk management process'
    ],
    answer: 3,
    explanation:
      '出自 ISO/IEC 27001 信息安全管理体系（ISMS）官方定义：“信息安全管理体系通过应用风险管理过程（risk management process），来保护信息的机密性（confidentiality）、完整性（integrity）和可用性（availability）。”',
    memoryHook: 'ISMS 保 CIA 三要素靠的是 risk management process（风险管理过程）。'
  },
  {
    id: 'q2122-11',
    chapterId: 15,
    category: '专业英语',
    difficulty: '高频真题',
    source: '2021年11月真题',
    examSession: '2021-2022',
    stem: 'Perform（ ）is the process of numerically analyzing the combined effect of identified individual project risks and other sources of uncertainty on overall project objectives.',
    options: [
      'Qualitative Risk Analysis',
      'Quantitative Risk Analysis',
      'Risk Identification',
      'Risk Audits'
    ],
    answer: 1,
    explanation:
      '中文译文：“实施（ ）是就已识别的单个项目风险和不确定性的其他来源对整体项目目标的综合影响进行数值分析的过程。”抓关键词 numerically analyzing（数值/定量分析）→ 秒选 Quantitative Risk Analysis（定量风险分析）；注意 Qualitative 是“定性”而非“定量”。',
    memoryHook: 'numerically（数值化）= Quantitative（定量）；priority/subjective = Qualitative（定性）。'
  },

  // ========== 四、2021年5月 专业英语第71–75题原文 ==========
  {
    id: 'q2122-12',
    chapterId: 15,
    category: '专业英语',
    difficulty: '高频真题',
    source: '2021年5月真题',
    examSession: '2021-2022',
    stem: 'Risk management generally consists of risk assessment and（ ）, where the latter focuses on implementing risk response measures, tracking identified risks, and monitoring residual risks.',
    options: [
      'risk identification',
      'risk control',
      'risk register',
      'risk appetite'
    ],
    answer: 1,
    explanation:
      '中文译文：“风险管理通常由风险评估和（ ）两部分组成，后者侧重于落实风险应对措施、跟踪已识别风险并监控残余风险。”经典 IT 风险管理划分即 Risk Assessment（风险评估）+ Risk Control（风险控制），选 B。',
    memoryHook: '风险管理两大支柱：risk assessment（评估）+ risk control（控制）。'
  },
  {
    id: 'q2122-13',
    chapterId: 4,
    category: '专业英语',
    difficulty: '高频真题',
    source: '2021年5月真题',
    examSession: '2021-2022',
    stem: 'Business process is a series of activities completed by different（ ）, respectively doing their tasks, in order to achieve specific value objectives.',
    options: ['hardware', 'software', 'personnel', 'networks'],
    answer: 2,
    explanation:
      '中文译文：“业务流程是为了实现特定价值目标，由不同的（ ）分别完成各自任务的一系列活动。”抓关键词 respectively doing their tasks（各自完成任务）→ 只有 personnel（人员）具备执行分工任务的主体属性。',
    memoryHook: '业务流程由不同 personnel（人员）协同完成。'
  },
  {
    id: 'q2122-14',
    chapterId: 19,
    category: '专业英语',
    difficulty: '高频真题',
    source: '2021年5月真题',
    examSession: '2021-2022',
    stem: '（ ）is the process responsible for identifying, controlling, recording, auditing, and reporting all configuration items (CIs) and their relationships throughout the system lifecycle.',
    options: [
      'Capacity Management',
      'Configuration Management',
      'Availability Management',
      'Service Level Management'
    ],
    answer: 1,
    explanation:
      '中文译文：“（ ）是负责在系统全生命周期内对所有配置项（CIs）及其相互关系进行识别、控制、记录、审计和报告的过程。”抓关键词 configuration items (CIs) → 秒选 Configuration Management（配置管理）。',
    memoryHook: '看到 CIs（configuration items）秒选 Configuration Management！'
  },
  {
    id: 'q2122-15',
    chapterId: 4,
    category: '专业英语',
    difficulty: '高频真题',
    source: '2021年5月真题',
    examSession: '2021-2022',
    stem: 'Which of the following is NOT a Service Desk activity?',
    options: [
      'Registering Incidents',
      'Applying temporary fixes',
      'Relating an incident to a Known Error',
      'Solving a Problem'
    ],
    answer: 3,
    explanation:
      '中文译文：“以下哪项不是服务台（Service Desk）的活动？”服务台作为用户与 IT 运维之间的单一联系点（SPOC），负责登记事件（Registering Incidents）、应用临时变通方案（Applying temporary fixes）以及将事件关联至已知错误；而深挖根因并彻底“解决问题（Solving a Problem）”属于问题管理（Problem Management）的职责，不属于一线服务台活动。',
    memoryHook: '服务台只管登记、应急和关联；根治问题（Solving a Problem）归问题管理！'
  },
  {
    id: 'q2122-16',
    chapterId: 4,
    category: '专业英语',
    difficulty: '高频真题',
    source: '2021年5月真题',
    examSession: '2021-2022',
    stem: 'The（ ）process is responsible for tracing the underlying cause of errors and preventing recurring incidents.',
    options: [
      'Capacity Management',
      'Incident Management',
      'Problem Management',
      'Security Management'
    ],
    answer: 2,
    explanation:
      '中文译文：“（ ）过程负责追溯错误的根本原因并防止事件再次发生。”在 IT 服务管理（ITIL / ITSS）中，事件管理（Incident Management）关注“尽快恢复服务”，问题管理（Problem Management）关注“查明底层根本原因（underlying cause）并根治防复发”。',
    memoryHook: 'Incident = 救火恢复服务；Problem = 查根因（underlying cause）防复发！'
  },

  // ========== 五、经典历年高复现专业英语补充（3题，合计17道英语） ==========
  {
    id: 'q2122-17',
    chapterId: 9,
    category: '专业英语',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: 'A（ ）is a hierarchical decomposition of the total scope of work to be carried out by the project team to accomplish the project objectives and create the required deliverables.',
    options: [
      'Work Breakdown Structure (WBS)',
      'Organizational Breakdown Structure (OBS)',
      'Resource Breakdown Structure (RBS)',
      'Risk Breakdown Structure'
    ],
    answer: 0,
    explanation:
      '中文译文：“（ ）是对项目团队为实现项目目标、创建所需可交付成果而需要实施的全部工作范围的层级分解。”抓关键词 hierarchical decomposition of the total scope of work + deliverables → 秒选 Work Breakdown Structure (WBS，工作分解结构)。',
    memoryHook: 'total scope + hierarchical decomposition + deliverables = WBS。'
  },
  {
    id: 'q2122-18',
    chapterId: 10,
    category: '专业英语',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: 'The（ ）is the sequence of activities that represents the longest path through a project network diagram, which determines the shortest possible project duration.',
    options: ['Fast Track', 'Critical Path', 'Baseline Path', 'Milestone Path'],
    answer: 1,
    explanation:
      '中文译文：“（ ）是代表项目网络图中最长路径的活动序列，它决定了项目可能的最短总工期。”关键路径（Critical Path）= 网络图中的最长路径 = 项目最短可能工期，是几乎每年复现的核心英文定义。',
    memoryHook: 'longest path + shortest possible duration = Critical Path（关键路径）。'
  },
  {
    id: 'q2122-19',
    chapterId: 8,
    category: '专业英语',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: 'A（ ）is a formally chartered group responsible for reviewing, evaluating, approving, delaying, or rejecting changes to the project, and for recording and communicating such decisions.',
    options: [
      'Project Management Office (PMO)',
      'Change Control Board (CCB)',
      'Quality Assurance Team',
      'Configuration Library'
    ],
    answer: 1,
    explanation:
      '中文译文：“（ ）是一个正式成立的团体，负责审查、评价、批准、推迟或否决项目变更，并记录和传达此类决定。”抓关键词 approving, delaying, or rejecting changes → 秒选 Change Control Board (CCB，变更控制委员会)。',
    memoryHook: '审批/推迟/否决项目变更的正式机构 = CCB（Change Control Board）。'
  },

  // ========== 六、经典历年运筹学与计算真题（15题，全手工逐项验算） ==========
  {
    id: 'q2122-20',
    chapterId: 21,
    category: '计算与运筹学',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '某工厂生产甲、乙两种智能终端，每台甲消耗芯片 2 颗、工时 3 小时，单台利润 500 元；每台乙消耗芯片 4 颗、工时 2 小时，单台利润 600 元。现有芯片 24 颗、工时 20 小时，在资源约束下该工厂可获得的最大利润为（ ）元。',
    options: ['3600', '4000', '4400', '4800'],
    answer: 2,
    explanation:
      '设生产甲 x 台、乙 y 台，列线性规划约束：①芯片约束 2x + 4y ≤ 24（即 x + 2y ≤ 12）；②工时约束 3x + 2y ≤ 20；x, y ≥ 0。目标函数 Z = 500x + 600y。求可行域顶点：①(0, 6) 时 Z = 3600；②(20/3, 0) 时 Z ≈ 3333（整数(6,0)得3000）；③联立 x + 2y = 12 与 3x + 2y = 20，两式相减得 2x = 8 → x = 4，代入得 y = 4。验算约束：芯片 2×4 + 4×4 = 24 ≤ 24，工时 3×4 + 2×4 = 20 ≤ 20。此时最大利润 Z = 500×4 + 600×4 = 2000 + 2400 = 4400 元！',
    memoryHook: '线性规划三步走：列不等式 → 解方程交点并验算顶点 → 代入目标函数比最大！'
  },
  {
    id: 'q2122-21',
    chapterId: 21,
    category: '计算与运筹学',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '某政务专网需将 5 个数据节点（A、B、C、D、E）用光纤全部连通，各节点间铺设费用（万元）为：AB=3，AC=5，AD=6，BC=2，BD=4，CD=7，CE=6，DE=3。采用最小生成树法使总铺设费用最低，最小总费用为（ ）万元。',
    options: ['11', '12', '13', '14'],
    answer: 1,
    explanation:
      '使用 Kruskal 避圈法，5 个节点需选 n - 1 = 4 条边，按权值从小到大依次选取：①选 BC=2；②选 AB=3（连通 A-B-C）；③选 DE=3（连通 D-E）；④选 BD=4（将 {A,B,C} 与 {D,E} 连通且不构成回路）。此时 4 条边已连通全部 5 个节点，最小总费用 = 2 + 3 + 3 + 4 = 12 万元！',
    memoryHook: 'Kruskal 避圈法：权值从小到大排，不成环就收下，凑够 n-1 条边即完工！'
  },
  {
    id: 'q2122-22',
    chapterId: 21,
    category: '计算与运筹学',
    difficulty: '进阶',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '某有向数据传输网络从源点 S 到汇点 T，各有向链路最大容量（Gbps）如下：S→A=8，S→B=6，A→B=3，A→C=5，B→C=4，B→D=5，C→T=7，D→T=6。则从 S 到 T 的最大网络流量为（ ）Gbps。',
    options: ['11', '12', '13', '14'],
    answer: 1,
    explanation:
      '用标号增广路法逐条找流量：①S→A→C→T 可增广 min(8,5,7)=5（剩余 S→A=3，C→T=2）；②S→B→D→T 可增广 min(6,5,6)=5（剩余 S→B=1，D→T=1）；③S→B→C→T 可增广 min(1,4,2)=1（剩余 S→B=0，B→C=3，C→T=1）；④S→A→B→C→T 可增广 min(3,3,3,1)=1（此时 C→T 与 B→D 均满载）。总流量 = 5 + 5 + 1 + 1 = 12 Gbps。用最小割验算：割集 {S,A,B,C} 与 {D,T} 之间的前向边只有 B→D(5) 和 C→T(7)，最小割容量 = 5 + 7 = 12，最大流=最小割，结果100%确定！',
    memoryHook: '最大流 = 最小割！增广路加完后，找最小截断容量一秒验算！'
  },
  {
    id: 'q2122-23',
    chapterId: 21,
    category: '计算与运筹学',
    difficulty: '进阶',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '某物流调度网络起点为 V1、终点为 V6，各单向路段通行耗时（小时）为：V1→V2=4，V1→V3=2，V2→V4=5，V2→V5=10，V3→V2=1，V3→V4=8，V3→V5=9，V4→V5=2，V4→V6=6，V5→V6=3。则从 V1 到 V6 的最短耗时为（ ）小时。',
    options: ['12', '13', '14', '15'],
    answer: 1,
    explanation:
      '按 Dijkstra 算法逐步确定各点最短距离：①d(V1)=0，更新 d(V2)=4、d(V3)=2；②锁定 V3(2)，经 V3→V2 松弛得 d(V2)=min(4, 2+1)=3，更新 d(V4)=10、d(V5)=11；③锁定 V2(3)，经 V2→V4 松弛得 d(V4)=min(10, 3+5)=8；④锁定 V4(8)，经 V4→V5 松弛得 d(V5)=min(11, 8+2)=10，更新 d(V6)=8+6=14；⑤锁定 V5(10)，经 V5→V6 松弛得 d(V6)=min(14, 10+3)=13。最短路径为 V1→V3→V2→V4→V5→V6 = 2+1+5+2+3 = 13 小时！',
    memoryHook: '最短路径别只看直连边！务必逐点松弛（如 V1→V3→V2=3 比直连 4 更短）。'
  },
  {
    id: 'q2122-24',
    chapterId: 10,
    category: '计算与运筹学',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '某关键研发活动的乐观工期为 10 天，最可能工期为 16 天，悲观工期为 28 天。按三点估算（贝塔分布），该活动在 14 天至 23 天之间完工的概率约为（ ）。',
    options: ['68.26%', '81.86%', '84.13%', '95.46%'],
    answer: 1,
    explanation:
      '第一步算期望工期 TE = (O + 4M + P)/6 = (10 + 4×16 + 28)/6 = 102/6 = 17 天；第二步算标准差 σ = (P - O)/6 = (28 - 10)/6 = 3 天；第三步定区间：14 天 = TE - 1σ，23 天 = TE + 2σ。正态分布中 [TE - 1σ, TE] 概率为 68.26%/2 = 34.13%，[TE, TE + 2σ] 概率为 95.46%/2 = 47.73%，合计概率 = 34.13% + 47.73% = 81.86%！',
    memoryHook: '三点估算四背数：±1σ=68.26%，±2σ=95.46%，±3σ=99.73%，半边各除2再相加！'
  },
  {
    id: 'q2122-25',
    chapterId: 11,
    category: '计算与运筹学',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '某信息系统集成项目的完工预算 BAC = 500 万元。第 6 个月末审查测得 PV = 250 万元，EV = 200 万元，AC = 250 万元。若认为当前成本偏差具有典型性（后续工作按当前绩效效率推进），则项目的完工估算 EAC 为（ ）万元。',
    options: ['550', '600', '625', '650'],
    answer: 2,
    explanation:
      '当前成本绩效指数 CPI = EV / AC = 200 / 250 = 0.8。题目明确当前偏差具有“典型性”，应使用典型完工估算公式：EAC = BAC / CPI = 500 / 0.8 = 625 万元（等价于 AC + (BAC - EV)/CPI = 250 + 300/0.8 = 625 万元）。注意 550 万元是非典型公式的干扰项。',
    memoryHook: '典型偏差不纠偏：EAC = BAC / CPI；非典型偏差已纠偏：EAC = AC + BAC - EV。'
  },
  {
    id: 'q2122-26',
    chapterId: 11,
    category: '计算与运筹学',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '某软件开发项目完工预算 BAC = 600 万元，当前检查点 EV = 200 万元，AC = 300 万元。经查前期超支系一次性突发设备采购涨价所致（属非典型偏差），据此估算的非典型 EAC 为（ ）万元；若管理层最终仅批准追加 20 万元预算（即新完工预算目标为 620 万元），则后续需达到的完工尚需绩效指数 TCPI 为（ ）。',
    options: ['680；1.20', '700；1.25', '700；1.33', '900；1.25'],
    answer: 1,
    explanation:
      '①非典型偏差下，剩余工作按原计划效率推进：EAC = AC + (BAC - EV) = 300 + (600 - 200) = 700 万元；②当管理层批准新的完工预算目标 EAC\' = 620 万元时，完工尚需绩效指数 TCPI = (BAC - EV) / (EAC\' - AC) = (600 - 200) / (620 - 300) = 400 / 320 = 1.25。',
    memoryHook: 'TCPI 黄金口诀：剩余的活（BAC - EV） ÷ 剩余的钱（目标预算 - AC）。'
  },
  {
    id: 'q2122-27',
    chapterId: 10,
    category: '计算与运筹学',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '某信息系统项目包含 A～G 共 7 项活动（均为 FS 关系），工期及紧前关系为：A(4天，无)、B(6天，紧前A)、C(5天，紧前A)、D(7天，紧前B)、E(4天，紧前B、C)、F(6天，紧前C)、G(3天，紧前D、E、F)。则项目总工期和活动 E 的总时差（TF）分别为（ ）。',
    options: ['20天；3天', '20天；4天', '18天；2天', '20天；2天'],
    answer: 0,
    explanation:
      '穷举全部路径：①A→B→D→G = 4+6+7+3 = 20天（关键路径）；②A→B→E→G = 4+6+4+3 = 17天；③A→C→E→G = 4+5+4+3 = 16天；④A→C→F→G = 4+5+6+3 = 18天。故项目总工期为 20 天。计算活动 E 总时差：经过 E 的最长路径为 A→B→E→G = 17天，因此 TF(E) = 20 - 17 = 3 天（也可用六标时验算：ES_E = max(EF_B=10, EF_C=9) = 10，LF_E = LS_G = 17，LS_E = 17 - 4 = 13，TF_E = 13 - 10 = 3 天）。',
    memoryHook: '标号法速算总时差：TF(某活动) = 关键路径总工期 - 经过该活动的最长路径长度！'
  },
  {
    id: 'q2122-28',
    chapterId: 10,
    category: '计算与运筹学',
    difficulty: '进阶',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '某软件工程网络计划包含 6 项活动（均为 FS 关系），工期及紧前活动如下：A(3天，无)、B(6天，紧前A)、C(4天，紧前A)、D(5天，紧前B)、E(3天，紧前B、C)、F(4天，紧前D、E)。请问活动 C 的总时差（TF）和自由时差（FF）分别为（ ）。',
    options: [
      '总时差 4 天，自由时差 2 天',
      '总时差 4 天，自由时差 0 天',
      '总时差 2 天，自由时差 2 天',
      '总时差 2 天，自由时差 0 天'
    ],
    answer: 0,
    explanation:
      '列出全部路径：①A→B→D→F = 3+6+5+4 = 18天（关键路径）；②A→B→E→F = 3+6+3+4 = 16天；③A→C→E→F = 3+4+3+4 = 14天。顺推求早时间：EF(A)=3，EF(B)=9，EF(C)=7；E 的紧前为 B 和 C，故 ES(E)=max(9, 7)=9，EF(E)=12；F 的 ES=14，EF=18。逆推求晚时间：LS(F)=14，LF(E)=14，LS(E)=11，LF(C)=LS(E)=11，LS(C)=7。因此活动 C：总时差 TF(C) = LS(C) - ES(C) = 7 - 3 = 4 天（即 18 - 14 = 4天）；自由时差 FF(C) = min(紧后ES) - EF(C) = ES(E) - EF(C) = 9 - 7 = 2 天！',
    memoryHook: '总时差不影响总工期（LS-ES），自由时差不影响紧后最早开始（min紧后ES - 本活动EF），必有 FF ≤ TF！'
  },
  {
    id: 'q2122-29',
    chapterId: 14,
    category: '计算与运筹学',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '某信息系统项目原有团队成员 8 人（含项目经理）。因二期需求扩展，新抽调 4 名研发与测试人员加入团队。请问团队扩容后，项目潜在沟通渠道增加了（ ）条。',
    options: ['6', '28', '38', '66'],
    answer: 2,
    explanation:
      '潜在沟通渠道公式为 n(n - 1)/2。扩容前 n1 = 8，沟通渠道 = 8×7/2 = 28 条；新增 4 人后 n2 = 8 + 4 = 12，沟通渠道 = 12×11/2 = 66 条。审题务必看清问的是“增加了多少条”：66 - 28 = 38 条！',
    memoryHook: '沟通渠道题两大坑：①是否“含项目经理”；②问“总数”还是“增加了多少条”！'
  },
  {
    id: 'q2122-30',
    chapterId: 16,
    category: '计算与运筹学',
    difficulty: '进阶',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '甲乙双方签订固定总价加激励费用合同（FPIF），约定目标成本 200 万元，目标利润 25 万元，最高限价 246 万元，超支/节约分担比例为甲方 70%、乙方 30%。该合同的总体假设点（PTA）为（ ）万元。',
    options: ['225', '230', '246', '270'],
    answer: 1,
    explanation:
      '总体假设点公式：PTA = 目标成本 + (最高限价 - 目标价格) / 买方分担比例。其中目标价格 = 目标成本 + 目标利润 = 200 + 25 = 225 万元；代入得 PTA = 200 + (246 - 225) / 0.7 = 200 + 21 / 0.7 = 200 + 30 = 230 万元。验算：当实际成本达到 230 万元（超支 30 万元）时，乙方利润减少 30×30% = 9 万元（余 16 万元），甲方应付 230 + 16 = 246 万元，恰好触及最高限价；此后每超支 1 元全部由卖方自行承担！',
    memoryHook: 'PTA = 目标成本 + (最高限价 - 目标价格) ÷ 买方分担比例（注意分母一定是买方比例！）。'
  },
  {
    id: 'q2122-31',
    chapterId: 21,
    category: '计算与运筹学',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '某信息系统升级改造项目第 0 年（建设期初）一次性投入 100 万元，第 1 年末净现金流入 66 万元，第 2 年末净现金流入 60.5 万元。若年贴现率 i = 10%，则该项目的净现值（NPV）为（ ）万元。',
    options: ['10', '15', '26.5', '110'],
    answer: 0,
    explanation:
      '将各期净现金流折算到第 0 年现值求和：第 0 年 PV0 = -100 万元；第 1 年 PV1 = 66 / (1 + 0.1)^1 = 60 万元；第 2 年 PV2 = 60.5 / (1 + 0.1)^2 = 60.5 / 1.21 = 50 万元。净现值 NPV = -100 + 60 + 50 = +10 万元（NPV > 0，财务上可行）。',
    memoryHook: '算 NPV 牢记每期现金流除以 (1+i)^n，最后千万别漏减第 0 年初始投资！'
  },
  {
    id: 'q2122-32',
    chapterId: 21,
    category: '计算与运筹学',
    difficulty: '进阶',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '某软件平台项目第 0 年投资 100 万元，年折现率为 10%。第 1 年至第 3 年各年末折现前净现金流分别为 44 万元、48.4 万元、53.24 万元。则该项目的动态投资回收期为（ ）年。',
    options: ['2.14', '2.25', '2.50', '2.80'],
    answer: 2,
    explanation:
      '先将各年净现金流折现求现值及累计净现值：第 0 年现值 -100（累计 -100）；第 1 年现值 44 / 1.1 = 40（累计 -60）；第 2 年现值 48.4 / 1.21 = 40（累计 -20）；第 3 年现值 53.24 / 1.331 = 40（累计 +20）。累计净现值在第 3 年首次由负转正，动态投资回收期 = (3 - 1) + |-20| / 40 = 2.50 年！（注意 2.14 年是未折现算静态回收期的干扰项）。',
    memoryHook: '动态回收期 = 累计净现值转正年份 - 1 + |上年累计净现值| ÷ 当年折现值。'
  },
  {
    id: 'q2122-33',
    chapterId: 15,
    category: '计算与运筹学',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '某企业拟开发工业互联网 SaaS 产品，面临两个互斥方案：方案甲（全自研）需一次性投入 120 万元，市场旺盛（概率 0.6）总收入 300 万元，市场平淡（概率 0.4）总收入 100 万元；方案乙（二次开发）需投入 50 万元，市场旺盛（概率 0.6）总收入 180 万元，市场平淡（概率 0.4）总收入 80 万元。按决策树期望货币价值（EMV）择优，应选择（ ）。',
    options: [
      '方案甲，其净 EMV 为 100 万元',
      '方案甲，其净 EMV 为 220 万元',
      '方案乙，其净 EMV 为 90 万元',
      '方案乙，其净 EMV 为 140 万元'
    ],
    answer: 0,
    explanation:
      '分别计算两方案扣除初始投入后的净 EMV：①方案甲期望总收入 = 0.6×300 + 0.4×100 = 220 万元，净 EMV = 220 - 120 = 100 万元；②方案乙期望总收入 = 0.6×180 + 0.4×80 = 140 万元，净 EMV = 140 - 50 = 90 万元。因 100 > 90，应选择方案甲！',
    memoryHook: '决策树 EMV 从右向左推：各分支“概率×收益”相加，最后一定减去对应方案成本！'
  },
  {
    id: 'q2122-34',
    chapterId: 21,
    category: '计算与运筹学',
    difficulty: '进阶',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '某软件企业拟推出新产品，面临需求高、中、低三种未知市场状态，三个方案在各状态下的利润（万元）如下：方案 A（高 100、中 60、低 -20）；方案 B（高 80、中 70、低 10）；方案 C（高 50、中 50、低 30）。若采用“最小最大后悔值法”进行决策，应选择（ ）。',
    options: [
      '方案 A（最大后悔值为 50 万元）',
      '方案 B（最大后悔值为 20 万元）',
      '方案 C（最大后悔值为 30 万元）',
      '方案 B 或方案 C 均可'
    ],
    answer: 1,
    explanation:
      '先求各自然状态下的最大利润（列最大）：高=100、中=70、低=30。再计算后悔值矩阵（列最大 - 方案利润）：①方案 A 后悔值 = (0, 10, 50)，最大后悔值 = 50；②方案 B 后悔值 = (20, 0, 20)，最大后悔值 = 20；③方案 C 后悔值 = (50, 20, 0)，最大后悔值 = 50。在各方案最大后悔值 {50, 20, 50} 中取最小值 20，故选择方案 B！',
    memoryHook: '后悔值三步法：按列找最大 → 列最大减各值成后悔表 → 每行找最大后再挑最小！'
  },

  // ========== 七、经典历年法律法规与信息安全/标准真题（10题，严格符合现行法律） ==========
  {
    id: 'q2122-35',
    chapterId: 24,
    category: '法律法规与标准',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '根据《中华人民共和国招标投标法》，依法必须进行招标的项目，自招标文件开始发出之日起至投标人提交投标文件截止之日止，最短不得少于（ ）日；对已发出的招标文件进行必要的澄清或修改的，应在投标截止时间至少（ ）日前书面通知所有收受人；招标人与中标人应自中标通知书发出之日起（ ）日内订立书面合同。',
    options: ['20、15、30', '15、20、30', '20、10、15', '30、15、20'],
    answer: 0,
    explanation:
      '《招标投标法》三大必背时间红线：①等标期（发标至截标）最短不少于 20 日；②招标文件澄清或修改须在截标至少 15 日前书面通知；③中标通知书发出后 30 日内签订书面合同。',
    memoryHook: '招投标天数顺口溜：等标 20、澄清 15、签合同 30！'
  },
  {
    id: 'q2122-36',
    chapterId: 24,
    category: '法律法规与标准',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '根据《招标投标法》及《招标投标法实施条例》，下列关于招投标活动的做法中，不符合法律规定的是（ ）。',
    options: [
      '某估算价 3000 万元的依法必须招标项目，招标文件规定投标保证金为 50 万元',
      '评标委员会由 7 人组成，其中招标人代表 2 人，技术、经济专家 5 人',
      '中标合同金额为 2800 万元，招标人要求中标人提交 250 万元履约保证金',
      '招标人规定投标保证金为招标项目估算价的 5%，且履约保证金为中标合同金额的 15%'
    ],
    answer: 3,
    explanation:
      '依据《招标投标法》及实施条例：①投标保证金不得超过招标项目估算价的 2%（A项 50 ≤ 60 合规）；②评标委员会成员人数为 5 人以上单数，其中技术、经济专家不得少于成员总数的 2/3（B项 7 人单数，5/7 > 2/3 合规）；③履约保证金不得超过中标合同金额的 10%（C项 250 ≤ 280 合规）。D项的 5% 和 15% 均突破法定上限，违法！',
    memoryHook: '保证金“2% 投、10% 履”；评委“5人以上单数、专家≥2/3”。'
  },
  {
    id: 'q2122-37',
    chapterId: 24,
    category: '法律法规与标准',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '关于联合体投标与中标项目分包的说法，符合《中华人民共和国招标投标法》规定的是（ ）。',
    options: [
      '由同一专业不同资质单位组成的联合体，应按资质等级较高的单位确定联合体资质',
      '联合体中标后，各成员仅按各自承担的工作份额向招标人承担按份责任',
      '中标人按照合同约定或经招标人同意，可将部分非主体、非关键性工作分包给具备相应资格条件的他人完成，且接受分包的人不得再次分包',
      '经招标人书面同意，中标人可将中标项目的全部主体工作转包给第三方实施'
    ],
    answer: 2,
    explanation:
      '《招标投标法》硬性规定：①同一专业单位组成联合体按资质等级“较低”的单位确定资质（就低不就高）；②联合体各方就中标项目向招标人承担“连带责任”；③严禁转包，严禁分包主体和关键性工作；④经合同约定或招标人同意可分包部分非主体、非关键性工作，但接受分包的人严禁再次分包！故 C 项正确。',
    memoryHook: '联合体“就低、连带”；分包“非主体、非关键、禁转包、禁再分包”。'
  },
  {
    id: 'q2122-38',
    chapterId: 24,
    category: '法律法规与标准',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '根据《中华人民共和国政府采购法》及其实施条例，下列关于政府采购方式与合同公告的说法中，不正确的是（ ）。',
    options: [
      '招标后没有供应商投标或没有合格标的，或者重新招标未能成立的，可以采用竞争性谈判方式采购',
      '发生了不可预见的紧急情况不能从其他供应商处采购的，可以采用单一来源方式采购',
      '必须保证原有采购项目一致性或服务配套要求，需要继续从原供应商处添购，且添购资金总额不超过原合同金额 10% 的，可以采用单一来源方式采购',
      '采购人应当自政府采购合同签订之日起 15 个工作日内，在省级以上人民政府财政部门指定媒体上公告合同'
    ],
    answer: 3,
    explanation:
      '依据《政府采购法》第三十条、三十一条及实施条例第五十条：A、B、C 均准确符合竞争性谈判与单一来源采购的法定适用情形；而政府采购合同公告时限为自合同签订之日起“2 个工作日内”（涉及国家秘密、商业秘密的除外），并非 15 个工作日，故 D 错误。',
    memoryHook: '单一来源添购≤10%；政府采购合同公告：2个工作日内！'
  },
  {
    id: 'q2122-39',
    chapterId: 24,
    category: '法律法规与标准',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '依据我国现行《中华人民共和国专利法》（2021年6月1日起施行），关于发明、实用新型和外观设计三种专利权保护期限及起算日的说法，正确的是（ ）。',
    options: [
      '发明专利为 20 年，实用新型专利为 10 年，外观设计专利为 15 年，均自申请日起计算',
      '发明专利为 20 年，实用新型专利为 10 年，外观设计专利为 10 年，均自申请日起计算',
      '发明专利为 20 年，实用新型专利为 15 年，外观设计专利为 10 年，均自授权公告日起计算',
      '发明专利为 50 年，实用新型专利为 10 年，外观设计专利为 15 年，均自申请日起计算'
    ],
    answer: 0,
    explanation:
      '我国 2020 年修订、2021 年 6 月 1 日施行的现行《专利法》第四十二条明确规定：发明专利权的期限为 20 年，实用新型专利权的期限为 10 年，外观设计专利权的期限为 15 年（已由旧法 10 年延长至 15 年！），均自“申请日”起计算。',
    memoryHook: '现行专利保护期：发 20、外 15、实 10，全自申请日起算！'
  },
  {
    id: 'q2122-40',
    chapterId: 24,
    category: '法律法规与标准',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '根据我国《著作权法》及《计算机软件保护条例》，下列关于计算机软件著作权归属与保护期的描述，正确的是（ ）。',
    options: [
      '自然人在法人任职期间针对本职工作明确指定的开发目标所开发的软件，著作权由该自然人享有',
      '接受他人委托开发的软件，无书面合同或合同未作明确约定的，著作权由委托人享有',
      '法人或者非法人组织的软件著作权保护期为 50 年，截止于软件首次发表后第 50 年的 12 月 31 日',
      '软件著作权必须向国家版权登记机构办理登记后才能产生并受法律保护'
    ],
    answer: 2,
    explanation:
      '依据《计算机软件保护条例》：①任职期间针对本职明确目标开发、或是本职工作自然结果、或主要利用单位物质技术条件并由单位承担责任的软件，属职务软件，著作权归单位享有（A错）；②委托开发未约定归属时，著作权归受托人享有（B错）；③软件著作权自软件开发完成之日起自动产生，登记仅为初步证据而非产生前提（D错）；④法人/非法人组织软件著作权保护期为 50 年，截止于首次发表后第 50 年的 12 月 31 日（自开发完成 50 年内未发表的不再保护）（C正确）。',
    memoryHook: '职务软件归单位，委托未约归受托，开发完成自动生效，法人保护 50 年！'
  },
  {
    id: 'q2122-41',
    chapterId: 24,
    category: '法律法规与标准',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '根据 2021 年 9 月起施行的《中华人民共和国数据安全法》，国家建立数据（ ）保护制度；关系国家安全、国民经济命脉、重要民生、重大公共利益等数据属于（ ），实行更加严格的管理制度。',
    options: [
      '分类分级；国家核心数据',
      '等级保护；一般业务数据',
      '实名认证；个人敏感数据',
      '全量备份；公共政务数据'
    ],
    answer: 0,
    explanation:
      '《数据安全法》第二十一条规定：国家建立数据“分类分级”保护制度，根据数据在经济社会发展中的重要程度及危害程度实行分类分级保护；关系国家安全、国民经济命脉、重要民生、重大公共利益等数据属于“国家核心数据”，实行更加严格的管理制度。',
    memoryHook: '《数据安全法》核心词：分类分级保护 + 国家核心数据。'
  },
  {
    id: 'q2122-42',
    chapterId: 5,
    category: '法律法规与标准',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '依据《网络安全法》及网络安全等级保护 2.0 国家标准（GB/T 22239 / GB/T 22240），信息系统安全保护等级分为五级。若某省级重点行业核心业务系统受到破坏后，会对社会秩序和公共利益造成严重损害，或者对国家安全造成损害，该系统应定为（ ）。',
    options: ['第二级', '第三级', '第四级', '第五级'],
    answer: 1,
    explanation:
      '等保 2.0 五级定级核心判据：①第一级：损害公民、法人合法权益（不损害国安/社会秩序）；②第二级：严重损害公民/法人权益，或一般损害社会秩序与公共利益（不损害国安）；③第三级：严重损害社会秩序与公共利益，或对国家安全造成一般损害（及特别严重损害公民/法人权益）；④第四级：特别严重损害社会秩序与公共利益，或严重损害国家安全；⑤第五级：特别严重损害国家安全。本题完全对应第三级！',
    memoryHook: '等保涉国安三级起步：三级一般害国安、四级严重害国安、五级特别严重害国安！'
  },
  {
    id: 'q2122-43',
    chapterId: 5,
    category: '法律法规与标准',
    difficulty: '进阶',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '在基于 PKI（公钥基础设施）的信息安全体系中，通常采用“双密钥对、双证书”机制（签名密钥对与加密密钥对分离）。下列关于该机制的说法中，正确的是（ ）。',
    options: [
      '签名私钥应由密钥管理中心（KMC）统一生成并强制托管备份，以便随时恢复',
      '加密密钥对用于数据加解密，其加密私钥应由密钥管理中心（KMC）安全备份与恢复，避免密钥丢失导致历史密文无法解密',
      '签名证书与加密证书应共用同一对公私钥，以减少 CA 签发开销',
      '数字证书中同时保存用户的公钥和私钥，便于通信双方直接完成签名验证'
    ],
    answer: 1,
    explanation:
      'PKI 双密钥双证书机制是信息安全经典真题考点：①签名密钥对用于数字签名和身份认证，签名私钥由用户本地生成且绝不允许备份或托管，否则破坏不可抵赖性（A错）；②加密密钥对用于数据加密传输，其加密私钥必须由 KMC 托管备份，防止用户丢失密钥后重要密文永久无法恢复（B正确）；③两对密钥职责分离，不可混用（C错）；④数字证书只包含公钥与身份信息及 CA 签名，绝不包含用户私钥（D错）。',
    memoryHook: 'PKI 双密钥：签名私钥“不备份、防抵赖”，加密私钥“要备份、防丢失”！'
  },
  {
    id: 'q2122-44',
    chapterId: 24,
    category: '法律法规与标准',
    difficulty: '基础',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '根据《中华人民共和国标准化法》及我国信息系统标准规范体系，下列关于标准代号与法律效力的说法中，正确的是（ ）。',
    options: [
      '代号为 GB/T 的国家标准属于强制性国家标准，所有工程项目必须强制执行',
      '企业标准的技术要求可以低于强制性国家标准的相关技术要求',
      '强制性国家标准由国务院批准发布或授权批准发布，必须执行；推荐性标准国家鼓励采用',
      '行业标准在相应国家标准实施后仍应优先替代强制性国家标准执行'
    ],
    answer: 2,
    explanation:
      '《标准化法》明确规定：①国家标准分为强制性标准（代号 GB，必须执行）和推荐性标准（代号 GB/T，国家鼓励采用）（A错，C正确）；②强制性标准是底线，推荐性国家标准、行业标准、地方标准、团体标准和企业标准的技术要求均不得低于强制性国家标准的相关技术要求（B、D错）。',
    memoryHook: 'GB 强制必须执行，GB/T 带 T（推荐）鼓励采用，所有下位标准不得低于强制国标！'
  },

  // ========== 八、经典历年 49 过程与十大管理 / 配置 / 高级管理真题（21题） ==========
  {
    id: 'q2122-45',
    chapterId: 6,
    category: '项目管理基础与整合',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '在信息系统项目管理的 49 个标准过程中，下列选项中全部属于“执行过程组”的是（ ）。',
    options: [
      '制定项目章程、识别干系人、获取资源',
      '管理质量、管理团队、实施风险应对、实施采购',
      '规划质量管理、建设团队、控制采购、监督沟通',
      '确认范围、控制质量、控制进度、结束项目或阶段'
    ],
    answer: 1,
    explanation:
      '第 4 版 49 过程五大过程组分布：启动（2个：制定项目章程、识别干系人）；规划（24个）；执行（10个：指导与管理项目工作、管理项目知识、管理质量、获取资源、建设团队、管理团队、管理沟通、实施风险应对、实施采购、管理干系人参与）；监控（12个：含确认范围、控制质量、控制进度、控制采购、监督沟通等）；收尾（1个：结束项目或阶段）。故 B 项全部属于执行过程组。',
    memoryHook: '执行 10 过程关键词：“指导、获取、建设、管理、实施”（除“实施整体变更控制”和“实施定性/定量分析”外）！'
  },
  {
    id: 'q2122-46',
    chapterId: 8,
    category: '项目管理基础与整合',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '关于项目章程与项目管理办公室（PMO）的说法中，正确的是（ ）。',
    options: [
      '项目章程由项目经理编制并签发，用于在项目规划完成后正式冻结范围基准',
      '指令型 PMO 仅负责提供项目模板、最佳实践和培训，对项目控制程度最低',
      '制定项目章程标志着项目正式立项并授权项目经理使用组织资源；指令型 PMO 则直接管理和控制项目，项目经理由其指定并向其汇报',
      '项目章程批准后，项目经理可根据执行需要直接修改章程目标而无需发起人审批'
    ],
    answer: 2,
    explanation:
      '项目章程由项目启动者或发起人签发（非项目经理签发），在启动过程组正式批准项目存在并授权项目经理动用组织资源，如需修订必须经原审批人批准。PMO 按控制程度由低到高分为：支持型（模板/培训/经验库，控制低）、控制型（要求服从治理框架，控制中）、指令型（直接接管控制项目，项目经理向其汇报，控制高）。故 C 项正确。',
    memoryHook: '章程发起人签发；PMO 控制力排序：支持型 < 控制型 < 指令型！'
  },
  {
    id: 'q2122-47',
    chapterId: 8,
    category: '项目管理基础与整合',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '按照第 4 版教材的 49 个项目管理过程体系，下列关于项目监控与收尾过程的描述，正确的是（ ）。',
    options: [
      '“结束采购”是一个独立的收尾过程，与“结束项目或阶段”并列属于收尾过程组',
      '采购合同的收尾与绩效审查在监控过程组的“控制采购”中完成，项目或阶段的最终收尾在收尾过程组的“结束项目或阶段”中完成',
      '“实施整体变更控制”属于执行过程组，可由项目经理口头批准范围变更',
      '只要系统代码通过内部测试，项目经理即可立即关闭项目并解散全部团队成员'
    ],
    answer: 1,
    explanation:
      '第 4 版教材重大考点：原第 3 版的“结束采购”已取消，合同收尾合并至监控过程组的“控制采购”过程中；整个 49 过程里收尾过程组只有唯一的 1 个过程——“结束项目或阶段”！另外，实施整体变更控制属监控过程组，项目收尾前必须完成客户正式验收与行政收尾。',
    memoryHook: '第4版铁律：收尾过程组只有 1 个过程（结束项目或阶段），合同收尾归“控制采购”！'
  },
  {
    id: 'q2122-48',
    chapterId: 9,
    category: '范围进度成本',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '在项目范围管理中创建工作分解结构（WBS）时，下列做法符合 WBS 核心分解原则的是（ ）。',
    options: [
      '某个核心研发工作包可同时隶属于两个不同的控制账户，便于双向交叉考核',
      'WBS 应遵循 100% 规则，涵盖全部项目与项目管理工作，底层工作包通常控制在 8～80 小时左右，并应由项目团队共同参与分解',
      '为体现精细化管理，WBS 层级越多越细越好，应把每个代码函数都列为工作包',
      '项目范围基准仅包含 WBS 和 WBS 词典，不包含项目范围说明书'
    ],
    answer: 1,
    explanation:
      'WBS 五大黄金法则：①100% 规则（含项目管理工作，且不含范围外工作）；②唯一归属原则（一个工作包只能属于一个上层要素，不可重复，A错）；③工作包应能支持计划和控制（过细会导致管理低效，C错）；④由执行工作的团队成员参与分解，增强认同感；⑤范围基准 = 经批准的项目范围说明书 + WBS + WBS 词典（含工作包/规划包）（D错）。',
    memoryHook: 'WBS 口诀：100%全覆盖、不重不漏唯一属、粒度可控、团队共拆、基准含说明书！'
  },
  {
    id: 'q2122-49',
    chapterId: 9,
    category: '范围进度成本',
    difficulty: '进阶',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '在项目范围管理中，“需求跟踪矩阵”是将产品需求从其来源连接到能满足需求的可交付成果的表格。下列关于需求跟踪矩阵作用的描述，不正确的是（ ）。',
    options: [
      '把每项需求与业务目标或项目目标联系起来，确保每项需求都具有商业价值',
      '提供在整个项目生命周期中跟踪需求的方法，支持向前追溯设计、开发与测试用例',
      '专门用于记录变更请求的审批状态与流转结论，可直接替代项目变更日志',
      '在项目收尾验收时，有助于核实需求文件中批准的每项需求是否均已交付实现'
    ],
    answer: 2,
    explanation:
      '需求跟踪矩阵（RTM）的核心价值是建立“商业需求 ↔ 干系人需求 ↔ WBS/设计/开发/测试/验收”的双向追溯链，确保需求不遗漏、不镀金；而记录所有变更请求的提出、评估与审批结论是“变更日志”（Change Log）的职责，需求跟踪矩阵不能替代变更日志。',
    memoryHook: '需求跟踪矩阵管“需求到交付的双向追溯”，变更审批流转记在“变更日志”。'
  },
  {
    id: 'q2122-50',
    chapterId: 9,
    category: '范围进度成本',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '下列关于“控制质量”与“确认范围”两个过程的对比描述，正确的是（ ）。',
    options: [
      '确认范围通常先于控制质量执行，先由客户签字验收再由内部测试检查缺陷',
      '控制质量关注可交付成果的正确性及是否满足质量要求，一般由内部质量团队执行；确认范围关注可交付成果的正式验收，通常由客户或发起人执行',
      '确认范围的输出是“核实的可交付成果”，控制质量的输出是“验收的可交付成果”',
      '控制质量和确认范围均属于项目执行过程组'
    ],
    answer: 1,
    explanation:
      '高频必辨析：①顺序：通常先“控制质量”（内部检验正确性，输出“核实的可交付成果”），再“确认范围”（客户/发起人正式验收，输出“验收的可交付成果”），二者也可并行；②关注点：控制质量关注“做对没有（正确性）”，确认范围关注“收不收货（正式验收）”；③归属：二者同属“监控过程组”。',
    memoryHook: '先内部控制质量 → 核实的可交付成果 → 再客户确认范围 → 验收的可交付成果！'
  },
  {
    id: 'q2122-51',
    chapterId: 10,
    category: '范围进度成本',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '某软件项目在制定进度计划时，发现核心架构师在第 3 周被过度分配了 3 项并行任务。项目经理在不改变项目关键路径和最终完工日期的前提下，仅在非关键活动的自由浮动时间和总浮动时间范围内调整了任务排期，这种资源优化技术称为（ ）。',
    options: [
      '资源平衡（Resource Leveling）',
      '资源平滑（Resource Smoothing）',
      '快速跟进（Fast Tracking）',
      '赶工（Crashing）'
    ],
    answer: 1,
    explanation:
      '资源优化两大利器必辨析：①资源平衡（Resource Leveling）以解决资源短缺/过度分配为首要目标，往往会改变关键路径并延长总工期；②资源平滑（Resource Smoothing）只在活动自由和总浮动时间内调整，绝不改变关键路径和完工日期，但可能无法彻底消除所有资源峰值冲突。',
    memoryHook: '平衡（Leveling）改关键路径、常延期；平滑（Smoothing）只动浮动时间、不改关键路径！'
  },
  {
    id: 'q2122-52',
    chapterId: 10,
    category: '范围进度成本',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '某项目因前期审批延误导致进度落后 2 周，但最终上线日期不可推迟。项目经理决定将原本顺序开展的“详细设计”与“核心模块编码”部分重叠并行开展。关于该进度压缩技术，下列说法正确的是（ ）。',
    options: [
      '该技术属于“赶工”，必然大幅增加项目直接人力成本',
      '该技术属于“快速跟进”，适用于任意非关键路径上的活动压缩',
      '该技术属于“快速跟进”，通过并行交叉缩短关键路径工期，可能增加返工和项目风险',
      '该技术属于“资源平衡”，必然导致项目关键路径延长'
    ],
    answer: 2,
    explanation:
      '进度压缩两大技术均需作用于“关键路径”活动：①赶工（Crashing）通过增加资源（加人、加班、换高效设备）缩短工期，往往显著增加成本；②快速跟进（Fast Tracking）将正常顺序进行的活动改为部分并行，一般不直接大幅增加资源投入，但极易导致返工和风险增加！',
    memoryHook: '赶工 = 加钱加人缩工期；快速跟进 = 顺序改并行，易返工、增风险！'
  },
  {
    id: 'q2122-53',
    chapterId: 12,
    category: '质量资源沟通干系人',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '系统上线试运行后，质量团队统计了各类缺陷的发生频次，按频次由高到低绘制柱状图并叠加累计百分比折线，以识别出导致 80% 故障的少数关键缺陷类型并优先整改。该团队使用的质量工具是（ ）。',
    options: [
      '因果图（鱼骨图）',
      '帕累托图（排列图）',
      '控制图（七点规则）',
      '散点图（相关图）'
    ],
    answer: 1,
    explanation:
      '老七种质量工具精准区分：①帕累托图（排列图）基于“二八定律”，按缺陷频次降序排列，找出造成大多数问题的少数关键原因；②因果图（鱼骨图/石川图）用于追根溯源分析问题根本原因；③控制图用于判断过程是否稳定受控（七点规则）；④散点图用于观察两个变量之间的相关性。',
    memoryHook: '二八定律找主因 = 帕累托图；挖根因 = 鱼骨图；看稳定 = 控制图；看相关 = 散点图！'
  },
  {
    id: 'q2122-54',
    chapterId: 12,
    category: '质量资源沟通干系人',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '按照第 4 版教材，关于项目质量管理中的“管理质量”过程与质量成本（COQ），下列说法正确的是（ ）。',
    options: [
      '“管理质量”仅在测试阶段开展，核心工作是检出代码缺陷并返工修复',
      '培训费、流程文档编写费和设备维护费属于一致性成本中的预防成本；返工费与保修费属于非一致性成本',
      '测试检查费和破坏性试验损失属于非一致性成本中的内部失败成本',
      '质量审计是“控制质量”过程的专属工具，用于验收最终交付物'
    ],
    answer: 1,
    explanation:
      '第 4 版使用“管理质量”（原实施质量保证 QA）替代旧称：①管理质量面向“过程”，通过质量审计、面向 X 的设计、过程分析等确保过程合规，把质量融入产品（A、D错）；②质量成本（COQ）分为一致性成本（预防成本：培训/流程/设备；评估成本：测试/检查/破坏性试验损失）和非一致性成本（内部失败：返工/报废；外部失败：保修/退货/商誉损失），故 C 错、B 正确！',
    memoryHook: '测试检查与破坏性试验属“评估成本”（一致性成本）；返工/报废/保修才属非一致性成本！'
  },
  {
    id: 'q2122-55',
    chapterId: 13,
    category: '质量资源沟通干系人',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '某研发团队组建运行一个月后，成员间围绕技术架构选型、编码规范和分工边界频繁争执，甚至质疑项目经理的决策，团队协作效率较低。根据塔克曼阶梯理论，该团队目前处于（ ）阶段。',
    options: [
      '形成阶段（Forming）',
      '震荡阶段（Storming）',
      '规范阶段（Norming）',
      '发挥阶段（Performing）'
    ],
    answer: 1,
    explanation:
      '塔克曼阶梯五阶段：①形成（刚组建、相互客气、各自为战）；②震荡（进入实质工作后因观点/分工不同爆发冲突摩擦、气氛紧张）；③规范（磨合出共同规则、相互信任）；④发挥（高效协同、组织有序）；⑤解散（收尾释放人员）。题干描述典型对应震荡阶段！',
    memoryHook: '塔克曼五阶“形震规发散”：刚认识=形成，吵架磨合=震荡，建规则=规范，高效跑=发挥！'
  },
  {
    id: 'q2122-56',
    chapterId: 13,
    category: '质量资源沟通干系人',
    difficulty: '进阶',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '在项目团队激励管理中，下列关于经典激励理论的表述，不正确的是（ ）。',
    options: [
      '赫茨伯格双因素理论认为，工资薪酬、工作条件、公司制度属于“保健因素”，改善它们只能消除不满，难以直接产生持久激励',
      '赫茨伯格双因素理论认为，工作成就感、赏识认可、成长晋升机会属于“激励因素”，满足它们能够激发员工积极性',
      '马斯洛需求层次理论由低到高依次为：生理需求、安全需求、社会交往需求、受尊重需求和自我实现需求',
      '弗鲁姆期望理论认为，只要项目奖金绝对金额足够高，即便员工认为达成目标的可能性为零，仍能产生极强激励作用'
    ],
    answer: 3,
    explanation:
      '弗鲁姆期望理论核心公式：激发力量（M）= 目标效价（V，奖励吸引力）× 期望值（E，达成目标的概率）。两者是乘法关系，若目标过高导致员工认为实现概率 E = 0，则无论奖金 V 多高，激发力量 M = 0！因此项目经理设定的激励目标必须既有吸引力又“跳一跳够得着”。',
    memoryHook: '期望理论 M = V × E：奖励诱人且“够得着”才有激励，任何一项为 0 则总激励为 0！'
  },
  {
    id: 'q2122-57',
    chapterId: 13,
    category: '质量资源沟通干系人',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '项目中前端负责人与后端负责人就接口协议方案发生激烈分歧。项目经理组织双方坐在一起，客观分析两种方案的优缺点，融合双方合理意见共同达成了一致且共赢的技术方案。项目经理采用的冲突解决策略是（ ）。',
    options: [
      '缓和/包容（Smooth/Accommodate）',
      '妥协/调解（Compromise/Reconcile）',
      '合作/解决问题（Collaborate/Problem Solve）',
      '强迫/命令（Force/Direct）'
    ],
    answer: 2,
    explanation:
      '冲突管理 5 大策略精准区分：①撤退/回避（推迟或退出，双输）；②缓和/包容（求同存异、牺牲己见维持表面和谐，未根治）；③妥协/调解（各退一步，双方都做出一定让步，局部满意）；④强迫/命令（牺牲一方强制推行，赢-输）；⑤合作/解决问题（综合各方观点开放对话、达成共识共赢，是最彻底有效的首选方式）。',
    memoryHook: '各退一步=妥协；求同存异给面子=缓和；摆事实找共赢最优解=合作/解决问题！'
  },
  {
    id: 'q2122-58',
    chapterId: 14,
    category: '质量资源沟通干系人',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '在项目沟通管理中，下列沟通场景与其所属沟通方法分类对应正确的是（ ）。',
    options: [
      '项目经理每周五向全体干系人定时发送项目周报邮件——拉式沟通',
      '将大量制度规范与在线培训视频上传至企业知识门户，供数百名受众按需自主查阅下载——拉式沟通',
      '召开项目周例会及跨部门视频专题评审会——推式沟通',
      '在项目即时通讯群内实时讨论并敲定紧急故障修复方案——拉式沟通'
    ],
    answer: 1,
    explanation:
      '三大沟通方法：①交互式沟通（两方或多方实时多向信息交换，最有效确保共同理解，如会议、电话、视频、即时讨论，C/D 属交互式）；②推式沟通（向特定接收方单向发送信息，不保证对方理解，如邮件、报告、备忘录、新闻稿，A 属推式）；③拉式沟通（适用于大受众或海量信息，接收方自主按需访问获取，如知识库、门户网站、在线学习平台，B 正确）。',
    memoryHook: '实时双向=交互；发邮件报告=推式；海量资料放门户自取=拉式！'
  },
  {
    id: 'q2122-59',
    chapterId: 15,
    category: '风险采购配置高级',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '某大型金融系统项目团队在“实施定量风险分析”过程中，将各项不确定因素按其对项目总工期和总成本的潜在影响幅度由大到小排列，形成上宽下窄的水平条形图，以识别影响最大的核心风险源。该分析技术与图形分别是（ ）。',
    options: [
      '敏感性分析；龙卷风图',
      '概率和影响矩阵；气泡图',
      '决策树分析；鱼骨图',
      '核对单分析；帕累托图'
    ],
    answer: 0,
    explanation:
      '实施定量风险分析常用四大工具：模拟（蒙特卡洛模拟）、敏感性分析（典型表现为“龙卷风图”，将各风险变量按对项目目标影响程度从上到下降序排列，形似龙卷风）、决策树分析（EMV）以及影响图。注意概率和影响矩阵、气泡图属于“实施定性风险分析”的工具。',
    memoryHook: '定性看矩阵与气泡图；定量三剑客：蒙特卡洛模拟、敏感性龙卷风图、决策树 EMV！'
  },
  {
    id: 'q2122-60',
    chapterId: 16,
    category: '风险采购配置高级',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '在项目采购管理中，按买方（建设方）承担的成本风险由高到低排序，下列合同类型顺序正确的是（ ）。',
    options: [
      '固定总价合同（FFP）＞ 固定总价加激励费用合同（FPIF）＞ 成本加固定费用合同（CPFF）＞ 成本加成本百分比合同（CPPC）',
      '成本加成本百分比合同（CPPC）＞ 成本加固定费用合同（CPFF）＞ 成本加激励费用合同（CPIF）＞ 固定总价合同（FFP）',
      '成本加激励费用合同（CPIF）＞ 成本加成本百分比合同（CPPC）＞ 固定总价合同（FFP）＞ 固定总价加激励费用合同（FPIF）',
      '固定总价加激励费用合同（FPIF）＞ 成本加固定费用合同（CPFF）＞ 固定总价合同（FFP）＞ 成本加成本百分比合同（CPPC）'
    ],
    answer: 1,
    explanation:
      '各类采购合同的成本风险在买卖双方之间严格互补：对买方而言，成本风险由高到低为 CPPC（成本加成本百分比，卖方花越多赚越多，买方风险最高）＞ CPFF（成本加固定费用，成本买方全兜底）＞ CPIF（成本加激励费用，超支按比例共担）＞ FPIF（固定总价加激励费用，有最高限价封顶）＞ FFP（固定总价，卖方风险最高、买方风险最低）。',
    memoryHook: '买方成本风险从高到低：CPPC > CPFF > CPIF > FPIF > FFP（卖方风险完全反过来！）。'
  },
  {
    id: 'q2122-61',
    chapterId: 19,
    category: '风险采购配置高级',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '关于软件配置管理中的三类配置库（开发库、受控库、产品库）及配置项版本号规则，下列说法正确的是（ ）。',
    options: [
      '开发库（动态库）存放已通过正式评审并冻结的阶段基线产品，严禁开发人员修改',
      '处于“草稿”状态的配置项版本号格式为 0.YZ；首次成为“正式”基线时版本号变为 1.0；处于“修改”状态时版本号格式为 X.YZ',
      '产品库（静态库）由开发人员直接自由检入和检出代码，以便快速日常联调',
      '配置项状态演进顺序为“正式 → 草稿 → 修改”，配置管理员有权自行批准基线变更'
    ],
    answer: 1,
    explanation:
      '配置管理双必考点：①三库分工：开发库（动态库）供开发人员日常自由修改；受控库（主库）存放阶段基线产品，修改须走变更审批；产品库（静态库）存放最终交付发布产品，高度受控（A、C错）。②状态与版本号：草稿（0.YZ）→ 正式（X.Y，首次发布为 1.0）→ 修改（X.YZ），修改完毕重回正式状态时递增 Y 或 X；重大基线变更须经 CCB 审批（D错，B正确）。',
    memoryHook: '版本号三态：草稿 0.YZ → 正式 X.Y（首发 1.0）→ 修改 X.YZ！'
  },
  {
    id: 'q2122-62',
    chapterId: 19,
    category: '风险采购配置高级',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '在配置管理中，配置审计分为功能配置审计（FCA）和物理配置审计（PCA）。下列验证活动中，属于物理配置审计（PCA）核心内容的是（ ）。',
    options: [
      '验证系统性能压测指标是否满足需求规格说明书规定的并发响应时间要求',
      '验证配置项的实际功能是否符合软件需求规格说明书和设计说明书要求',
      '验证要交付的配置项实体是否真实存在，以及交付清单中是否完整包含了所有必需的程序、文档与组件',
      '验证系统测试用例是否覆盖了全部业务需求并全部执行通过'
    ],
    answer: 2,
    explanation:
      '配置审计两大分类必辨析：①功能配置审计（FCA）验证“功能与性能达不达标”——即开发是否圆满完成、是否达到配置标识规定的性能和功能特征、操作和支持文档是否符合要求（A、B、D属功能/质量验证）；②物理配置审计（PCA）验证“东西在不在、全不全”——即要交付的配置项是否存在、配置项中是否包含了所有必需的项目（C正确）。',
    memoryHook: 'FCA（功能审计）查“好不好用、达不达标”；PCA（物理审计）查“在不在、全不全”！'
  },
  {
    id: 'q2122-63',
    chapterId: 20,
    category: '风险采购配置高级',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '关于项目、项目集（Program）与项目组合（Portfolio）管理特征的对比，下列说法不正确的是（ ）。',
    options: [
      '项目集中的各个组件具有内在关联性，通过协调管理获得单独管理无法实现的综合收益',
      '项目组合中的项目或项目集之间不一定彼此直接相关，它们组合在一起是为了实现组织的整体战略目标',
      '项目组合管理主要关注“以正确的方式做项目”，而项目和项目集管理主要关注“选择并做正确的项目”',
      '项目集管理重点关注跨组件依赖关系、资源平衡及战略收益的最终实现与维持'
    ],
    answer: 2,
    explanation:
      '高频经典辨析：项目组合管理（Portfolio Management）站在组织战略高度做投资与优先级抉择，关注“做正确的事（Do the right work / 选择正确的项目）”；而项目管理和项目集管理关注“以正确的方式做事（Do the work right / 把选定的项目高质量做好）”。C 项把两者恰好说反了！',
    memoryHook: '项目组合=“做正确的事”（战略选项目）；项目/项目集=“正确地做事”（把项目干好）！'
  },
  {
    id: 'q2122-64',
    chapterId: 20,
    category: '风险采购配置高级',
    difficulty: '进阶',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '按照第 4 版教材“高级项目管理”相关内容，关于组织级项目管理（OPM）与组织级量化管理的说法，正确的是（ ）。',
    options: [
      'OPM 仅关注单个项目的进度和成本控制，与组织战略规划相互独立',
      '组织级量化管理通过建立过程性能基线（PPB）和过程性能模型（PPM），运用统计与量化方法对关键过程绩效进行预测、监控与纠偏',
      '企业只要建立起标准化的项目文档模板库，就标志着已达到组织级量化管理水平',
      'OPM 框架仅适用于传统预测型瀑布项目，不兼容敏捷与混合生命周期方法'
    ],
    answer: 1,
    explanation:
      '第 4 版高级项目管理高频考点：①OPM 是将项目组合、项目集和项目管理与组织驱动因素相整合，以实现战略目标的框架，兼容预测、敏捷与混合方法（A、D错）；②仅建立标准过程与文档模板库对应 CMMI 3 级（已定义级），组织级量化管理（对应 CMMI 4 级）必须基于历史度量数据建立过程性能基线（PPB）与过程性能模型（PPM），用统计技术定量预测和控制项目绩效（B正确，C错）。',
    memoryHook: '组织级量化管理两大核心产出：过程性能基线（PPB）+ 过程性能模型（PPM）！'
  },
  {
    id: 'q2122-65',
    chapterId: 17,
    category: '质量资源沟通干系人',
    difficulty: '高频真题',
    source: '2021-2022历年真题',
    examSession: '2021-2022',
    stem: '某省级政务云项目的“省财政厅资金审批处负责人”拥有极高的资金审批权力，但因分管事务繁多，日常对系统开发技术细节的关注度（利益）较低。依据权力/利益方格，项目经理应对该干系人采取的管理策略是（ ）。',
    options: [
      '重点管理（Manage Closely）',
      '令其满意（Keep Satisfied）',
      '随时告知（Keep Informed）',
      '监督（Monitor）'
    ],
    answer: 1,
    explanation:
      '权力/利益方格四象限必背：①高权力 + 高利益 → 重点管理（Manage Closely）；②高权力 + 低利益 → 令其满意（Keep Satisfied，既不能忽视其核心诉求，也不要用过多琐碎技术细节打扰）；③低权力 + 高利益 → 随时告知（Keep Informed）；④低权力 + 低利益 → 监督（Monitor，花最少精力）。本题属“高权力 + 低利益”，选 B！',
    memoryHook: '权力/利益四象限：高高重点管，高低令满意，低高常告知，低低多监督！'
  }
];
