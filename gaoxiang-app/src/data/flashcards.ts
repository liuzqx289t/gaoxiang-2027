import type { FlashcardItem } from '../types';

/**
 * 高项通关宝 2027 · 精校版高频记忆闪卡（共 92 张）
 * - 全部绑定准确章节号 `chapterIds`，默认只展示已学章节内容
 * - 全部标注真实来源出处 `source`（严禁编造假年份）
 * - 仅保留最高频、最易混、考场必拿分的精华考点，剔除低效冗余卡片
 */
export const FLASHCARDS: FlashcardItem[] = [
  // ========== 一、基础与标准：第1–5章精华必背 (12张) ==========
  {
    id: 'fc-base-1',
    chapterIds: [1],
    category: '基础与标准',
    front: '香农信息定义 & 信息质量 7 大属性',
    subFront: '第1章 · 高频概念',
    back: '香农：信息是用来消除随机不确定性的东西（衡量指标=熵）。\n\n7大属性：精确性、完整性、可靠性、及时性、经济性、可验证性、安全性。',
    tip: '漏填字段=缺完整性；过时报表=缺及时性；获取成本高于收益=缺经济性。',
    source: '第4版官方教材·第1章第1节'
  },
  {
    id: 'fc-base-2',
    chapterIds: [1],
    category: '基础与标准',
    front: '国家信息化体系六要素定位（龙头/核心/根本保障）',
    subFront: '第1章 · 必考定位',
    back: '• 信息技术应用：【龙头】/主阵地\n• 信息资源：【核心任务】\n• 信息网络：【基础设施】\n• 信息技术和产业：【基础】\n• 信息化人才：【成功之本】\n• 政策法规与标准规范：【根本保障】',
    tip: '最常考“龙头=应用”“根本保障=法规标准”“成功之本=人才”。',
    source: '历年高频真题同源（第4版教材第1章）'
  },
  {
    id: 'fc-base-3',
    chapterIds: [1],
    category: '基础与标准',
    front: '新基建三大类（信融创）',
    subFront: '第1章 · 高频分类',
    back: '1. 信息基础设施：5G、物联网、工业互联网、AI、云计算、区块链、算力中心\n2. 融合基础设施：智能交通、智慧高速、智慧能源、无人港口\n3. 创新基础设施：重大科技设施、国家实验室、科教设施',
    tip: '纯算力通信找“信息”，传统基建+智慧找“融合”，科研公益找“创新”。',
    source: '历年高频真题同源（第4版教材第1章）'
  },
  {
    id: 'fc-base-4',
    chapterIds: [1],
    category: '基础与标准',
    front: '数字中国建设“2522”整体框架',
    subFront: '第1章 · 第4版新政高频',
    back: '• 第1个“2”两大基础：数字基础设施 + 数据资源体系\n• “5”五位一体融合：经济、政治、文化、社会、生态文明\n• 第2个“2”两大能力：数字技术创新体系 + 数字安全屏障\n• 第3个“2”两个环境：国内公平规范治理 + 国际开放共赢合作',
    source: '《数字中国建设整体布局规划》（第4版教材第1章）'
  },
  {
    id: 'fc-base-5',
    chapterIds: [1],
    category: '基础与标准',
    front: '数字经济“四化” & 数字化转型本质',
    subFront: '第1章 · 高频辨析',
    back: '四化：数字产业化（ICT产业本身，基础）+ 产业数字化（传统行业升级，主阵地）+ 数字化治理 + 数据价值化（资源→资产→资本）。\n\n信息化≠数字化转型：后者核心是业务重构与价值创新。',
    source: '历年高频真题同源（第4版教材第1章）'
  },
  {
    id: 'fc-base-6',
    chapterIds: [2],
    category: '基础与标准',
    front: 'OSI 七层模型必考层 & TCP vs UDP',
    subFront: '第2章 · 高频网络',
    back: '下到上：物理 → 数据链路(二层交换机) → 网络(三层路由器/IP) → 传输(TCP/UDP) → 会话 → 表示 → 应用(HTTP 80 / HTTPS 443)。\n\nTCP：面向连接、可靠；UDP：无连接、快但不可靠。',
    tip: '必记：二层交换机、三层路由器。',
    source: '历年高频真题同源（第4版教材第2章）'
  },
  {
    id: 'fc-base-7',
    chapterIds: [2],
    category: '基础与标准',
    front: '物联网三层架构 & 云计算 IaaS/PaaS/SaaS',
    subFront: '第2章 · 高频架构',
    back: '物联网：感知层(传感器/RFID/二维码) → 网络层(5G/NB-IoT) → 应用层。\n\n云计算：IaaS(租服务器=买地基) / PaaS(租开发运行环境=租厨房) / SaaS(直接用浏览器软件=餐厅点菜)。',
    source: '历年高频真题同源（第4版教材第2章）'
  },
  {
    id: 'fc-base-8',
    chapterIds: [2],
    category: '基础与标准',
    front: '大数据 5V 特征 & 区块链核心特征',
    subFront: '第2章 · 高频陷阱',
    back: '大数据 5V：Volume(体量大)、Velocity(速度快)、Variety(类型多)、Value(【价值密度低】！)、Veracity(真实性)。\n\n区块链：多中心化、时序数据、智能合约、不可篡改、开放共识。政务/企业最常用【联盟链】。',
    tip: '陷阱：大数据不是“价值高”，而是“价值密度低”。',
    source: '历年高频真题同源（第4版教材第2章）'
  },
  {
    id: 'fc-base-9',
    chapterIds: [3],
    category: '基础与标准',
    front: 'IT 治理 vs IT 管理 & IT 审计 4 阶段',
    subFront: '第3章 · 高频辨析',
    back: 'IT 治理：主体=董事会/高层，活动=【评估、指导、监督 (EDM)】。\nIT 管理：主体=管理层/PM，活动=【计划、构建、运行、监控 (PBRM)】。\n\nIT 审计：准备 → 实施 → 终结 → 后续审计（强调独立性）。',
    source: '历年高频真题同源（第4版教材第3章）'
  },
  {
    id: 'fc-base-10',
    chapterIds: [4],
    category: '基础与标准',
    front: 'DCMM 五级成熟度（必背第3级名称！）',
    subFront: '第4章 · 超高频国标',
    back: 'GB/T 36073（管数据），口诀“初受稳量优”：\n1 初始级 → 2 受管理级 → 3 【稳健级】★（数据作组织级资产、统一标准） → 4 量化管理级 → 5 优化级。\n\n8 大能力域：战略、治理、架构、应用、安全、质量、标准、生存周期。',
    tip: '等保2.0三级原则上【每年】测评一次！',
    source: 'GB/T 36073《DCMM》标准（第4版教材第4章）'
  },
  {
    id: 'fc-base-11',
    chapterIds: [5],
    category: '基础与标准',
    front: 'CMMI 五级成熟度 & ITSS 四要素',
    subFront: '第5章 · 高频辨析',
    back: 'CMMI（管软件工程过程），阶段式5级“初管定量优”：\n1 初始 → 2 已管理 → 3 【已定义级】★（组织标准过程） → 4 量化管理 → 5 优化。\n\nITSS（IT运维服务）四要素 PPTR：【人员、过程、技术、资源】（口诀：人过技资）。',
    tip: '超级陷阱：DCMM 3级叫“稳健级”，CMMI 3级叫“已定义级”！',
    source: 'GB/T 28827《ITSS》与CMMI（第4版教材第5章）'
  },
  {
    id: 'fc-base-12',
    chapterIds: [5],
    category: '基础与标准',
    front: '容灾 RPO vs RTO & 黑盒 vs 白盒测试',
    subFront: '第5章 · 高频对比',
    back: '• RPO（恢复点目标，向左看）：容忍【丢失多少数据】\n• RTO（恢复时间目标，向右看）：中断后【多久恢复运行】\n\n• 黑盒测试：看功能输入输出（等价类、边界值、因果图）\n• 白盒测试：看内部代码路径（语句、判定、条件覆盖）',
    source: '历年高频真题同源（第4版教材第5章）'
  },

  // ========== 二、核心辨析与ITTO (20张 · 覆盖第6–23章) ==========
  {
    id: 'fc-core-1',
    chapterIds: [6, 20],
    category: '核心辨析与ITTO',
    front: '项目 vs 项目集 vs 项目组合核心差异',
    subFront: '第6/20章 · 必考辨析',
    back: '• 项目：单个独特交付物，管范围/进度/成本。\n• 项目集：子项目【必须相互关联】，协调管理获得【协同效益】。\n• 项目组合：【可毫无关联】，聚焦【战略对齐与资源优先级排序】。',
    source: '历年高频真题同源（第4版教材第6/20章）'
  },
  {
    id: 'fc-core-2',
    chapterIds: [6],
    category: '核心辨析与ITTO',
    front: '5 种组织结构 PM 权力顺序 & PMO 三型',
    subFront: '第6章 · 年年必考',
    back: 'PM 权力从低到高：\n职能型(联络员/协调员) < 弱矩阵 < 平衡矩阵 < 强矩阵(全职PM) < 项目型(最高权力)。\n\nPMO 三型：支持型(顾问/模板，控低) → 控制型(合规/审计，控中) → 指令型(直接管项目，控高)。',
    source: '历年高频真题同源（第4版教材第6章）'
  },
  {
    id: 'fc-core-3',
    chapterIds: [6],
    category: '核心辨析与ITTO',
    front: '第4版 12 项项目管理原则核心关键词',
    subFront: '第6章 · 第4版灵魂',
    back: '1.管家(责任尊重) 2.团队(协作) 3.干系人(有效参与) 4.聚焦价值 5.系统思考 6.领导力 7.裁剪 8.质量(融入过程) 9.驾驭复杂性 10.优化风险应对 11.拥抱适应性与韧性 12.为实现预期未来状态而驱动变革。',
    tip: '适应性=应对变化能力；韧性=吸收冲击并快速恢复能力。',
    source: '第4版官方教材·第6章第4节'
  },
  {
    id: 'fc-core-4',
    chapterIds: [7],
    category: '核心辨析与ITTO',
    front: '可行性研究三阶段 & 承建方立项核心',
    subFront: '第7章 · 高频基础',
    back: '建设方顺序：项目建议书 → 机会可研(±30%) → 初步可研 → 详细可研(不可省略！) → 第三方项目评估 → 审批。\n\n五维论证：经济、技术、运行环境、社会效益、其他。',
    source: '第4版官方教材·第7章'
  },
  {
    id: 'fc-core-5',
    chapterIds: [8],
    category: '核心辨析与ITTO',
    front: '工作绩效数据 / 信息 / 报告分别出自哪里？',
    subFront: '第8章 · 历年必考',
    back: '• 工作绩效数据 (Data)：【指导与管理项目工作】（执行）\n• 工作绩效信息 (Info)：除监控项目工作外的【各领域监控过程】\n• 工作绩效报告 (Report)：唯一出自【监控项目工作】（监控）！',
    source: '历年高频真题同源（第4版教材第8章）'
  },
  {
    id: 'fc-core-6',
    chapterIds: [8, 19],
    category: '核心辨析与ITTO',
    front: '整体变更控制 8 步黄金流程',
    subFront: '第8/19章 · 三科王炸',
    back: '1.书面提出变更请求 → 2.初审并全面评估影响 → 3.提交 CCB 审批（动基准必报！） → 4.记入变更日志（批/否都记） → 5.更新基准与计划并通知干系人 → 6.执行变更 → 7.测试验证 → 8.归档经验教训。',
    tip: '案例找错铁律：严禁口头变更、严禁跳过评估、严禁PM越权改基准。',
    source: '历年高频真题同源（第4版教材第8章）'
  },
  {
    id: 'fc-core-7',
    chapterIds: [8],
    category: '核心辨析与ITTO',
    front: '变更请求的三大类型辨析',
    subFront: '第8章 · 高频辨析',
    back: '1. 纠正措施：当前已偏离，把未来绩效重新拉回一致\n2. 预防措施：尚未偏离，提前防患于未然\n3. 缺陷补救：针对【已产出且不合格】的可交付成果返工修复',
    tip: '测试发现计算 Bug 并修改代码 = 缺陷补救！',
    source: '历年高频真题同源（第4版教材第8章）'
  },
  {
    id: 'fc-core-8',
    chapterIds: [9],
    category: '核心辨析与ITTO',
    front: '范围基准三件套 & WBS 两大核心原则',
    subFront: '第9章 · 必考基准',
    back: '范围基准 = 1.项目范围说明书（含除外责任） + 2.WBS + 3.WBS词典。\n\nWBS 原则：100% 原则（不重不漏）、8/80 小时原则、面向可交付成果、层级一般 4–6 层。',
    source: '历年高频真题同源（第4版教材第9章）'
  },
  {
    id: 'fc-core-9',
    chapterIds: [9, 12],
    category: '核心辨析与ITTO',
    front: '控制质量 vs 确认范围（顺序 + 输出）',
    subFront: '第9/12章 · 年年必考',
    back: '1. 【控制质量】在先：内部团队查“正确性”，输出《核实的可交付成果》\n2. 【确认范围】在后：外部客户查“可接受性”并签字，输出《验收的可交付成果》',
    tip: '绝对不能跳过测试直接叫客户验收！',
    source: '历年高频真题同源（第4版教材第9/12章）'
  },
  {
    id: 'fc-core-10',
    chapterIds: [10],
    category: '核心辨析与ITTO',
    front: '资源平衡 vs 资源平滑核心区别',
    subFront: '第10章 · 必考对比',
    back: '• 资源平衡：为解决资源过度分配，【往往改变关键路径并延长总工期】。\n• 资源平滑：只在活动总/自由时差内微调，【绝不改变关键路径和总工期】。',
    source: '历年高频真题同源（第4版教材第10章）'
  },
  {
    id: 'fc-core-11',
    chapterIds: [10],
    category: '核心辨析与ITTO',
    front: '赶工 vs 快速跟进（进度压缩双法）',
    subFront: '第10章 · 计算+案例必考',
    back: '• 赶工：增加资源压缩关键路径，【增加成本】（加班/加骨干）\n• 快速跟进：原串行活动改为并行交叉，【增加风险与返工】',
    tip: '注意：只对【关键路径】活动压缩有效！',
    source: '历年高频真题同源（第4版教材第10章）'
  },
  {
    id: 'fc-core-12',
    chapterIds: [11],
    category: '核心辨析与ITTO',
    front: '成本基准（BAC）vs 项目总预算',
    subFront: '第11章 · 必考红线',
    back: '• 成本基准 (BAC) = 活动估算 + 应急储备（已知-未知风险，【PM可动用】）\n• 项目总预算 = 成本基准 + 管理储备（未知-未知风险，【PM无权擅自动用，需高层审批】）',
    tip: '算 EVM 的 BAC 时务必剔除管理储备！',
    source: '历年高频真题同源（第4版教材第11章）'
  },
  {
    id: 'fc-core-13',
    chapterIds: [12],
    category: '核心辨析与ITTO',
    front: '质量 vs 等级 & 质量成本（COQ）四类',
    subFront: '第12章 · 高频必考',
    back: '低等级（功能少）可接受，低质量（缺陷多）不可接受。\n\nCOQ：\n• 一致性成本 = 预防（培训/流程）+ 评估（测试/检查）\n• 非一致性成本 = 内部失败（返工/报废）+ 外部失败（保修/索赔/商誉损失）',
    source: '历年高频真题同源（第4版教材第12章）'
  },
  {
    id: 'fc-core-14',
    chapterIds: [13],
    category: '核心辨析与ITTO',
    front: 'RACI 铁律、塔克曼五阶段 & 控制资源',
    subFront: '第13章 · 高频陷阱',
    back: '• RACI：每个活动【有且仅有一个 A（终责人）】。\n• 塔克曼：形成 → 震荡 → 规范 → 成熟 → 解散（进新人易退回震荡期）。\n• 【控制资源只管实物资源，不管人！】“管理团队”属【执行】过程组。',
    source: '历年高频真题同源（第4版教材第13章）'
  },
  {
    id: 'fc-core-15',
    chapterIds: [15],
    category: '核心辨析与ITTO',
    front: '风险应对：威胁 5 策略 vs 机会 5 策略',
    subFront: '第15章 · 历年必考',
    back: '• 威胁（负面）：规避、转移（买保险/固定总价）、减轻、接受、上报\n• 机会（正面）：开拓、分享（合资）、提高、接受、上报',
    tip: '遇到“未曾识别的未知风险”采取的临时对策叫【权变措施】。',
    source: '历年高频真题同源（第4版教材第15章）'
  },
  {
    id: 'fc-core-16',
    chapterIds: [16],
    category: '核心辨析与ITTO',
    front: '三大合同风险分配 & RFI / RFQ / RFP',
    subFront: '第16章 · 必考辨析',
    back: '• 固定总价 FFP：【卖方】风险最大（范围明确）\n• 工料合同 T&M：双方共担（需设总价上限）\n• 成本补偿 CPFF/CPIF：【买方】风险最大（探索型项目）\n\nRFI(信息调研) / RFQ(重报价) / RFP(重方案)。',
    source: '历年高频真题同源（第4版教材第16章）'
  },
  {
    id: 'fc-core-17',
    chapterIds: [17],
    category: '核心辨析与ITTO',
    front: '权力/利益方格四象限管理策略',
    subFront: '第17章 · 历年必考',
    back: '• 高权 + 高利：【重点管理】\n• 高权 + 低利：【令其满意】\n• 低权 + 高利：【随时告知】\n• 低权 + 低利：【监督】（最少精力）',
    source: '历年高频真题同源（第4版教材第17章）'
  },
  {
    id: 'fc-core-18',
    chapterIds: [19],
    category: '核心辨析与ITTO',
    front: '三大配置库权限、版本号规则 & FCA/PCA',
    subFront: '第19章 · 必考全套',
    back: '开发库(自由改) → 受控库(存基线，CMO严控) → 产品库(只读交付)。\n版本号：草稿 0.YZ → 正式 X.Y → 修改中 X.YZ。\n\nFCA(功能配置审计)：查功能性能达标；\nPCA(物理配置审计)：查文档源码清单齐全。',
    source: '历年高频真题同源（第4版教材第19章）'
  },
  {
    id: 'fc-core-19',
    chapterIds: [22],
    category: '核心辨析与ITTO',
    front: '平衡计分卡（BSC）四维度与因果链',
    subFront: '第22章 · 常考核心',
    back: '口诀：“财客内学”\n因果链（自下而上）：学习与成长（员工/系统）→ 内部业务流程（效率/缺陷率）→ 客户（满意度/份额）→ 财务（利润/ROI）。',
    source: '历年高频真题同源（第4版教材第22章）'
  },
  {
    id: 'fc-core-20',
    chapterIds: [23],
    category: '核心辨析与ITTO',
    front: 'BPR vs BPI & 知识管理 SECI 模型',
    subFront: '第23章 · 常考核心',
    back: 'BPR（流程重组）：根本性推翻重设计、高风险；BPI（流程改进）：渐进优化。\nESIA 顺序：清除 → 简化 → 整合 → 自动化。\n\nSECI“潜外汇内”：社会化(隐→隐) / 外化(隐→显) / 组合化(显→显) / 内化(显→隐)。',
    source: '历年高频真题同源（第4版教材第23章）'
  },

  // ========== 三、49过程速记口诀 (10张 · 对应第8–17章) ==========
  { id: 'fc-p-1', chapterIds: [8], category: '49过程口诀', front: '项目整合管理（7个过程）', back: '口诀：章程计划指管监，变更收尾记心间。\n\n制定项目章程(启) → 制订项目管理计划(规) → 指导与管理项目工作(执) → 管理项目知识(执) → 监控项目工作(监) → 实施整体变更控制(监) → 结束项目或阶段(收)', source: '第4版官方教材·第8章' },
  { id: 'fc-p-2', chapterIds: [9], category: '49过程口诀', front: '项目范围管理（6个过程）', back: '口诀：规收定创，认控范围。\n\n规划范围管理(规) → 收集需求(规) → 定义范围(规) → 创建WBS(规) → 确认范围(监) → 控制范围(监)', source: '第4版官方教材·第9章' },
  { id: 'fc-p-3', chapterIds: [10], category: '49过程口诀', front: '项目进度管理（6个过程）', back: '口诀：规定义排估，制计控进度。\n\n规划进度管理(规) → 定义活动(规) → 排列活动顺序(规) → 估算活动持续时间(规) → 制订进度计划(规) → 控制进度(监)', source: '第4版官方教材·第10章' },
  { id: 'fc-p-4', chapterIds: [11], category: '49过程口诀', front: '项目成本管理（4个过程）', back: '口诀：规估预控，成本有数。\n\n规划成本管理(规) → 估算成本(规) → 制定预算(规) → 控制成本(监)', source: '第4版官方教材·第11章' },
  { id: 'fc-p-5', chapterIds: [12], category: '49过程口诀', front: '项目质量管理（3个过程）', back: '口诀：规管控，质量通。\n\n规划质量管理(规) → 管理质量(执) → 控制质量(监)', source: '第4版官方教材·第12章' },
  { id: 'fc-p-6', chapterIds: [13], category: '49过程口诀', front: '项目资源管理（6个过程）', back: '口诀：规估获，建管控资源。\n\n规划资源管理(规) → 估算活动资源(规) → 获取资源(执) → 建设团队(执) → 管理团队(执) → 控制资源(监，仅限实物！)', source: '第4版官方教材·第13章' },
  { id: 'fc-p-7', chapterIds: [14], category: '49过程口诀', front: '项目沟通管理（3个过程）', back: '口诀：规管监，通沟通。\n\n规划沟通管理(规) → 管理沟通(执) → 监督沟通(监)', source: '第4版官方教材·第14章' },
  { id: 'fc-p-8', chapterIds: [15], category: '49过程口诀', front: '项目风险管理（7个过程）', back: '口诀：规识定定，规实监风险。\n\n规划风险管理(规) → 识别风险(规) → 实施定性风险分析(规) → 实施定量风险分析(规) → 规划风险应对(规) → 实施风险应对(执) → 监督风险(监)', source: '第4版官方教材·第15章' },
  { id: 'fc-p-9', chapterIds: [16], category: '49过程口诀', front: '项目采购管理（3个过程）', back: '口诀：规实控，采购清。\n\n规划采购管理(规) → 实施采购(执) → 控制采购(监，含采购关闭)', source: '第4版官方教材·第16章' },
  { id: 'fc-p-10', chapterIds: [17], category: '49过程口诀', front: '项目干系人管理（4个过程）', back: '口诀：识规管监，系人安。\n\n识别干系人(启) → 规划干系人参与(规) → 管理干系人参与(执) → 监督干系人参与(监)', source: '第4版官方教材·第17章' },

  // ========== 四、八大绩效域高频背诵 (10张 · 第18章) ==========
  { id: 'fc-pd-1', chapterIds: [18], category: '八大绩效域', front: '八大项目绩效域总口诀 & 49过程总数', back: '八大绩效域：“干团开规，工交度不”\n1.干系人 2.团队 3.开发方法和生命周期 4.规划 5.项目工作 6.交付 7.度量 8.不确定性\n\n（顺记49过程：启2 + 规24 + 执10 + 监12 + 收1 = 49）', source: '第4版官方教材·第18章' },
  { id: 'fc-pd-2', chapterIds: [18], category: '八大绩效域', front: '交付绩效域的 5 大预期目标', back: '1. 有助于实现业务目标和战略；\n2. 实现预期成果；\n3. 在预定时间内实现项目收益；\n4. 团队对需求有清晰理解；\n5. 干系人接受可交付物和成果并满意。', tip: '论文高频：严防“次优成果”（功能做了但业务不用）。', source: '2025年5月真题高频考点（第4版教材第18章）' },
  { id: 'fc-pd-3', chapterIds: [18], category: '八大绩效域', front: '不确定性绩效域：三维度 & 广义应对', back: '三大维度：风险、模糊性（概念/情景）、复杂性。\n广义应对：收集信息、为多种结果做准备（集合设计）、增加韧性。', tip: '切忌只写传统风险管理！', source: '2025年5月真题高频考点（第4版教材第18章）' },
  { id: 'fc-pd-4', chapterIds: [18], category: '八大绩效域', front: '度量绩效域：6 大常见度量陷阱', back: '1. 霍桑效应（被观察导致行为失真）\n2. 虚荣指标（好看但无决策价值，如代码行数）\n3. 士气低落（指标不切实际）\n4. 误用指标\n5. 确认偏见\n6. 相关性与因果关系混淆', source: '第4版官方教材·第18章' },
  { id: 'fc-pd-5', chapterIds: [18], category: '八大绩效域', front: '干系人绩效域的 4 大预期目标', back: '1. 与干系人建立高效工作关系；\n2. 干系人认同项目目标；\n3. 支持者提高满意度并从中收益；\n4. 反对者没有对项目产生负面影响。', source: '第4版官方教材·第18章' },
  { id: 'fc-pd-6', chapterIds: [18], category: '八大绩效域', front: '团队绩效域的 4 大预期目标', back: '1. 共享责任；\n2. 建立高绩效团队；\n3. 维护良好信任与协作程度；\n4. 所有成员展现相应领导力和人际关系技能。', source: '第4版官方教材·第18章' },
  { id: 'fc-pd-7', chapterIds: [18], category: '八大绩效域', front: '规划绩效域：估算的 4 个关键维度', back: '区间（估算范围）、准确度（接近实际值程度）、精确度（粒度）、信心（把握程度）。', tip: '项目越往后推进，区间变窄，准确度与信心提高。', source: '第4版官方教材·第18章' },
  { id: 'fc-pd-8', chapterIds: [18], category: '八大绩效域', front: '开发方法绩效域：4 种交付节奏', back: '1. 一次性交付（如盖楼）\n2. 多次交付（分期上线）\n3. 定期交付（固定每2周/每月迭代）\n4. 持续交付（随时 CI/CD 上线）', source: '第4版官方教材·第18章' },
  { id: 'fc-pd-9', chapterIds: [18], category: '八大绩效域', front: '项目工作绩效域重点管什么？', back: '过程审查与优化、平衡制约因素、管理实物资源与采购、有效处理变更、促进持续学习与过程改进。', source: '第4版官方教材·第18章' },
  { id: 'fc-pd-10', chapterIds: [18], category: '八大绩效域', front: '有效度量指标的 SMART 原则', back: 'S-具体(Specific)、M-可衡量(Measurable)、A-可实现(Achievable)、R-相关性(Relevant)、T-有时限(Time-bound)。', source: '第4版官方教材·第18章' },

  // ========== 五、公式与计算 (12张 · 对应第10/11/14/15/16/21章) ==========
  { id: 'fc-calc-1', chapterIds: [11], category: '公式与计算', front: '挣值管理四大核心判断公式', back: 'CV = EV − AC（>0节约，<0超支）\nSV = EV − PV（>0提前，<0落后）\nCPI = EV / AC（>1好，<1差）\nSPI = EV / PV（>1好，<1差）', tip: '口诀：EV 永远排第一！绝对不能拿 AC 和 PV 比！', source: '第4版官方教材·第11章' },
  { id: 'fc-calc-2', chapterIds: [11], category: '公式与计算', front: '完工估算 EAC：非典型 vs 典型公式', back: '非典型（后续按原计划）：ETC = BAC − EV，EAC = AC + BAC − EV\n\n典型（按当前效率继续）：ETC = (BAC − EV) / CPI，EAC = BAC / CPI', source: '第4版官方教材·第11章' },
  { id: 'fc-calc-3', chapterIds: [11], category: '公式与计算', front: '双因素（CPI×SPI）EAC & TCPI 公式', back: '双因素：EAC = AC + (BAC − EV) / (CPI × SPI)\n\nTCPI（原预算）：(BAC − EV) / (BAC − AC)\nTCPI（新EAC）：(BAC − EV) / (EAC − AC)', tip: 'TCPI > 1 说明剩余资金紧张，必须提高效率！', source: '第4版官方教材·第11章' },
  { id: 'fc-calc-4', chapterIds: [10], category: '公式与计算', front: '总时差（TF）与自由时差（FF）公式', back: '总时差 TF = LS − ES = LF − EF（不影响总工期）\n自由时差 FF = min(紧后ES) − 本活动EF（不影响紧后最早开始）', source: '第4版官方教材·第10章' },
  { id: 'fc-calc-5', chapterIds: [10], category: '公式与计算', front: '三点估算（PERT 贝塔分布）公式', back: '期望值 TE = (O + 4M + P) / 6\n标准差 σ = (P − O) / 6\n方差 V = σ²', source: '第4版官方教材·第10章' },
  { id: 'fc-calc-6', chapterIds: [10], category: '公式与计算', front: '正态分布三大完工概率区间', back: 'TE ± 1σ = 68.26%（单侧≤TE+1σ = 84.13%）\nTE ± 2σ = 95.46%（单侧≤TE+2σ = 97.73%）\nTE ± 3σ = 99.73%（单侧≤TE+3σ = 99.86%）', source: '第4版官方教材·第10章' },
  { id: 'fc-calc-7', chapterIds: [10], category: '公式与计算', front: '多活动串联路径的总标准差怎么算？', back: '【严禁直接把各活动 σ 相加！】\n必须先求方差之和再开根号：\nσ总 = √(σ₁² + σ₂² + … + σₙ²)', source: '第4版官方教材·第10章' },
  { id: 'fc-calc-8', chapterIds: [14], category: '公式与计算', front: '沟通渠道数量公式', back: 'M = n × (n − 1) / 2\n其中 n 为【包含项目经理本人】的全部干系人总人数。', source: '第4版官方教材·第14章' },
  { id: 'fc-calc-9', chapterIds: [15, 21], category: '公式与计算', front: '决策树 EMV 公式 & 后悔值法口诀', back: 'EMV = ∑(分支概率 × 该分支收益) − 初始投资（从右往左算，选最大）\n后悔值法：列最大 − 当前值 → 行取最大 → 大中取小。', source: '第4版官方教材·第15/21章' },
  { id: 'fc-calc-10', chapterIds: [16], category: '公式与计算', front: 'FPIF 合同总体假设点 PTA 公式', back: 'PTA = (最高限价 − 目标价格) / 买方分担比例 + 目标成本', tip: '实际成本超过 PTA 后，超支部分由卖方 100% 承担。', source: '第4版官方教材·第16章' },
  { id: 'fc-calc-11', chapterIds: [21], category: '公式与计算', front: '净现值（NPV）与动态投资回收期', back: 'PV = FV / (1 + i)ⁿ\nNPV = ∑[CFₜ / (1 + i)ᵗ] − 初始投资（>0 可行）\n动态回收期必须【先逐年折现再累计】！', source: '第4版官方教材·第21章' },
  { id: 'fc-calc-12', chapterIds: [21], category: '公式与计算', front: '最小生成树（避圈法）& 线性规划秒杀法', back: '最小生成树：边从小到大排序，不闭环就选，连满 n−1 条边。\n线性规划：解两条约束方程交点 + 边界顶点代入目标函数比最值。', source: '第4版官方教材·第21章' },

  // ========== 六、法律法规红线 (12张 · 第24章) ==========
  { id: 'fc-law-1', chapterIds: [24], category: '法律法规红线', front: '招投标：发标到投标截止的最短时间？', back: '最短不得少于 【20 日】！', source: '《中华人民共和国招标投标法》第24条（第24章）' },
  { id: 'fc-law-2', chapterIds: [24], category: '法律法规红线', front: '招投标：澄清或修改招标文件的时限？', back: '投标截止至少 【15 日前】，书面通知所有潜在投标人！', source: '《中华人民共和国招标投标法》第23条（第24章）' },
  { id: 'fc-law-3', chapterIds: [24], category: '法律法规红线', front: '招投标：中标通知书发出后多久签合同？', back: '自发出之日起 【30 日内】订立书面合同！', source: '《中华人民共和国招标投标法》第46条（第24章）' },
  { id: 'fc-law-4', chapterIds: [24], category: '法律法规红线', front: '投标保证金 & 履约保证金上限？', back: '投标保证金 ≤ 项目估算价的 【2%】（通常最高80万）\n履约保证金 ≤ 中标合同金额的 【10%】', source: '《招标投标法实施条例》第26/58条（第24章）' },
  { id: 'fc-law-5', chapterIds: [24], category: '法律法规红线', front: '退还投标保证金 & 资格预审发售期？', back: '均是 【5 日】！\n预审/招标文件发售不少于 5 日；签约后 5 日内退还投标保证金及同期利息。', source: '《招标投标法实施条例》第16/57条（第24章）' },
  { id: 'fc-law-6', chapterIds: [24], category: '法律法规红线', front: '评标委员会人数与专家比例？', back: '【5 人以上单数】，其中技术、经济专家 ≥ 总数的 【2/3】！', source: '《中华人民共和国招标投标法》第37条（第24章）' },
  { id: 'fc-law-7', chapterIds: [24], category: '法律法规红线', front: '联合体投标的资质与责任？', back: '同一专业按资质【较低】单位确定（就低不就高）；各方承担【连带责任】！', source: '《中华人民共和国招标投标法》第31条（第24章）' },
  { id: 'fc-law-8', chapterIds: [24], category: '法律法规红线', front: '政府采购法核心红线（添购/公告/保存）', back: '• 单一来源添购 ≤ 原合同金额 【10%】\n• 合同签订起 【2 个工作日内】公告\n• 采购档案保存至少 【15 年】\n• 工程招标程序适用《招标投标法》', source: '《中华人民共和国政府采购法》及实施条例（第24章）' },
  { id: 'fc-law-9', chapterIds: [24], category: '法律法规红线', front: '专利权三大保护期限（现行新法）', back: '自申请日起算：\n发明专利 【20 年】、外观设计 【15 年】（已从10年延长！）、实用新型 【10 年】。', source: '《中华人民共和国专利法》（2020修正，第24章）' },
  { id: 'fc-law-10', chapterIds: [24], category: '法律法规红线', front: '软件著作权与注册商标保护期', back: '• 法人软著：首次发表后 【50 年】；自然人：终生+死后 【50 年】\n• 注册商标：有效期 【10 年】，期满可无限次续展', source: '《计算机软件保护条例》与《商标法》（第24章）' },
  { id: 'fc-law-11', chapterIds: [24], category: '法律法规红线', front: '委托开发软件未约定著作权归谁？', back: '归【受托人（实际开发方）】所有！委托人可在约定范围内免费使用。', source: '《计算机软件保护条例》第11条（第24章）' },
  { id: 'fc-law-12', chapterIds: [24], category: '法律法规红线', front: '必须招标的工程资金门槛 & 五级标准', back: '资金门槛：预算≥200万且占≥10%；施工≥400万、设备材料≥200万、勘察设计监理≥100万。\n五级标准：国标 → 行标 → 地标 → 团标 → 企标。', source: '发改委16号令与《标准化法》（第24章）' },

  // ========== 七、精选专业英语高频必背词 (16张 · 去粗取精) ==========
  { id: 'fc-en-1', chapterIds: [1], category: '专业英语', front: 'Digital Transformation', subFront: '第1章高频', back: '数字化转型', tip: '利用数字技术重塑业务模式与组织能力', source: '历年专业英语真题高频术语（第4版教材）' },
  { id: 'fc-en-2', chapterIds: [2], category: '专业英语', front: 'IaaS / PaaS / SaaS', subFront: '第2章高频', back: '基础设施 / 平台 / 软件即服务', tip: 'Infrastructure / Platform / Software as a Service', source: '历年专业英语真题高频术语（第4版教材）' },
  { id: 'fc-en-3', chapterIds: [6], category: '专业英语', front: 'Sponsor & Project Charter', subFront: '第6/8章高频', back: '项目发起人 & 项目章程', tip: '发起人出资并签发章程，正式授权项目经理', source: '历年专业英语真题高频术语（第4版教材）' },
  { id: 'fc-en-4', chapterIds: [6], category: '专业英语', front: 'EEFs & OPAs', subFront: '第6章万能输入', back: '事业环境因素 & 组织过程资产', tip: 'EEF是客观约束条件，OPA是内部模板与经验资产', source: '历年专业英语真题高频术语（第4版教材）' },
  { id: 'fc-en-5', chapterIds: [6], category: '专业英语', front: 'Progressive Elaboration', subFront: '第6章高频', back: '渐进明细', tip: '随信息增多持续细化计划的过程', source: '历年专业英语真题高频术语（第4版教材）' },
  { id: 'fc-en-6', chapterIds: [8], category: '专业英语', front: 'CCB & Defect Repair', subFront: '第8章高频', back: '变更控制委员会 & 缺陷补救', tip: 'CCB审批基准变更；缺陷补救是三类变更请求之一', source: '历年专业英语真题高频术语（第4版教材）' },
  { id: 'fc-en-7', chapterIds: [8], category: '专业英语', front: 'Work Performance Data / Info / Report', subFront: '第8章高频', back: '工作绩效数据 / 信息 / 报告', tip: '执行→数据；各领域监控→信息；监控项目工作→报告', source: '历年专业英语真题高频术语（第4版教材）' },
  { id: 'fc-en-8', chapterIds: [9], category: '专业英语', front: 'Scope Creep', subFront: '第9章高频', back: '范围蔓延', tip: '未经正式变更控制流程而偷偷扩大项目范围', source: '历年专业英语真题高频术语（第4版教材）' },
  { id: 'fc-en-9', chapterIds: [9, 12], category: '专业英语', front: 'Validate vs. Verify', subFront: '第9/12章必辨', back: '确认（客户外部验收） vs 核实（内部质量检查）', tip: 'Validate Scope=确认范围；Verified=核实通过', source: '历年专业英语真题高频术语（第4版教材）' },
  { id: 'fc-en-10', chapterIds: [10], category: '专业英语', front: 'Crashing vs. Fast Tracking', subFront: '第10章高频', back: '赶工（加成本） vs 快速跟进（并行加风险）', tip: '两大进度压缩技术，常以英文原词命题', source: '历年专业英语真题高频术语（第4版教材）' },
  { id: 'fc-en-11', chapterIds: [10], category: '专业英语', front: 'Resource Leveling / Smoothing', subFront: '第10章高频', back: '资源平衡（常延工期） / 资源平滑（不动关键路径）', source: '历年专业英语真题高频术语（第4版教材）' },
  { id: 'fc-en-12', chapterIds: [11], category: '专业英语', front: 'Contingency / Management Reserve', subFront: '第11/15章高频', back: '应急储备（基准内） / 管理储备（基准外）', tip: '已知-未知用应急，未知-未知用管理', source: '历年专业英语真题高频术语（第4版教材）' },
  { id: 'fc-en-13', chapterIds: [12], category: '专业英语', front: 'QA vs. QC & Quality Audit', subFront: '第12章高频', back: '质量保证 / 质量控制 & 质量审计', tip: 'Quality Audit（独立审查过程合规性）= 管理质量工具', source: '历年专业英语真题高频术语（第4版教材）' },
  { id: 'fc-en-14', chapterIds: [15], category: '专业英语', front: 'Mitigation / Transfer / Avoid', subFront: '第15章高频', back: '风险减轻 / 转移 / 规避', tip: '买保险转嫁第三方 = Transfer；降低概率影响 = Mitigation', source: '历年专业英语真题高频术语（第4版教材）' },
  { id: 'fc-en-15', chapterIds: [17], category: '专业英语', front: 'Stakeholder', subFront: '第17章必考', back: '干系人 / 相关方', tip: '能影响项目、受项目影响或自认为受影响的个人/组织', source: '历年专业英语真题高频术语（第4版教材）' },
  { id: 'fc-en-16', chapterIds: [18], category: '专业英语', front: 'Performance Domain & Tailoring', subFront: '第18章第4版新词', back: '项目绩效域 & 裁剪', tip: '第4版高频英文新词，常出现在综合与英文题', source: '历年专业英语真题高频术语（第4版教材）' }
];
