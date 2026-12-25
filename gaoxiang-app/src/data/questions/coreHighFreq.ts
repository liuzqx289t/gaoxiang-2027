import type { QuizQuestion } from '../../types';

// 从原基础题库精选保留、与 2021-2026 年真题不重复的超高频核心同源题，补齐 24 章 10 板块全部盲区
export const QUESTIONS_CORE_HIGH_FREQ: QuizQuestion[] = [
  // ========== 1. 信息化与IT技术 ==========
  {
    id: 'q-it-1',
    chapterId: 1,
    category: '信息化与IT技术',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '按照《数字中国建设整体布局规划》提出的“2522”整体框架，其中的第一个“2”是指夯实哪两大基础？',
    options: [
      '数字基础设施和数据资源体系',
      '数字技术创新体系和数字安全屏障',
      '数字经济发展和数字政府建设',
      '国内发展环境和国际合作环境'
    ],
    answer: 0,
    explanation: '数字中国“2522”框架：夯实“两大基础”（数字基础设施、数据资源体系）；推进“五位一体”深度融合；强化“两大能力”（数字技术创新体系、数字安全屏障）；优化“两个环境”（国内国际数字化发展环境）。',
    memoryHook: '2522：先打“基础设施+数据资源”地基，再五位融合，再强“技术+安全”能力！'
  },
  {
    id: 'q-it-3',
    chapterId: 1,
    category: '信息化与IT技术',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某传统制造企业通过部署工业物联网与数字孪生系统，实现柔性生产和商业模式创新，这主要体现了数字经济“四化”中的（ ）。',
    options: ['数字产业化', '产业数字化', '数字化治理', '数据价值化'],
    answer: 1,
    explanation: '产业数字化是指传统产业应用数字技术实现产出增加和效率提升（是数字经济的主阵地）；数字产业化是指ICT产业本身的发展。',
    memoryHook: '传统行业用数字技术升级 = 产业数字化。'
  },
  {
    id: 'q-it-4',
    chapterId: 2,
    category: '信息化与IT技术',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在OSI七层网络参考模型中，路由器主要工作在（ ），而普通二层交换机主要工作在（ ）。',
    options: ['网络层；数据链路层', '传输层；网络层', '数据链路层；物理层', '应用层；传输层'],
    answer: 0,
    explanation: '物理层（集线器/中继器）、数据链路层（二层交换机/网桥）、网络层（路由器/IP）、传输层（TCP/UDP）。',
    memoryHook: '二层交换机、三层路由器。'
  },
  {
    id: 'q-it-5',
    chapterId: 2,
    category: '信息化与IT技术',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某中小企业不希望自己购买服务器和维护操作系统，只想直接通过浏览器按月付费使用在线协同办公和财务系统，这种云计算服务模式属于（ ）。',
    options: ['IaaS（基础设施即服务）', 'PaaS（平台即服务）', 'SaaS（软件即服务）', 'DaaS（数据即服务）'],
    answer: 2,
    explanation: 'SaaS（Software as a Service）直接向最终用户提供基于浏览器可用的应用软件，无需管理底层服务器、系统或代码。',
    memoryHook: '租服务器=IaaS，租开发平台=PaaS，直接用现成软件=SaaS。'
  },
  {
    id: 'q-it-6',
    chapterId: 2,
    category: '信息化与IT技术',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '关于大数据 4V 特征的描述中，下列表述不正确的是（ ）。',
    options: [
      'Volume 表示数据体量巨大',
      'Velocity 表示数据生成和处理速度快',
      'Variety 表示数据类型繁多（含非结构化数据）',
      'Value 表示大数据每条记录的价值密度极高'
    ],
    answer: 3,
    explanation: '大数据的 Value 特征指的是“价值密度低”——海量原始数据（如连续监控视频）中真正有价值的信息占比极低，需要通过分析挖掘提取价值。',
    memoryHook: '大数据是“沙里淘金”，价值密度低！'
  },
  {
    id: 'q-it-7',
    chapterId: 2,
    category: '信息化与IT技术',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在物联网（IoT）三层体系架构中，RFID标签、二维码、温湿度传感器属于（ ）。',
    options: ['感知层', '网络层', '平台层', '应用层'],
    answer: 0,
    explanation: '物联网三层架构：感知层负责识别物体、采集信息（传感器/RFID/摄像头）；网络层负责传输数据；应用层负责行业智能应用。'
  },
  {
    id: 'q-it-8',
    chapterId: 2,
    category: '信息化与IT技术',
    difficulty: '进阶',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在政务数据共享、供应链金融等需要多机构协同且有明确准入权限的场景中，最适合采用的区块链类型是（ ）。',
    options: ['公有链', '联盟链', '私有链', '匿名链'],
    answer: 1,
    explanation: '联盟链由多个预选机构共同维护和共识，兼具多方防篡改、高性能与准入合规权限控制，是政务与企业级项目的首选。'
  },
  {
    id: 'q-it-9',
    chapterId: 1,
    category: '信息化与IT技术',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '下列哪项不属于“元宇宙”的四大核心特征？',
    options: ['沉浸式体验', '虚拟身份', '虚拟经济', '完全去中心化离线运行'],
    answer: 3,
    explanation: '第4版教材第1章明确：元宇宙核心特征为沉浸式体验、虚拟身份、虚拟经济、虚拟社会治理。'
  },
  {
    id: 'q-it-10',
    chapterId: 2,
    category: '信息化与IT技术',
    difficulty: '进阶',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在软件架构风格中，将单体系统拆分为一组围绕业务能力构建的小型、独立部署、轻量级通信的服务，这种架构是（ ）。',
    options: ['分层架构', '微内核架构', '微服务架构', '管道-过滤器架构'],
    answer: 2,
    explanation: '微服务架构强调单一职责、独立部署、独立数据存储与轻量级接口通信（如REST/gRPC），适合大型分布式云原生信息系统。'
  },

  // ========== 2. 治理工程与标准 ==========
  {
    id: 'q-gov-1',
    chapterId: 3,
    category: '治理工程与标准',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '关于 IT 治理与 IT 管理的区别，以下说法正确的是（ ）。',
    options: [
      'IT治理的责任主体是IT部门经理，重点关注日常系统运维',
      'IT治理的核心活动是“评估、指导、监督（EDM）”，责任主体是董事会/最高管理层',
      'IT管理主要关注战略对齐和合规审计，不涉及项目实施',
      'IT治理和IT管理完全等同，只是不同标准的叫法'
    ],
    answer: 1,
    explanation: 'IT治理归高层/董事会管，核心是评估、指导、监督（EDM），定方向控大局；IT管理归管理层管，核心是计划、构建、运行、监控（PBRM），抓具体落地执行。',
    memoryHook: '治理高层EDM，管理执行PBRM。'
  },
  {
    id: 'q-gov-3',
    chapterId: 5,
    category: '治理工程与标准',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '我国信息技术服务标准（ITSS）的核心组成要素包括（ ）。',
    options: [
      '人员、过程、技术、资源',
      '战略、架构、数据、安全',
      '规划、设计、开发、测试',
      '范围、进度、成本、质量'
    ],
    answer: 0,
    explanation: 'ITSS 四大核心要素（PPTR）：人员（People）、过程（Process）、技术（Technology）、资源（Resource）。',
    memoryHook: 'ITSS 四要素口诀：人过技资！'
  },
  {
    id: 'q-gov-4',
    chapterId: 5,
    category: '治理工程与标准',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某软件企业通过了 CMMI 阶段式模型评估，已建立组织级标准软件过程并能针对具体项目裁剪使用，但尚未用统计学方法进行量化过程管控，其处于 CMMI（ ）。',
    options: ['2级（已管理级）', '3级（已定义级）', '4级（量化管理级）', '5级（优化级）'],
    answer: 1,
    explanation: 'CMMI阶段式5级：1初始级→2已管理级（项目级管理）→3已定义级（组织级标准过程可裁剪）→4量化管理级（统计量化）→5优化级（持续创新改进）。',
    memoryHook: 'CMMI 3级是“已定义级”，DCMM 3级是“稳健级”，千万别搞混！'
  },
  {
    id: 'q-gov-5',
    chapterId: 5,
    category: '治理工程与标准',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某银行核心交易系统灾备要求“系统发生灾难故障后，最多允许丢失5分钟以内的交易数据，且必须在30分钟内恢复对外服务”。这分别对应容灾指标（ ）。',
    options: [
      'RTO ≤ 5分钟，RPO ≤ 30分钟',
      'RPO ≤ 5分钟，RTO ≤ 30分钟',
      'MTBF ≤ 5分钟，MTTR ≤ 30分钟',
      'SLA ≤ 5分钟，OLA ≤ 30分钟'
    ],
    answer: 1,
    explanation: 'RPO（Recovery Point Objective，恢复点目标）衡量可容忍的数据丢失量；RTO（Recovery Time Objective，恢复时间目标）衡量可容忍的系统停机恢复时长。',
    memoryHook: 'Point=数据点(丢多少数据)，Time=恢复时间(停机多久)！'
  },
  {
    id: 'q-gov-6',
    chapterId: 4,
    category: '治理工程与标准',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在信息系统运维管理中，以下关于“事件管理”与“问题管理”的描述正确的是（ ）。',
    options: [
      '事件管理重在深挖根本原因，问题管理重在快速恢复业务',
      '事件管理重在尽快恢复正常服务以减少业务中断，问题管理重在查明根本原因防止故障再次发生',
      '只有发生信息安全事件才需要走事件管理流程',
      '问题管理必须由客户自行完成'
    ],
    answer: 1,
    explanation: '运维核心口诀：事件管理（Incident）先止血快恢复，问题管理（Problem）找根因除病根。'
  },
  {
    id: 'q-gov-7',
    chapterId: 5,
    category: '治理工程与标准',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在软件测试方法中，不关心程序内部代码逻辑结构，只根据需求规格说明书设计等价类划分和边界值测试用例的方法属于（ ）。',
    options: ['白盒测试', '黑盒测试', '静态代码审查', '单元测试'],
    answer: 1,
    explanation: '黑盒测试把软件看作黑盒子，只验证外部功能输入与输出是否符合需求（等价类、边界值、因果图、场景法）；白盒测试看内部代码逻辑路径。'
  },
  {
    id: 'q-gov-8',
    chapterId: 5,
    category: '治理工程与标准',
    difficulty: '进阶',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '使用非对称加密技术实现“数字签名”以保证电子合同的不可抵赖性和完整性时，正确的操作方式是（ ）。',
    options: [
      '发送方用自己的公钥签名，接收方用发送方的私钥验签',
      '发送方用自己的私钥签名，接收方用发送方的公钥验签',
      '发送方用接收方的公钥签名，接收方用自己的私钥验签',
      '双方使用同一把对称密钥完成签名和验签'
    ],
    answer: 1,
    explanation: '加密防偷看（接收方公钥加密→接收方私钥解密）；数字签名防抵赖篡改（发送方私钥签名→发送方公钥验签，因为只有发送方有自己的私钥）。',
    memoryHook: '签名用自己的私钥（私章！），验签用对方的公钥！'
  },
  {
    id: 'q-gov-9',
    chapterId: 3,
    category: '治理工程与标准',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '下列关于 IT 审计标准流程顺序正确的是（ ）。',
    options: [
      '审计准备 → 审计实施 → 审计终结 → 后续审计',
      '审计实施 → 审计准备 → 后续审计 → 审计终结',
      '审计计划 → 风险评估 → 审计整改 → 审计归档',
      '立项审批 → 穿行测试 → 签发报告 → 解除合同'
    ],
    answer: 0,
    explanation: '第4版教材第3章：IT审计标准流程四阶段依次为：审计准备、审计实施、审计终结、后续审计。'
  },

  // ========== 3. 项目管理基础与整合 ==========
  {
    id: 'q-int-1',
    chapterId: 6,
    category: '项目管理基础与整合',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在下列组织结构中，项目经理拥有最大职权、团队成员全职投入且项目收尾时通常无原职能部门可归属的是（ ）。',
    options: ['职能型组织', '弱矩阵型组织', '强矩阵型组织', '项目型组织'],
    answer: 3,
    explanation: '项目型组织中项目经理权力最大，团队全职为项目服务，缺点是资源不能跨项目共享、项目结束后成员缺乏“家”的感觉。',
    memoryHook: '权力递增：职能 < 弱矩阵 < 平衡矩阵 < 强矩阵 < 项目型。'
  },
  {
    id: 'q-int-2',
    chapterId: 6,
    category: '项目管理基础与整合',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某公司的项目管理办公室（PMO）不仅提供模板和培训，还强制要求所有项目必须遵守统一的治理框架、方法和工具，但并不直接接管项目。该 PMO 属于（ ）。',
    options: ['支持型 PMO', '控制型 PMO', '指令型 PMO', '矩阵型 PMO'],
    answer: 1,
    explanation: '支持型（低控制，顾问/资源库）；控制型（中等控制，要求合规使用框架工具）；指令型（高控制，直接指派项目经理接管项目）。'
  },
  {
    id: 'q-int-3',
    chapterId: 7,
    category: '项目管理基础与整合',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在建设方项目立项管理过程中，关于初步可行性研究与详细可行性研究的说法正确的是（ ）。',
    options: [
      '初步可行性研究绝对不可省略，详细可行性研究可以省略',
      '初步可行性研究在小项目中可以省略，但详细可行性研究不可省略',
      '项目评估应当由项目承建方自己组织完成',
      '可行性研究报告获批前必须先签订正式采购合同'
    ],
    answer: 1,
    explanation: '详细可行性研究是项目投资决策和后续设计的直接依据，绝对不可省略；项目评估则由第三方权威机构在决策前独立开展。'
  },
  {
    id: 'q-int-4',
    chapterId: 8,
    category: '项目管理基础与整合',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '正式批准一个信息系统项目成立，并授权项目经理动用组织资源开展项目活动的文件是（ ），该文件通常由（ ）签发。',
    options: [
      '项目管理计划；项目经理',
      '项目章程；项目发起人或高级管理层',
      '项目范围说明书；客户代表',
      '商业论证；财务总监'
    ],
    answer: 1,
    explanation: '项目章程正式确立项目存在并授权项目经理，必须由项目以外的发起人或高层签发（项目经理可以参与编制，但无权自己给自己签发授权书）。'
  },
  {
    id: 'q-int-5',
    chapterId: 8,
    category: '项目管理基础与整合',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在项目管理监控过程中，关于“工作绩效数据、工作绩效信息、工作绩效报告”的流转顺序及出处，正确的是（ ）。',
    options: [
      '工作绩效报告由各领域监控过程输出，汇总成工作绩效信息',
      '工作绩效数据源自“指导与管理项目工作”，经各监控过程分析产出“工作绩效信息”，再由“监控项目工作”汇总为“工作绩效报告”',
      '工作绩效信息直接源自“制订项目管理计划”',
      '只有“实施整体变更控制”过程才能输出工作绩效报告'
    ],
    answer: 1,
    explanation: '经典流转链：指导与管理项目工作(执行)→工作绩效数据 → 各领域监控过程→工作绩效信息 → 监控项目工作(整合监控)→工作绩效报告！',
    memoryHook: '数(执行) → 信(分监控) → 报(总监控)！'
  },
  {
    id: 'q-int-6',
    chapterId: 8,
    category: '项目管理基础与整合',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '项目执行中期，客户口头要求增加一个复杂的数据导出模块，且愿意延期一周。项目经理最规范的第一步做法应该是（ ）。',
    options: [
      '既然客户愿意延期，立刻安排开发团队动手修改代码',
      '直接拒绝客户，严守原定范围基准不做任何改动',
      '要求提出书面变更请求，全面评估该变更对范围、进度、成本、质量和风险的综合影响后再提交CCB审批',
      '先让开发人员估算需要多长时间，改完再补填变更单'
    ],
    answer: 2,
    explanation: '整体变更控制铁律：书面记录 → 综合影响评估 → 提交CCB审批 → 更新计划基准并通知干系人 → 实施 → 验证 → 归档。绝不能口头变更或先干后审！'
  },
  {
    id: 'q-int-7',
    chapterId: 8,
    category: '项目管理基础与整合',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '下列关于“管理项目知识”过程的描述，错误的是（ ）。',
    options: [
      '管理项目知识属于执行过程组',
      '显性知识易于用文字、图表编码并通过信息管理工具存储共享',
      '隐性知识（如个人洞察、诀窍）主要依靠人际交往与互动进行分享',
      '经验教训登记册只需在项目收尾阶段一次性编写即可'
    ],
    answer: 3,
    explanation: '经验教训登记册应贯穿项目全生命周期持续更新，绝不能拖到收尾才补写！'
  },
  {
    id: 'q-int-8',
    chapterId: 8,
    category: '项目管理基础与整合',
    difficulty: '进阶',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某项目实施到第6个月时，因政策重大变化客户决定提前终止该项目。此时项目经理应当（ ）。',
    options: [
      '立即解散团队停止一切工作，无需走收尾流程',
      '依然必须执行“结束项目或阶段”过程，调查记录提前终止原因、移交已完成成果、归档文档并释放资源',
      '只需完成财务结算，无需整理经验教训',
      '把剩余预算直接转作团队年终奖金'
    ],
    answer: 1,
    explanation: '即使项目提前取消或终止，也必须正式执行“结束项目或阶段”流程，查明记录终止原因、完成阶段交付物移交和经验教训归档。'
  },
  {
    id: 'q-int-9',
    chapterId: 6,
    category: '项目管理基础与整合',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在项目管理的五大过程组和49个管理过程中，启动过程组和收尾过程组分别包含几个过程？',
    options: ['启动2个，收尾1个', '启动2个，收尾2个', '启动3个，收尾1个', '启动1个，收尾1个'],
    answer: 0,
    explanation: '49个过程分布：启动2个（制定项目章程、识别干系人）+ 规划24个 + 执行10个 + 监控12个 + 收尾1个（结束项目或阶段）= 49个！',
    memoryHook: '2 + 24 + 10 + 12 + 1 = 49！'
  },
  {
    id: 'q-int-11',
    chapterId: 8,
    category: '项目管理基础与整合',
    difficulty: '进阶',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某变更请求经CCB评审后被否决，以下关于该变更请求的处理方式正确的是（ ）。',
    options: [
      '因为未获批准，直接销毁无需留痕',
      '仍须记录在《变更日志》中，注明否决原因并通知相关干系人',
      '项目经理可自行批准先试点运行',
      '只需记入《风险登记册》即可'
    ],
    answer: 1,
    explanation: '无论变更请求是被批准、推迟还是否决，都必须完整记录在《变更日志》中，做到全过程可追溯！'
  },
  {
    id: 'q-int-12',
    chapterId: 8,
    category: '项目管理基础与整合',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在实施整体变更控制中，为了纠正已经出现的不一致产品缺陷而提出的变更请求类型属于（ ）。',
    options: ['预防措施', '纠正措施', '缺陷补救', '基准更新'],
    answer: 2,
    explanation: '变更请求主要有三类活动：纠正措施（使未来绩效重新对齐计划）、预防措施（确保未来绩效不偏离计划）、缺陷补救（修正不一致的已有产品或组件）。'
  },

  // ========== 4. 范围进度成本 ==========
  {
    id: 'q-tri-1',
    chapterId: 9,
    category: '范围进度成本',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '项目范围基准（Scope Baseline）由哪三份文件共同组成？',
    options: [
      '项目章程、需求文件、WBS',
      '项目范围说明书、WBS、WBS词典',
      '范围管理计划、需求跟踪矩阵、WBS',
      '项目范围说明书、进度基准、成本基准'
    ],
    answer: 1,
    explanation: '创建WBS过程输出的“范围基准”由三件套构成：经批准的项目范围说明书、WBS、以及相应的WBS词典。',
    memoryHook: '范围基准三件套：说（说明书）、图（WBS）、典（WBS词典）！'
  },
  {
    id: 'q-tri-3',
    chapterId: 9,
    category: '范围进度成本',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '把每个业务需求与业务目标、项目WBS可交付成果及测试用例建立双向映射，确保所有批准需求在项目结束时都能交付的工具文档是（ ）。',
    options: ['范围管理计划', '需求跟踪矩阵', 'WBS词典', '假设日志'],
    answer: 1,
    explanation: '需求跟踪矩阵（RTM）是收集需求过程的重要输出，用来实现需求全生命周期双向追踪，防遗漏防蔓延。'
  },
  {
    id: 'q-tri-4',
    chapterId: 9,
    category: '范围进度成本',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '开发人员出于好心，在未告知项目经理和客户的情况下，私自给报表界面额外开发了一套酷炫3D动画特效，导致进度延迟了3天。这种行为属于（ ）。',
    options: ['渐进明细', '价值创新', '镀金（Gold Plating）', '质量保证'],
    answer: 2,
    explanation: '未经批准额外添加客户并未要求的功能称为“镀金”，不仅增加隐性成本和风险，还极易拖延进度，项目管理严禁镀金！'
  },
  {
    id: 'q-tri-6',
    chapterId: 10,
    category: '范围进度成本',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在项目进度网络图中，“必须在完成混凝土浇筑并等待7天凝固后，才能开始拆模”，其中的“等待7天”属于（ ），逻辑关系属于（ ）。',
    options: ['提前量；SS', '滞后量；FS', '总时差；FF', '自由时差；SF'],
    answer: 1,
    explanation: '前导活动完成后必须推迟一段时间才开始紧后活动，称为滞后量（Lag，+7天）；浇筑完成后才能拆模是典型的完成-开始（FS）强制性依赖。'
  },
  {
    id: 'q-tri-7',
    chapterId: 10,
    category: '范围进度成本',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '关于进度管理中“资源平衡”与“资源平滑”的区别，说法正确的是（ ）。',
    options: [
      '资源平衡不会改变关键路径，资源平滑通常会延长工期',
      '资源平滑只在活动的自由时差和总时差内调整，不会改变关键路径和总工期',
      '两者都会大幅压缩项目总工期',
      '资源平滑一定能彻底解决所有资源过度分配冲突'
    ],
    answer: 1,
    explanation: '资源平衡往往会改变关键路径、延长项目总工期；资源平滑只能在时差范围内微调，绝不改变关键路径和完工日期，因此可能无法解决全部资源冲突。',
    memoryHook: '平衡延工期，平滑不动关键路！'
  },
  {
    id: 'q-tri-8',
    chapterId: 10,
    category: '范围进度成本',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '项目进度落后，项目经理将原本按顺序进行的“系统设计”和“核心模块编码”改为部分重叠并行开展，这种进度压缩技术属于（ ），其主要副作用是（ ）。',
    options: [
      '赶工；成本大幅增加',
      '快速跟进；增加返工和风险',
      '资源平衡；缩短关键路径',
      '赶工；降低团队士气'
    ],
    answer: 1,
    explanation: '把原本串行（顺序）的活动改为并行重叠开展叫“快速跟进（Fast Tracking）”，最大代价是增加返工和风险；增加资源压缩工期才叫“赶工（Crashing）”。'
  },
  {
    id: 'q-tri-9',
    chapterId: 10,
    category: '范围进度成本',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在进度管理中，某个里程碑（Milestone）的持续时间通常为（ ）。',
    options: ['1天', '8小时', '0', '等于所在工作包的工期'],
    answer: 2,
    explanation: '里程碑是项目中的重要时间点或事件（如需求冻结、系统上线），本身不消耗资源，持续时间永远为 0。'
  },
  {
    id: 'q-tri-10',
    chapterId: 10,
    category: '范围进度成本',
    difficulty: '进阶',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某活动最早开始 ES=5，最早完成 EF=10，最迟开始 LS=8，最迟完成 LF=13，其唯一紧后活动的最早开始为 11。则该活动的总时差 TF 和自由时差 FF 分别为（ ）。',
    options: ['TF=3，FF=1', 'TF=3，FF=3', 'TF=1，FF=3', 'TF=2，FF=1'],
    answer: 0,
    explanation: '总时差 TF = LS - ES = 8 - 5 = 3（或 LF - EF = 13 - 10 = 3）；自由时差 FF = min(紧后ES) - 本活动EF = 11 - 10 = 1。',
    memoryHook: '总时差看自己（迟-早），自由时差看紧后（紧后ES - 自己EF）！'
  },
  {
    id: 'q-tri-12',
    chapterId: 11,
    category: '范围进度成本',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某研发团队已在方案A上投入了 80 万元且无法追回，现经技术论证方案A存在致命架构缺陷，若继续做还需再投 150 万元，而转用新方案B总共只需 90 万元。决策时对已投入的 80 万元应当视为（ ）。',
    options: ['可变成本', '机会成本', '沉没成本，决策时应予以忽略', '应急储备'],
    answer: 2,
    explanation: '沉没成本是已经发生且不可收回的历史支出，理性项目管理决策必须面向未来净收益，坚决忽略沉没成本，防止越陷越深！'
  },
  {
    id: 'q-tri-13',
    chapterId: 11,
    category: '范围进度成本',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '截至某监控日，某项目 PV=40万元，EV=32万元，AC=36万元。该项目当前的绩效状态是（ ）。',
    options: [
      '进度超前，成本节约',
      '进度落后，成本超支',
      '进度落后，成本节约',
      '进度超前，成本超支'
    ],
    answer: 1,
    explanation: 'SV = EV - PV = 32 - 40 = -8 < 0（进度落后）；CV = EV - AC = 32 - 36 = -4 < 0（成本超支）。别被“AC(36) < PV(40)”迷惑，一定要拿 EV 去比！',
    memoryHook: '花钱比计划少不代表省钱！干的活(EV=32)比花的钱(AC=36)少就是超支！'
  },
  {
    id: 'q-tri-14',
    chapterId: 11,
    category: '范围进度成本',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某项目总预算 BAC=100万元，当前 EV=32万元，AC=36万元，项目经理分析当前成本偏差属于【典型偏差】（后续按当前效率继续），则项目完工估算 EAC 为（ ）。',
    options: ['104 万元', '112.5 万元', '96 万元', '125 万元'],
    answer: 1,
    explanation: '先算 CPI = EV / AC = 32 / 36 = 8/9；典型偏差公式 EAC = BAC / CPI = 100 / (8/9) = 112.5 万元！'
  },
  {
    id: 'q-tri-15',
    chapterId: 11,
    category: '范围进度成本',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在项目启动阶段，由于需求细节尚不明确，项目经理做出的估算误差范围在 -25% ~ +75% 之间，这属于（ ）。',
    options: ['确定性估算', '预算估算', '粗略量级估算（ROM）', '自下而上估算'],
    answer: 2,
    explanation: '估算精度随着项目推进逐步收敛：启动期粗略量级估算（ROM：-25% ~ +75%） → 确定性估算（-5% ~ +10%）。'
  },

  // ========== 5. 质量资源沟通干系人 ==========
  {
    id: 'q-qrg-2',
    chapterId: 12,
    category: '质量资源沟通干系人',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在项目质量管理中，“质量审计”主要用于识别全部正在实施的良好及最佳实践、违规做法和差距，它是（ ）过程的标志性工具。',
    options: ['规划质量管理', '管理质量', '控制质量', '确认范围'],
    answer: 1,
    explanation: '“质量审计”是【管理质量】（即QA，执行过程组，面向过程）的绝对标志工具！控制质量（QC）面向具体可交付成果。',
    memoryHook: '看到“质量审计”秒选“管理质量”！'
  },
  {
    id: 'q-qrg-3',
    chapterId: 12,
    category: '质量资源沟通干系人',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在质量成本（COQ）分类中，员工质量培训、流程文档化、设备维护属于（ ），而系统上线后的客户投诉保修和商誉损失属于（ ）。',
    options: [
      '评估成本；内部失败成本',
      '预防成本；外部失败成本',
      '内部失败成本；预防成本',
      '评估成本；外部失败成本'
    ],
    answer: 1,
    explanation: '一致性成本 = 预防成本（培训/文档/流程）+ 评估成本（测试/检查）；非一致性成本 = 内部失败（返工/报废）+ 外部失败（保修/赔偿/商誉损失）。'
  },
  {
    id: 'q-qrg-4',
    chapterId: 12,
    category: '质量资源沟通干系人',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '质量团队希望找出导致系统80%线上故障的最核心的20%缺陷类型以便集中整改，最适合使用的质量工具是（ ）。',
    options: ['控制图', '散点图', '帕累托图', '流程图'],
    answer: 2,
    explanation: '帕累托图（排列图）基于“二八定律”，按缺陷发生频次从高到低排序并叠加累计百分比折线，精准抓住主要矛盾！'
  },
  {
    id: 'q-qrg-5',
    chapterId: 12,
    category: '质量资源沟通干系人',
    difficulty: '进阶',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '使用控制图监控软件每日接口响应耗时过程稳定性时，虽然所有样本点都在上下控制界限（±3σ）之内，但连续出现了 7 个点都落在中心均值线的上方。这表明（ ）。',
    options: [
      '过程完全正常稳定，无需干预',
      '触发了“七点规则”，表明过程已失控，需查明非随机原因',
      '说明客户规格界限设定得过于宽松',
      '应当直接调高中心均值线'
    ],
    answer: 1,
    explanation: '控制图失控判据：①任意一点超出上下控制界限；②连续7个点落在均值同一侧（七点规则），或连续7点呈单调上升/下降趋势！'
  },
  {
    id: 'q-qrg-6',
    chapterId: 13,
    category: '质量资源沟通干系人',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '关于项目资源管理中的“控制资源”和“管理团队”两个过程，下列说法正确的是（ ）。',
    options: [
      '控制资源既管理设备材料等实物资源，也管理项目团队成员绩效',
      '控制资源仅针对实物资源（监控过程组），而管理团队针对人力资源（执行过程组）',
      '管理团队属于监控过程组，控制资源属于执行过程组',
      '两者都是规划过程组的活动'
    ],
    answer: 1,
    explanation: '超级高频大坑：控制资源（监控）只管实物资源（设备/机房/材料）；管理团队（执行）管人、解冲突、给反馈！'
  },
  {
    id: 'q-qrg-7',
    chapterId: 13,
    category: '质量资源沟通干系人',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '两名核心架构师就数据库选型发生激烈争执，项目经理组织双方列出业务指标、性能测试数据和成本约束，共同分析权衡后达成一致双赢技术方案。项目经理采用的冲突解决策略是（ ）。',
    options: ['缓和/包容', '妥协/调解', '强迫/命令', '合作/解决问题'],
    answer: 3,
    explanation: '合作/解决问题（Collaborate/Problem Solve）是冲突管理中最推崇的策略，通过公开对话与综合多方视角达成持久双赢共识！'
  },
  {
    id: 'q-qrg-8',
    chapterId: 13,
    category: '质量资源沟通干系人',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '根据塔克曼（Tuckman）团队建设五阶段理论，团队成员开始围绕技术方案和工作方式产生摩擦、互不信任、争执增多的阶段是（ ）。',
    options: ['形成阶段', '震荡阶段', '规范阶段', '发挥阶段'],
    answer: 1,
    explanation: '塔克曼五阶段：形成（客气拘谨）→ 震荡（分歧冲突频发）→ 规范（建立默契规则）→ 发挥（高绩效协同）→ 解散。'
  },
  {
    id: 'q-qrg-9',
    chapterId: 13,
    category: '质量资源沟通干系人',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '根据赫茨伯格的双因素理论，良好的办公环境、基本工资和公司考勤制度属于（ ），而项目成就感、晋升机会与职业成长属于（ ）。',
    options: [
      '激励因素；保健因素',
      '保健因素；激励因素',
      '生理需求；安全需求',
      'X理论；Y理论'
    ],
    answer: 1,
    explanation: '保健因素（工资/环境/制度）缺了会严重不满，但给足了也不会持续激发干劲；激励因素（成就/认可/成长/责任）才能真正激发内驱力！'
  },
  {
    id: 'q-qrg-10',
    chapterId: 14,
    category: '质量资源沟通干系人',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某信息系统项目原有 1 名项目经理和 5 名研发人员，中期因业务扩展又新加入 2 名测试人员。请问该项目的潜在沟通渠道增加了（ ）条。',
    options: ['13', '15', '28', '11'],
    answer: 0,
    explanation: '原人数 n₁ = 1 + 5 = 6，原渠道 = 6×5/2 = 15条；新人数 n₂ = 6 + 2 = 8，新渠道 = 8×7/2 = 28条；新增渠道 = 28 - 15 = 13条！',
    memoryHook: '看清是否已含项目经理，再看清问“总数”还是“新增”！'
  },
  {
    id: 'q-qrg-11',
    chapterId: 14,
    category: '质量资源沟通干系人',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某跨国大型项目有上千名分散在全球的干系人，项目团队将海量制度文档、培训视频和版本说明发布在企业内部知识门户网站上，供大家按需自行登录查阅下载。这属于（ ）。',
    options: ['交互式沟通', '推式沟通', '拉式沟通', '非正式沟通'],
    answer: 2,
    explanation: '拉式沟通（Pull Communication）适用于信息量极大或受众极其庞大的场景（如门户网站、知识库、电子学习平台），由接收方自主拉取。'
  },
  {
    id: 'q-qrg-12',
    chapterId: 17,
    category: '质量资源沟通干系人',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在干系人分析的“权力/利益方格”中，针对【高权力、低利益】的干系人（例如不直接参与项目日常但掌握预算审批的集团副总裁），项目经理应采取的策略是（ ）。',
    options: ['重点管理', '令其满意', '随时告知', '监督'],
    answer: 1,
    explanation: '权力/利益方格四象限：高权高利=重点管理；高权低利=令其满意；低权高利=随时告知；低权低利=监督。',
    memoryHook: '高权低利大领导，别惹麻烦“令其满意”！'
  },

  // ========== 6. 风险采购配置高级 ==========
  {
    id: 'q-rpc-1',
    chapterId: 15,
    category: '风险采购配置高级',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '为了应对某核心模块采用全新未验证开源框架可能导致的延期威胁，项目经理决定改用团队极其熟悉的成熟技术框架，彻底消除该技术风险。这种威胁应对策略属于（ ）。',
    options: ['转移', '减轻', '规避', '接受'],
    answer: 2,
    explanation: '改变项目管理计划（换成熟方案、砍掉高危功能、延长工期）彻底消除威胁或保护项目免受影响，属于【规避（Avoid）】。'
  },
  {
    id: 'q-rpc-2',
    chapterId: 15,
    category: '风险采购配置高级',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '公司为某大型政务数据中心硬件设备购买了意外险，并与专业集成商签订了固定总价合同将施工延期罚款责任转给集成商。这种风险应对策略属于（ ）。',
    options: ['规避', '转移', '减轻', '上报'],
    answer: 1,
    explanation: '购买保险、履约保函、签固定总价外包合同把威胁的财务后果转嫁给第三方，属于【转移（Transfer）】！'
  },
  {
    id: 'q-rpc-3',
    chapterId: 15,
    category: '风险采购配置高级',
    difficulty: '进阶',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在定量风险分析过程中，用来比较不同风险因素对项目总成本或总工期影响敏感程度的典型图形工具是（ ）。',
    options: ['帕累托图', '龙卷风图', '因果图', '控制图'],
    answer: 1,
    explanation: '敏感性分析（定量风险分析工具）最典型的表现形式就是“龙卷风图”，横条越长代表该风险对项目目标的影响越敏感！'
  },
  {
    id: 'q-rpc-5',
    chapterId: 16,
    category: '风险采购配置高级',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某信息系统项目需求规格极其明确、无重大技术不确定性，买方希望将成本超支风险最大限度转移给卖方，最适合签订（ ）。',
    options: ['固定总价合同（FFP）', '成本加固定费用合同（CPFF）', '成本加激励费用合同（CPIF）', '工料合同（T&M）'],
    answer: 0,
    explanation: '需求极明确时签固定总价合同（FFP），价格锁死，卖方承担最大成本风险，买方风险最小！'
  },
  {
    id: 'q-rpc-6',
    chapterId: 16,
    category: '风险采购配置高级',
    difficulty: '进阶',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在签订总价加激励费用合同（FPIF）时，约定目标成本100万、目标费用10万、目标价格110万、最高限价122万，买卖双方超支分担比例为 60:40（买方60%，卖方40%）。则总体假设点（PTA）为（ ）。',
    options: ['115 万元', '120 万元', '122 万元', '118 万元'],
    answer: 1,
    explanation: 'PTA = (最高限价 - 目标价格) / 买方分担比例 + 目标成本 = (122 - 110) / 0.6 + 100 = 12 / 0.6 + 100 = 20 + 100 = 120 万元！'
  },
  {
    id: 'q-rpc-7',
    chapterId: 16,
    category: '风险采购配置高级',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在《信息系统项目管理师教程（第4版）》中，采购合同的行政关闭（采购关闭）是在哪个过程中完成的？',
    options: ['规划采购管理', '实施采购', '控制采购', '结束采购'],
    answer: 2,
    explanation: '第4版教材（对标PMBOK第6/7版）取消了独立的“结束采购”过程，将“采购关闭”作为【控制采购】过程的输出！'
  },
  {
    id: 'q-rpc-9',
    chapterId: 19,
    category: '风险采购配置高级',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在软件配置管理中，用于存放项目各阶段经正式评审通过的基线产品、由配置管理员严格管控修改权限的配置库是（ ）。',
    options: ['开发库（动态库）', '受控库（主库）', '产品库（静态库）', '临时库'],
    answer: 1,
    explanation: '三大配置库：开发库（程序员自由修改）→ 受控库/主库（存放基线，CMO严控检出检入）→ 产品库/静态库（存放最终交付品，只读）。'
  },
  {
    id: 'q-rpc-10',
    chapterId: 19,
    category: '风险采购配置高级',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某需求规格说明书正式发布版本为 V1.2，现因批准变更正在由分析人员修改中，按国家规范配置项版本号规则，其当前版本号应标识为（ ）。',
    options: ['V0.12', 'V1.21', 'V1.3', 'V2.0'],
    answer: 1,
    explanation: '版本号规则：草稿 0.YZ；正式发布 X.Y；正在修改状态 X.YZ（如1.2进入修改态变为 1.21，修改评审通过后再升级为正式版 1.3）。',
    memoryHook: '草0.YZ，正X.Y，改X.YZ！'
  },
  {
    id: 'q-rpc-12',
    chapterId: 20,
    category: '风险采购配置高级',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '下列关于项目、项目集和项目组合的说法，不正确的是（ ）。',
    options: [
      '项目集是一组相互关联且被协调管理的项目，旨在获得单独管理无法获得的协同收益',
      '项目组合中的各个项目或项目集必须存在直接的技术依赖关系',
      '项目组合管理重在“做正确的事”，确保投资与组织战略对齐',
      '单项目管理更关注在既定约束内“把事情做对”'
    ],
    answer: 1,
    explanation: '项目集要求内部子项目【必须相互关联】；而项目组合里的项目/项目集/运营【彼此不一定有技术关联】，只要共享组织资源、服务同一战略即可！'
  },

  // ========== 7. 八大绩效域与12原则 ==========
  {
    id: 'q-pd-1',
    chapterId: 6,
    category: '八大绩效域与12原则',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '《信息系统项目管理师教程（第4版）》引入了 12 项项目管理原则。某项目经理针对仅 5 人的轻量小程序项目，精简了冗长的十余份传统文档模板，只保留核心需求和看板流程。这最直接体现了哪项原则？',
    options: ['驾驭复杂性', '根据环境进行裁剪', '优化风险应对', '聚焦于价值'],
    answer: 1,
    explanation: '“根据环境进行裁剪（Tailoring）”强调不搞教条主义，依据项目规模、复杂度和环境灵活选用最合适的方法与文档。'
  },
  {
    id: 'q-pd-3',
    chapterId: 18,
    category: '八大绩效域与12原则',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在“不确定性绩效域”中，针对需求概念定义不统一（概念模糊）和未来场景不清晰（情景模糊），以下最恰当的应对措施分别是（ ）。',
    options: [
      '增加预算；购买保险',
      '制定统一术语词汇表明确定义；通过渐进明细、实验与原型验证探索',
      '直接采用瀑布模型一次性冻结需求；禁止变更',
      '上报高层要求延期；缩减测试轮次'
    ],
    answer: 1,
    explanation: '第4版第18章高频考点：概念模糊→统一明确术语定义；情景模糊→渐进明细、原型法、实验探索！'
  },
  {
    id: 'q-pd-5',
    chapterId: 18,
    category: '八大绩效域与12原则',
    difficulty: '进阶',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在“规划绩效域”中，关于项目估算的四个关键维度，以下表述正确的是（ ）。',
    options: [
      '区间、准确度、精确度、信心',
      '范围、进度、成本、质量',
      '乐观、悲观、最可能、方差',
      '提前、滞后、吞吐量、周期'
    ],
    answer: 0,
    explanation: '规划绩效域明确项目估算受四个方面影响：区间（范围跨度）、准确度（接近真值程度）、精确度（细节粒度）和信心（基于经验把握度）。'
  },
  {
    id: 'q-pd-6',
    chapterId: 18,
    category: '八大绩效域与12原则',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在“开发方法和生命周期绩效域”中，下列不属于四种典型“交付节奏”的是（ ）。',
    options: ['一次性交付', '多次交付', '定期交付', '延迟交付'],
    answer: 3,
    explanation: '四种交付节奏：一次性交付、多次交付、定期交付、持续交付（没有延迟交付）。'
  },
  {
    id: 'q-pd-8',
    chapterId: 18,
    category: '八大绩效域与12原则',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在“团队绩效域”中，提倡项目经理移除团队障碍、赋权成员、关注成员成长而非命令式微观管控的领导风格被称为（ ）。',
    options: ['指令型领导力', '独裁型领导力', '服务型领导力', '放任型领导力'],
    answer: 2,
    explanation: '第4版极度推崇“服务型领导力”（Servant Leadership），尤其适用于敏捷和高知识型IT研发团队。'
  },
  {
    id: 'q-pd-9',
    chapterId: 18,
    category: '八大绩效域与12原则',
    difficulty: '进阶',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在“度量绩效域”中，制定有效度量指标应遵循 SMART 原则，其中字母 R 和 T 分别代表（ ）。',
    options: [
      'Realistic（现实的）和 Timely（及时的）',
      'Relevant（相关性）和 Time-bound（有时限的）',
      'Reliable（可靠的）和 Testable（可测试的）',
      'Repeatable（可重复的）和 Transparent（透明的）'
    ],
    answer: 1,
    explanation: 'SMART原则：Specific（具体）、Measurable（可衡量）、Achievable（可实现）、Relevant（相关性）、Time-bound（有时限）。'
  },
  {
    id: 'q-pd-10',
    chapterId: 6,
    category: '八大绩效域与12原则',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某新ERP系统技术上按期零缺陷上线，但因为未提前对老员工开展培训和业务引导，大家抵触使用新系统导致业务停滞。这最直接违背了 12 项原则中的（ ）。',
    options: [
      '为实现预期的未来状态而驱动变革',
      '优化风险应对',
      '将质量融入到过程和可交付物中',
      '驾驭复杂性'
    ],
    answer: 0,
    explanation: '“驱动变革”强调项目不只是上线软件，还要做好组织变革管理（宣传、培训、过渡引导），帮干系人平稳接受未来状态！'
  },

  // ========== 8. 计算与运筹学 ==========
  {
    id: 'q-math-1',
    chapterId: 10,
    category: '计算与运筹学',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某关键活动的乐观时间为 6 天，最可能时间为 9 天，悲观时间为 18 天。按三点估算（贝塔分布），该活动的期望工期和标准差分别是（ ）。',
    options: ['期望 10 天，标准差 2 天', '期望 11 天，标准差 2 天', '期望 10 天，标准差 3 天', '期望 9 天，标准差 2 天'],
    answer: 0,
    explanation: 'TE = (O + 4M + P)/6 = (6 + 4×9 + 18)/6 = 60/6 = 10天；标准差 σ = (P - O)/6 = (18 - 6)/6 = 2天！'
  },
  {
    id: 'q-math-2',
    chapterId: 10,
    category: '计算与运筹学',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某关键活动的期望工期为 10 天，标准差为 2 天。请问该活动在 12 天之内完工的概率约为（ ）。',
    options: ['68.26%', '84.13%', '95.46%', '50.00%'],
    answer: 1,
    explanation: '12天 = TE + 1σ。正态分布均值左侧占50%，均值到+1σ占 68.26%/2 = 34.13%，所以 ≤12天概率 = 50% + 34.13% = 84.13%！',
    memoryHook: '≤TE+1σ 必背：84.13%！≤TE+2σ：97.73%！'
  },
  {
    id: 'q-math-3',
    chapterId: 21,
    category: '计算与运筹学',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某企业生产甲、乙两种软件硬件一体机，每台甲获利 3 万元（耗A材料2吨、B材料1吨），每台乙获利 4 万元（耗A材料1吨、B材料2吨）。现有A材料 10 吨、B材料 11 吨，最大总利润为（ ）万元。',
    options: ['21', '24', '25', '27'],
    answer: 2,
    explanation: '列约束：2x + y ≤ 10，x + 2y ≤ 11。解方程组得交点：x=3，y=4。代入目标利润 Z = 3×3 + 4×4 = 9 + 16 = 25 万元！（端点(5,0)得15，(0,5.5)得22，均小于25）。'
  },
  {
    id: 'q-math-4',
    chapterId: 21,
    category: '计算与运筹学',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某公司考虑投资建设智能数据中心，投入 200 万元。预计市场景气概率 0.6（总收入 500 万元），市场低迷概率 0.4（总收入 150 万元）。则该投资方案的期望货币价值（EMV）净收益为（ ）万元。',
    options: ['160', '360', '200', '140'],
    answer: 0,
    explanation: '期望总收入 = 0.6×500 + 0.4×150 = 300 + 60 = 360万元；扣除初始投入 200万元，净收益 EMV = 360 - 200 = 160 万元！',
    memoryHook: '算EMV净收益千万别忘了减去初始投入！'
  },
  {
    id: 'q-math-5',
    chapterId: 21,
    category: '计算与运筹学',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某信息系统项目初始投资 100 万元（第0年），第1年净现金流 40 万元，第2年 50 万元，第3年 40 万元。不考虑折现，该项目的静态投资回收期为（ ）年。',
    options: ['2.00', '2.25', '2.50', '3.00'],
    answer: 1,
    explanation: '累计净现金流：第0年 -100，第1年 -60，第2年 -10，第3年 +30。静态回收期 = 2 + |-10| / 40 = 2.25 年！'
  },
  {
    id: 'q-math-6',
    chapterId: 11,
    category: '计算与运筹学',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某项目完工预算 BAC=200万元，当前 EV=80万元，AC=100万元。若要求项目仍按原预算 200 万元完工，则完工尚需绩效指数 TCPI 为（ ）。',
    options: ['0.80', '1.00', '1.20', '1.25'],
    answer: 2,
    explanation: 'TCPI = (BAC - EV) / (BAC - AC) = (200 - 80) / (200 - 100) = 120 / 100 = 1.20。含义：剩余每花1元钱必须干出1.2元的活才能不超原预算！'
  },
  {
    id: 'q-math-7',
    chapterId: 21,
    category: '计算与运筹学',
    difficulty: '进阶',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '4 个园区（A、B、C、D）需要铺设光缆实现全部连通，各园区之间铺设光缆成本（万元）为：AB=4，AC=2，AD=7，BC=3，BD=5，CD=6。请问最小总铺设成本为（ ）万元。',
    options: ['9', '10', '11', '12'],
    answer: 1,
    explanation: '最小生成树（避圈法）：按成本从小到大选 n-1=3 条边：①选AC(2)；②选BC(3)；③AB(4)会与AC-BC成环舍弃！④选BD(5)，此时4点全部连通！总成本 = 2 + 3 + 5 = 10 万元！'
  },
  {
    id: 'q-math-8',
    chapterId: 21,
    category: '计算与运筹学',
    difficulty: '进阶',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在年贴现率 i = 10% 的条件下，某项目第2年末预计获得净现金收入 121 万元，其折算到第0年的现值（PV）为（ ）万元。',
    options: ['100', '110', '98.5', '105'],
    answer: 0,
    explanation: '现值公式 PV = FV / (1 + i)^n = 121 / (1 + 0.1)² = 121 / 1.21 = 100 万元！'
  },

  // ========== 9. 法律法规与标准 ==========
  {
    id: 'q-law-2',
    chapterId: 24,
    category: '法律法规与标准',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '根据《招标投标法实施条例》，依法必须招标的项目，投标保证金不得超过招标项目估算价的（ ），履约保证金一般不得超过中标合同金额的（ ）。',
    options: ['2%；10%', '5%；10%', '2%；20%', '10%；20%'],
    answer: 0,
    explanation: '投标保证金上限 2%（一般最高不超80万元），履约保证金上限 10%！'
  },
  {
    id: 'q-law-3',
    chapterId: 24,
    category: '法律法规与标准',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某信息系统工程项目组织评标，关于评标委员会的组建，以下符合《招标投标法》规定的是（ ）。',
    options: [
      '由 4 名招标人代表和 4 名专家共 8 人组成',
      '由 2 名招标人代表和 5 名技术经济专家共 7 人组成',
      '由 3 名招标人代表和 2 名专家共 5 人组成',
      '由 1 名招标人代表和 2 名专家共 3 人组成'
    ],
    answer: 1,
    explanation: '评标委员会必须为【5人以上单数】，且技术经济专家不得少于总数的【2/3】！7人单数且 5/7 > 2/3 符合规定。'
  },
  {
    id: 'q-law-4',
    chapterId: 24,
    category: '法律法规与标准',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '甲公司（一级资质）与乙公司（二级资质）同专业组成联合体共同投标某政府信息系统项目，按照法律规定，该联合体的资质等级应按（ ）确定，双方对招标人承担（ ）。',
    options: [
      '一级；按份责任',
      '二级；连带责任',
      '一级；连带责任',
      '二级；按份责任'
    ],
    answer: 1,
    explanation: '联合体投标铁律：同一专业资质【就低不就高】（按二级），各方就中标项目向招标人承担【连带责任】！'
  },
  {
    id: 'q-law-5',
    chapterId: 24,
    category: '法律法规与标准',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '根据我国现行《专利法》（2021年施行），发明专利、外观设计专利、实用新型专利的保护期限自申请日起算分别为（ ）。',
    options: [
      '20年、10年、10年',
      '20年、15年、10年',
      '50年、20年、10年',
      '15年、15年、10年'
    ],
    answer: 1,
    explanation: '千万别记旧法！现行专利法已将外观设计延长至 15 年：发明20年、外观设计15年、实用新型10年！'
  },
  {
    id: 'q-law-6',
    chapterId: 24,
    category: '法律法规与标准',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '甲公司委托乙软件公司开发一套专属ERP系统，双方在委托开发合同中未约定该软件著作权的归属。开发完成后，该软件的著作权属于（ ）。',
    options: ['甲公司', '乙软件公司', '甲乙双方共有', '国家版权局'],
    answer: 1,
    explanation: '《计算机软件保护条例》规定：委托开发软件，无书面合同或合同未明确约定归属的，著作权由【受托人（实际开发者乙公司）】享有！'
  },
  {
    id: 'q-law-8',
    chapterId: 24,
    category: '法律法规与标准',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '根据《政府采购法》及其实施条例，政府采购合同自签订之日起（ ）内，采购人应当在省级以上人民政府财政部门指定的媒体上公告。',
    options: ['2个工作日', '5日', '15日', '30日'],
    answer: 0,
    explanation: '记住差异：中标通知书发出后 30 日内签合同；政府采购合同签订之日起【2个工作日内】公告（涉及国家秘密、商业秘密的除外）。'
  },

  // ========== 10. 专业英语 ==========
  {
    id: 'q-en-1',
    chapterId: 8,
    category: '专业英语',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '（ ）is a document issued by the project initiator or sponsor that formally authorizes the existence of a project and provides the project manager with the authority to apply organizational resources to project activities.',
    options: [
      'Project Management Plan',
      'Project Charter',
      'Scope Baseline',
      'Statement of Work'
    ],
    answer: 1,
    explanation: '抓关键词：issued by sponsor（发起人签发）+ formally authorizes the existence of a project（正式批准项目存在）→ 秒选 Project Charter（项目章程）！'
  },
  {
    id: 'q-en-2',
    chapterId: 9,
    category: '专业英语',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: 'The uncontrolled expansion to product or project scope without adjustments to time, cost, and resources is referred to as （ ）.',
    options: [
      'Progressive Elaboration',
      'Scope Baseline',
      'Scope Creep',
      'Validate Scope'
    ],
    answer: 2,
    explanation: '抓关键词：uncontrolled expansion to scope without adjustments（未调整时间成本资源而失控扩大范围）→ 秒选 Scope Creep（范围蔓延）！'
  },
  {
    id: 'q-en-3',
    chapterId: 10,
    category: '专业英语',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '（ ）is a schedule compression technique in which activities or phases normally done in sequence are performed in parallel for at least a portion of their duration.',
    options: [
      'Crashing',
      'Fast Tracking',
      'Resource Leveling',
      'Resource Smoothing'
    ],
    answer: 1,
    explanation: '抓关键词：schedule compression（进度压缩）+ normally done in sequence are performed in parallel（原本顺序改并行）→ 秒选 Fast Tracking（快速跟进）！'
  },
  {
    id: 'q-en-4',
    chapterId: 11,
    category: '专业英语',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: 'In Earned Value Management (EVM), if the Cost Performance Index (CPI) is 0.85 and the Schedule Performance Index (SPI) is 1.10, which statement is TRUE?',
    options: [
      'The project is over budget and behind schedule',
      'The project is under budget and ahead of schedule',
      'The project is over budget and ahead of schedule',
      'The project is under budget and behind schedule'
    ],
    answer: 2,
    explanation: 'CPI = 0.85 < 1 表示超支（over budget）；SPI = 1.10 > 1 表示进度超前（ahead of schedule）→ 选 C！'
  },
  {
    id: 'q-en-5',
    chapterId: 9,
    category: '专业英语',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '（ ）is the process of formalizing acceptance of the completed project deliverables by the customer or sponsor.',
    options: [
      'Control Quality',
      'Validate Scope',
      'Define Scope',
      'Close Project'
    ],
    answer: 1,
    explanation: '抓关键词：formalizing acceptance of deliverables by customer（客户正式验收可交付成果）→ 秒选 Validate Scope（确认范围）！'
  },
  {
    id: 'q-en-6',
    chapterId: 15,
    category: '专业英语',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: 'Which risk response strategy shifts the negative impact of a threat, along with ownership of the response, to a third party such as buying insurance?',
    options: ['Avoid', 'Mitigate', 'Transfer', 'Accept'],
    answer: 2,
    explanation: '抓关键词：shifts impact to a third party + buying insurance（买保险转嫁第三方）→ 秒选 Transfer（风险转移）！'
  },
  {
    id: 'q-en-7',
    chapterId: 16,
    category: '专业英语',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: 'Which type of procurement contract places the HIGHEST cost risk on the seller when the scope of work is well-defined?',
    options: [
      'Firm-Fixed-Price (FFP)',
      'Cost Plus Fixed Fee (CPFF)',
      'Cost Plus Percentage of Cost (CPPC)',
      'Time and Materials (T&M)'
    ],
    answer: 0,
    explanation: '抓关键词：HIGHEST cost risk on the seller（卖方承担最大成本风险）+ well-defined（范围明确）→ 固定总价合同 FFP！'
  },
  {
    id: 'q-en-8',
    chapterId: 18,
    category: '专业英语',
    difficulty: '进阶',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: 'According to the 4th edition textbook, a（ ）is a group of related activities that are critical for the effective delivery of project outcomes.',
    options: [
      'Process Group',
      'Project Performance Domain',
      'Work Breakdown Structure',
      'Change Control Board'
    ],
    answer: 1,
    explanation: '第4版核心英文定义：a group of related activities critical for effective delivery of project outcomes = Project Performance Domain（项目绩效域）！'
  },
  {
    id: 'q-en-10',
    chapterId: 12,
    category: '专业英语',
    difficulty: '进阶',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '（ ）is a structured, independent process used to determine if project activities comply with organizational and project policies, processes, and procedures.',
    options: [
      'Quality Audit',
      'Statistical Sampling',
      'Inspection',
      'Pareto Chart'
    ],
    answer: 0,
    explanation: '抓关键词：structured, independent process + comply with policies and processes（独立审查是否遵循过程规范）→ Quality Audit（质量审计）！'
  },
  {
    id: 'q-en-11',
    chapterId: 17,
    category: '专业英语',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: 'An individual, group, or organization that may affect, be affected by, or perceive itself to be affected by a decision, activity, or outcome of a project is called a（ ）.',
    options: ['Sponsor', 'Stakeholder', 'Vendor', 'Team Member'],
    answer: 1,
    explanation: '干系人（Stakeholder）的 PMBOK 官方英文标准定义，几乎隔年必考！'
  },

  // ========== 补充：第22章 组织通用治理 & 第23章 组织通用管理 ==========
  {
    id: 'q-org-1',
    chapterId: 22,
    category: '治理工程与标准',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在组织战略管理三阶段模型中，将组织战略转化为具体的年度目标、政策与资源配置并付诸行动的阶段是（ ）。',
    options: ['战略制定阶段', '战略实施阶段', '战略评价阶段', '战略审计阶段'],
    answer: 1,
    explanation: '组织战略管理包含三个阶段：战略制定（确定愿景、使命、SWOT与战略方案）、战略实施（建立年度目标、制定政策、配置资源与组织变革）、战略评价（检查战略基础、度量绩效与纠偏）。选B。',
    memoryHook: '战略三阶段：制定定方向 → 实施配资源 → 评价查偏差。'
  },
  {
    id: 'q-org-2',
    chapterId: 22,
    category: '治理工程与标准',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在平衡计分卡（BSC）的四个维度中，“员工数字化技能培训完成率、核心研发人员保留率、信息系统支撑度”主要属于（ ）维度。',
    options: ['财务维度', '客户维度', '内部业务流程维度', '学习与成长维度'],
    answer: 3,
    explanation: '平衡计分卡（BSC）四大维度：财务、客户、内部业务流程、学习与成长。人才能力、员工满意度、信息系统与组织文化属于“学习与成长”维度（最底层驱动力）。选D。',
    memoryHook: 'BSC 因果链：学习成长（人/系统）→ 内部流程 → 客户满意 → 财务收益。'
  },
  {
    id: 'q-org-3',
    chapterId: 22,
    category: '治理工程与标准',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在组织全面风险管理与内控“三道防线”模型中，负责独立开展内部审计、向董事会/审计委员会提供客观确认与咨询服务的是（ ）。',
    options: ['第一道防线（业务运营部门）', '第二道防线（风险管理与合规职能部门）', '第三道防线（内部审计部门）', '外部监管机构'],
    answer: 2,
    explanation: '组织内控三道防线：第一道是业务/项目一线运营部门（直接承担与管理风险）；第二道是风险管理、合规与质量控制部门（定规则与监督）；第三道是独立内部审计部门（独立评估并直接向治理层汇报）。选C。',
    memoryHook: '三道防线：一业务、二风控合规、三独立内审。'
  },
  {
    id: 'q-org-4',
    chapterId: 22,
    category: '治理工程与标准',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在平衡计分卡（BSC）的四个维度中，“客户投诉处理满意度、市场份额、新客户获取率”主要属于（ ）维度。',
    options: ['财务维度', '客户维度', '内部业务流程维度', '学习与成长维度'],
    answer: 1,
    explanation: '市场份额、客户保持率、新客户获取率、客户满意度与客户盈利能力是平衡计分卡“客户维度”的五大核心结果指标。选B。'
  },
  {
    id: 'q-org-5',
    chapterId: 22,
    category: '治理工程与标准',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某企业利用 SWOT 矩阵进行战略分析，若发现自身具备“领先的 AI 算法研发优势（S）”，同时面临“行业竞争对手恶意低价倾销威胁（T）”，最适合采取的战略组合是（ ）。',
    options: ['SO 增长型战略', 'WO 扭转型战略', 'ST 多种经营/防御反击战略', 'WT 防御型/收缩战略'],
    answer: 2,
    explanation: 'SWOT 四种战略组合：SO（优势+机会=增长型）、WO（劣势+机会=扭转型）、ST（优势+威胁=多种经营/抗衡威胁）、WT（劣势+威胁=防御收缩）。题干为优势 S 应对威胁 T，对应 ST 战略。选C。',
    memoryHook: 'S优势 W劣势 O机会 T威胁，按字母两两配对秒选。'
  },
  {
    id: 'q-org-6',
    chapterId: 22,
    category: '治理工程与标准',
    difficulty: '进阶',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '下列关于组织绩效评价中关键绩效指标（KPI）与目标与关键成果（OKR）的比较中，说法正确的是（ ）。',
    options: [
      'OKR 主要用于直接计算员工月度奖金与淘汰考核',
      'KPI 侧重对既定关键产出指标的量化考核，OKR 更强调自下而上对齐富有挑战性的目标与透明协同',
      'KPI 不需要与组织战略目标挂钩',
      'OKR 要求所有关键结果（KR）必须不可量化'
    ],
    answer: 1,
    explanation: 'KPI 侧重结果考核、常与薪酬绩效直接挂钩；OKR（Objectives and Key Results）强调目标聚焦、公开透明、挑战性成长与敏捷对齐，且 KR 同样要求可衡量。选B。'
  },
  {
    id: 'q-org-7',
    chapterId: 22,
    category: '治理工程与标准',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在组织财务管理中，反映企业在某一特定日期财务状况（资产、负债和所有者权益）的会计报表是（ ）。',
    options: ['利润表（损益表）', '现金流量表', '资产负债表', '成本预算表'],
    answer: 2,
    explanation: '资产负债表反映企业在“某一特定日期（时点）”的资产、负债与所有者权益静态状况（资产=负债+所有者权益）；利润表反映一定会计期间的经营成果；现金流量表反映一定期间现金流入流出。选C。'
  },
  {
    id: 'q-org-8',
    chapterId: 23,
    category: '治理工程与标准',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '业务流程优化的 ESIA 四步法则中，正确的先后执行顺序是（ ）。',
    options: [
      '自动化(Automate) → 简化(Simplify) → 整合(Integrate) → 清除(Eliminate)',
      '清除(Eliminate) → 简化(Simplify) → 整合(Integrate) → 自动化(Automate)',
      '简化(Simplify) → 清除(Eliminate) → 自动化(Automate) → 整合(Integrate)',
      '整合(Integrate) → 清除(Eliminate) → 简化(Simplify) → 自动化(Automate)'
    ],
    answer: 1,
    explanation: 'ESIA 流程优化法则严格按“清除（砍掉非增值环节）→ 简化（化繁为简）→ 整合（合并碎片流程）→ 自动化（最后才上IT系统提速）”执行，严禁把低效糟糕的流程直接自动化！选B。',
    memoryHook: 'ESIA 顺序不能反：先清、再简、后合、最后自动！'
  },
  {
    id: 'q-org-9',
    chapterId: 23,
    category: '治理工程与标准',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在野中郁次郎提出的知识管理 SECI 转化模型中，新员工通过“师徒制跟岗观察、现场实操模仿”掌握老专家未成文的实操经验，属于（ ）。',
    options: ['社会化（潜移默化，隐性→隐性）', '外化（外部明示，隐性→显性）', '组合化（汇总组合，显性→显性）', '内化（内部升华，显性→隐性）'],
    answer: 0,
    explanation: 'SECI 四阶段：①社会化/潜移默化（隐性→隐性，如师徒带教、现场体验）；②外化/外部明示（隐性→显性，如写手册/写案例）；③组合化/汇总组合（显性→显性，如整理归档、建知识库）；④内化/内部升华（显性→隐性，如读手册并在实战中融会贯通）。选A。',
    memoryHook: 'SECI 潜外汇内：隐→隐(潜)、隐→显(外)、显→显(汇)、显→隐(内)。'
  },
  {
    id: 'q-org-10',
    chapterId: 23,
    category: '治理工程与标准',
    difficulty: '高频真题',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '某公司将分散在各项目部的《项目复盘报告》《标准合同模板》和《运维SOP》进行分类编目、整合提炼，建成全公司统一的在线知识库。这一过程属于 SECI 模型中的（ ）。',
    options: ['社会化（潜移默化）', '外化（外部明示）', '组合化（汇总组合）', '内化（内部升华）'],
    answer: 2,
    explanation: '将已有的多种显性知识文档（报告、模板、SOP）整理、分类、汇总形成更系统化的显性知识库，属于“显性→显性”的组合化（汇总组合，Combination）。选C。'
  },
  {
    id: 'q-org-11',
    chapterId: 23,
    category: '治理工程与标准',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '关于业务流程重组（BPR）与业务流程改进（BPI）的对比，下列说法中不正确的是（ ）。',
    options: [
      'BPR 强调对业务流程进行根本性再思考和彻底性再设计，风险较高、变动剧烈',
      'BPI 强调在现有流程基础上循序渐进地持续改进，风险较低、易于组织接受',
      'BPR 通常自上而下强力推行，追求绩效的跨越式巨变',
      'BPI 必须彻底推翻原有组织架构并由外部咨询团队强制重建'
    ],
    answer: 3,
    explanation: 'BPI（业务流程改进）是在现有流程与组织框架内渐进式优化、局部降本增效，风险低、阻力小；彻底推翻原有流程与架构重塑的是 BPR（业务流程重组）。因此 D 错误，选D。'
  },
  {
    id: 'q-org-12',
    chapterId: 23,
    category: '治理工程与标准',
    difficulty: '基础',
    source: '历年高频真题同源',
    examSession: '高频同源',
    stem: '在组织文化建设中，企业办公环境、统一着装、Logo 标识与公开行为规范属于组织文化三层次中的（ ）。',
    options: ['物质层（表层/器物层）', '制度层（行为规范层）', '精神层（核心价值观层）', '战略层'],
    answer: 0,
    explanation: '组织文化通常由外到内分为三层：物质层（看得见摸得着的办公环境、标识、产品外观等表层文化）、制度层（规章制度与流程机制）、精神层（最核心的价值观、使命与经营哲学）。选A。'
  }
];
