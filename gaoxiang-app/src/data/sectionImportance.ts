export interface SectionImportance {
  stars: 1 | 2 | 3 | 4 | 5;
  label: '重点掌握' | '高频常考' | '常考基础' | '了解即可' | '低频选读';
  freqNote: string;
}

export const SECTION_STAR_LEGEND: { stars: string; label: string; desc: string }[] = [
  { stars: '★★★★★', label: '重点掌握', desc: '能复述、辨析并结合情境应用' },
  { stars: '★★★★', label: '高频常考', desc: '熟悉常见考法和易混概念' },
  { stars: '★★★', label: '常考基础', desc: '理解定义、分类及适用条件' },
  { stars: '★★', label: '了解即可', desc: '记住关键词与对比结论' },
  { stars: '★', label: '低频选读', desc: '先了解主题，复习时查漏补缺' }
];

// 严格对应《信息系统项目管理师教程（第4版）》全 24 章 120 个正式小节（不含章末“本章练习”）
// 节级星级为学习建议，不代表官方命题频率
export const SECTION_IMPORTANCE: Record<string, SectionImportance> = {
  // 第1章 信息化发展（5节）
  'ch1-s1': { stars: 3, label: '常考基础', freqNote: '选择常考：信息特征、质量7属性、国家信息化六要素' },
  'ch1-s2': { stars: 4, label: '高频常考', freqNote: '第4版高频：新基建三类、工业互联网平台体系四大层级、车联网' },
  'ch1-s3': { stars: 2, label: '了解即可', freqNote: '政策常识：农业农村现代化、两化融合与智能制造、消费互联网' },
  'ch1-s4': { stars: 4, label: '高频常考', freqNote: '第4版高频：数字经济四部分、数字政府五个新特征、智慧城市五级成熟度' },
  'ch1-s5': { stars: 3, label: '常考基础', freqNote: '选择常考：数字化转型驱动力与元宇宙特征' },

  // 第2章 信息技术发展（2节）
  'ch2-s1': { stars: 4, label: '高频常考', freqNote: '高频选择：OSI七层、TCP/UDP、存储RAID、数据库与信息安全' },
  'ch2-s2': { stars: 4, label: '高频常考', freqNote: '高频选择：物联网三层、云计算三模式、大数据5V、区块链、AI、VR' },

  // 第3章 信息系统治理（2节）
  'ch3-s1': { stars: 4, label: '高频常考', freqNote: '高频辨析：IT治理(EDM) vs IT管理、治理体系与COBIT/ITIL' },
  'ch3-s2': { stars: 3, label: '常考基础', freqNote: '选择常考：IT审计独立性、审计技术、四阶段流程与内容' },

  // 第4章 信息系统管理（2节）
  'ch4-s1': { stars: 3, label: '常考基础', freqNote: '选择常考：规划组织、设计实施、运维服务、持续改进' },
  'ch4-s2': { stars: 5, label: '重点掌握', freqNote: '第4版超高频：数据管理(DCMM 5级8域)、运维与等保2.0' },

  // 第5章 信息系统工程（4节）
  'ch5-s1': { stars: 4, label: '高频常考', freqNote: '高频选择：架构设计、需求工程、软件设计/测试与过程管理' },
  'ch5-s2': { stars: 4, label: '高频常考', freqNote: '高频选择：数据建模、数据标准化、数据运维、数据开发与安全' },
  'ch5-s3': { stars: 3, label: '常考基础', freqNote: '选择常考：网络/数据/软件/应用四类系统集成' },
  'ch5-s4': { stars: 4, label: '高频常考', freqNote: '高频选择：CIA三性、密码/签名、安全工程架构与容灾RPO/RTO' },

  // 第6章 项目管理概论（4节）
  'ch6-s1': { stars: 2, label: '了解即可', freqNote: '了解即可：PMBOK第1至第7版演进（从过程驱动到价值驱动）' },
  'ch6-s2': { stars: 5, label: '重点掌握', freqNote: '重点练习：项目特征、组织结构权力矩阵、PMO三型、EEF/OPA' },
  'ch6-s3': { stars: 3, label: '常考基础', freqNote: '选择常考：项目经理影响力范围与三方面关键技能' },
  'ch6-s4': { stars: 5, label: '重点掌握', freqNote: '第4版灵魂：12原则、5种生命周期、49过程、8绩效域与价值交付系统' },

  // 第7章 项目立项管理（3节）
  'ch7-s1': { stars: 3, label: '常考基础', freqNote: '选择常考：项目建议书定位与立项申请核心内容' },
  'ch7-s2': { stars: 4, label: '高频常考', freqNote: '高频选择：机会/初步/详细可研内容与五维论证' },
  'ch7-s3': { stars: 3, label: '常考基础', freqNote: '选择常考：第三方项目评估、决策与承建方投标立项' },

  // 第8章 项目整合管理（9节）
  'ch8-s1': { stars: 3, label: '常考基础', freqNote: '基础辨析：执行整合三层次、项目管理计划 vs 项目文件' },
  'ch8-s2': { stars: 3, label: '常考基础', freqNote: '框架概览：整合7过程组分布、裁剪因素与敏捷实践' },
  'ch8-s3': { stars: 4, label: '高频常考', freqNote: '高频选择：项目章程作用、发起人批准权与核心ITTO' },
  'ch8-s4': { stars: 4, label: '高频常考', freqNote: '高频选择：子管理计划/基准清单、引导/会议与启动会' },
  'ch8-s5': { stars: 4, label: '高频常考', freqNote: '选择+案例：可交付成果、工作绩效数据、变更请求发起' },
  'ch8-s6': { stars: 4, label: '高频常考', freqNote: '高频选择：显性/隐性知识、知识管理 vs 信息管理、经验教训登记册' },
  'ch8-s7': { stars: 5, label: '重点掌握', freqNote: '重点掌握：工作绩效数据→信息→报告唯一流转链' },
  'ch8-s8': { stars: 5, label: '重点掌握', freqNote: '三科王炸：整体变更控制8步流程、CCB职责与批准的变更请求' },
  'ch8-s9': { stars: 4, label: '高频常考', freqNote: '选择+案例：行政收尾 vs 合同收尾、最终报告与经验教训归档' },

  // 第9章 项目范围管理（8节）
  'ch9-s1': { stars: 3, label: '常考基础', freqNote: '基础辨析：产品范围 vs 项目范围及衡量依据' },
  'ch9-s2': { stars: 3, label: '常考基础', freqNote: '框架概览：范围6过程分布、裁剪因素与敏捷实践' },
  'ch9-s3': { stars: 3, label: '常考基础', freqNote: '选择常考：范围管理计划与需求管理计划核心内容' },
  'ch9-s4': { stars: 4, label: '高频常考', freqNote: '高频选择：需求收集工具(德尔菲/原型/QFD)与需求跟踪矩阵RTM' },
  'ch9-s5': { stars: 4, label: '高频常考', freqNote: '选择+案例：项目范围说明书核心要素与除外责任' },
  'ch9-s6': { stars: 5, label: '重点掌握', freqNote: '重点掌握：WBS分解原则、100%规则、控制账户与范围基准三件套' },
  'ch9-s7': { stars: 5, label: '重点掌握', freqNote: '重点练习：控制质量→确认范围先后顺序与核实/验收的可交付成果' },
  'ch9-s8': { stars: 5, label: '重点掌握', freqNote: '选择+案例：偏差分析、趋势分析、严防范围蔓延与镀金' },

  // 第10章 项目进度管理（8节）
  'ch10-s1': { stars: 3, label: '常考基础', freqNote: '基础概念：进度计划总要求与管理新实践' },
  'ch10-s2': { stars: 3, label: '常考基础', freqNote: '框架概览：进度6过程分布、裁剪与敏捷发布/迭代规划' },
  'ch10-s3': { stars: 3, label: '常考基础', freqNote: '选择常考：进度管理计划核心要素（计量单位/控制临界值）' },
  'ch10-s4': { stars: 4, label: '高频常考', freqNote: '选择+计算基础：滚动式规划、里程碑清单(持续时间为0)' },
  'ch10-s5': { stars: 4, label: '高频常考', freqNote: '计算基础：PDM四种依赖关系(FS/FF/SS/SF)、提前量与滞后量' },
  'ch10-s6': { stars: 5, label: '重点掌握', freqNote: '计算重点：类比/参数/三点估算(PERT)期望值、标准差与概率' },
  'ch10-s7': { stars: 5, label: '重点掌握', freqNote: '计算王牌：关键路径法CPM六标时、TF/FF、资源平衡vs平滑、压缩' },
  'ch10-s8': { stars: 4, label: '高频常考', freqNote: '选择+案例：进度偏差纠正、赶工与快速跟进落地控制' },

  // 第11章 项目成本管理（6节）
  'ch11-s1': { stars: 3, label: '常考基础', freqNote: '选择常考：直接/间接/可变/固定/沉没/机会成本与生命周期成本' },
  'ch11-s2': { stars: 3, label: '常考基础', freqNote: '框架概览：成本4过程分布、裁剪因素与敏捷估算' },
  'ch11-s3': { stars: 3, label: '常考基础', freqNote: '选择常考：成本管理计划核心要素（精确度/控制临界值）' },
  'ch11-s4': { stars: 4, label: '高频常考', freqNote: '高频选择：ROM/预算/确定性估算精度区间与四种估算技术' },
  'ch11-s5': { stars: 5, label: '重点掌握', freqNote: '选择+案例：成本基准BAC vs 项目总预算、应急储备 vs 管理储备' },
  'ch11-s6': { stars: 5, label: '重点掌握', freqNote: '计算王牌：EVM(PV/EV/AC/CV/SV/CPI/SPI/EAC/ETC/TCPI)' },

  // 第12章 项目质量管理（5节）
  'ch12-s1': { stars: 4, label: '高频常考', freqNote: '高频选择：质量vs等级、预防胜于检查、ISO 9000与质量管理理念' },
  'ch12-s2': { stars: 3, label: '常考基础', freqNote: '框架概览：质量3过程分布、裁剪因素与敏捷实践' },
  'ch12-s3': { stars: 4, label: '高频常考', freqNote: '高频选择：质量成本COQ四象限、质量管理计划与质量测量指标' },
  'ch12-s4': { stars: 5, label: '重点掌握', freqNote: '选择+案例：管理质量(QA)、质量审计、过程分析与面向X的设计' },
  'ch12-s5': { stars: 5, label: '重点掌握', freqNote: '重点掌握：控制质量(QC)、七大质量工具、七点规则与检查' },

  // 第13章 项目资源管理（8节）
  'ch13-s1': { stars: 4, label: '高频常考', freqNote: '高频选择：马斯洛、双因素、X-Y、期望理论与5种权力来源' },
  'ch13-s2': { stars: 3, label: '常考基础', freqNote: '框架概览：资源6过程分布、裁剪与敏捷自组织团队' },
  'ch13-s3': { stars: 4, label: '高频常考', freqNote: '高频选择：OBS/RBS/RAM/RACI责任分配矩阵(唯一A)与团队章程' },
  'ch13-s4': { stars: 3, label: '常考基础', freqNote: '选择常考：估算活动资源ITTO与资源分解结构' },
  'ch13-s5': { stars: 3, label: '常考基础', freqNote: '选择常考：预分派、谈判、招募、虚拟团队与资源日历' },
  'ch13-s6': { stars: 4, label: '高频常考', freqNote: '高频选择：塔克曼五阶段、集中办公、认可奖励与团队绩效评价' },
  'ch13-s7': { stars: 4, label: '高频常考', freqNote: '选择+案例：冲突管理5策略（合作/妥协/缓和/强迫/撤退）' },
  'ch13-s8': { stars: 4, label: '高频常考', freqNote: '高频辨析：控制资源仅针对“实物资源”（不针对人力资源）' },

  // 第14章 项目沟通管理（5节）
  'ch14-s1': { stars: 4, label: '高频常考', freqNote: '高频选择：沟通模型、正式/非正式分类、5C写作与沟通技巧' },
  'ch14-s2': { stars: 3, label: '常考基础', freqNote: '框架概览：沟通3过程分布、裁剪因素与敏捷透明沟通' },
  'ch14-s3': { stars: 4, label: '高频常考', freqNote: '计算重点：沟通渠道公式 n(n-1)/2 与三种沟通方法(交互/推/拉)' },
  'ch14-s4': { stars: 3, label: '常考基础', freqNote: '选择常考：管理沟通ITTO与有效沟通交付要点' },
  'ch14-s5': { stars: 3, label: '常考基础', freqNote: '选择辨析：管理沟通 vs 监督沟通边界与沟通效果评估' },

  // 第15章 项目风险管理（10节）
  'ch15-s1': { stars: 4, label: '高频常考', freqNote: '高频选择：风险属性(客观/随机/相对/可变)、分类与风险成本' },
  'ch15-s2': { stars: 3, label: '常考基础', freqNote: '框架概览：风险7过程分布、裁剪与敏捷迭代风险治理' },
  'ch15-s3': { stars: 3, label: '常考基础', freqNote: '选择常考：风险管理计划、RBS与概率/影响定义' },
  'ch15-s4': { stars: 4, label: '高频常考', freqNote: '选择+案例：头脑风暴/核查单/SWOT/PESTLE提示清单与风险登记册' },
  'ch15-s5': { stars: 4, label: '高频常考', freqNote: '高频选择：概率和影响矩阵、数据质量评估、气泡图与优先级排序' },
  'ch15-s6': { stars: 4, label: '高频常考', freqNote: '高频计算：敏感性分析(龙卷风图)、蒙特卡洛模拟、EMV与决策树' },
  'ch15-s7': { stars: 5, label: '重点掌握', freqNote: '重点掌握：威胁5策略(上报/规避/转移/减轻/接受)与机会5策略' },
  'ch15-s8': { stars: 4, label: '高频常考', freqNote: '选择+案例：执行风险应对责任人与预防风险流于形式' },
  'ch15-s9': { stars: 4, label: '高频常考', freqNote: '选择+案例：风险审计、技术绩效分析、储备分析与权变措施' },
  'ch15-s10': { stars: 2, label: '了解即可', freqNote: '综合示例：风险管理端到端实战流程对照' },

  // 第16章 项目采购管理（6节）
  'ch16-s1': { stars: 3, label: '常考基础', freqNote: '基础概念：采购协议本质与管理新实践' },
  'ch16-s2': { stars: 3, label: '常考基础', freqNote: '框架概览：采购3过程分布、裁剪与敏捷采购模式' },
  'ch16-s3': { stars: 4, label: '高频常考', freqNote: '高频选择：自制/外购分析、采购SOW、供方选择标准与RFI/RFQ/RFP' },
  'ch16-s4': { stars: 4, label: '高频常考', freqNote: '高频选择：投标人会议公平原则、评标与选定卖方' },
  'ch16-s5': { stars: 4, label: '高频常考', freqNote: '选择+案例：检查/审计、索赔争议解决顺序与合同收尾' },
  'ch16-s6': { stars: 5, label: '重点掌握', freqNote: '计算+案例重点：FFP/FPIF(PTA计算)/CPA/T&M合同风险与合同管理' },

  // 第17章 项目干系人管理（6节）
  'ch17-s1': { stars: 3, label: '常考基础', freqNote: '基础概念：干系人管理重要性与管理新实践' },
  'ch17-s2': { stars: 3, label: '常考基础', freqNote: '框架概览：干系人4过程分布、裁剪与敏捷协作' },
  'ch17-s3': { stars: 5, label: '重点掌握', freqNote: '重点掌握：权力/利益方格、凸显模型与干系人登记册' },
  'ch17-s4': { stars: 4, label: '高频常考', freqNote: '高频选择：干系人参与度评估矩阵（C→D）与参与计划' },
  'ch17-s5': { stars: 4, label: '高频常考', freqNote: '选择+案例：主动沟通、管理期望与处理干系人问题' },
  'ch17-s6': { stars: 3, label: '常考基础', freqNote: '选择辨析：管理 vs 监督干系人参与及策略动态调整' },

  // 第18章 项目绩效域（8节，第4版论文头号核心区！）
  'ch18-s1': { stars: 4, label: '高频常考', freqNote: '第4版核心：干系人绩效域要点、相互作用与执行效果检查' },
  'ch18-s2': { stars: 4, label: '高频常考', freqNote: '第4版核心：团队绩效域、仆人式领导与高绩效团队文化' },
  'ch18-s3': { stars: 5, label: '重点掌握', freqNote: '第4版核心：交付节奏、预测/迭代/增量/敏捷/混合生命周期选型' },
  'ch18-s4': { stars: 4, label: '高频常考', freqNote: '第4版核心：规划绩效域（一致性/整体性/适应性/递进明细）' },
  'ch18-s5': { stars: 4, label: '高频常考', freqNote: '第4版核心：项目工作绩效域（过程/物理资源/采购/知识管理）' },
  'ch18-s6': { stars: 5, label: '重点掌握', freqNote: '第4版核心：交付绩效域（价值交付、质量、范围与预期目标）' },
  'ch18-s7': { stars: 5, label: '重点掌握', freqNote: '第4版核心：度量绩效域（KPI/SMART、信息发射源、6大度量陷阱）' },
  'ch18-s8': { stars: 5, label: '重点掌握', freqNote: '第4版核心：不确定性绩效域（模糊性/复杂性/易变性/风险应对）' },

  // 第19章 配置与变更管理（3节）
  'ch19-s1': { stars: 5, label: '重点掌握', freqNote: '选择+案例重点：三大配置库权限、版本号规则、配置6活动与FCA/PCA' },
  'ch19-s2': { stars: 5, label: '重点掌握', freqNote: '选择+案例重点：变更原则、角色职责、工作程序、发布与回退计划' },
  'ch19-s3': { stars: 3, label: '常考基础', freqNote: '选择常考：项目文档分类（开发/产品/管理）与文档管理规则' },

  // 第20章 高级项目管理（5节）
  'ch20-s1': { stars: 4, label: '高频常考', freqNote: '高频选择：项目集特征、角色职责与5大绩效域（收益协同）' },
  'ch20-s2': { stars: 4, label: '高频常考', freqNote: '高频选择：项目组合与战略一致性、七项绩效域' },
  'ch20-s3': { stars: 3, label: '常考基础', freqNote: '选择常考：OPM框架要素与OPM成熟度模型' },
  'ch20-s4': { stars: 3, label: '常考基础', freqNote: '选择常考：量化项目管理、统计过程控制(SPC)与过程能力' },
  'ch20-s5': { stars: 4, label: '高频常考', freqNote: '高频辨析：CMMI 5级(持续优化)与PRINCE2(7原则/7主题/7流程)' },

  // 第21章 项目管理科学基础（2节）
  'ch21-s1': { stars: 4, label: '高频常考', freqNote: '高频计算：现值/终值/年值折现、NPV、IRR、静态/动态投资回收期' },
  'ch21-s2': { stars: 5, label: '重点掌握', freqNote: '运筹计算：线性规划、运输/指派、动态规划、图与网络、博弈与决策' },

  // 第22章 组织通用治理（3节）
  'ch22-s1': { stars: 2, label: '了解即可', freqNote: '了解即可：组织战略要素、定位与环境分析(SWOT/PEST)' },
  'ch22-s2': { stars: 3, label: '常考基础', freqNote: '选择常考：绩效计划/评估方法与平衡计分卡(BSC)四维度' },
  'ch22-s3': { stars: 2, label: '了解即可', freqNote: '了解即可：战略转型升级与数字化转型实施路径' },

  // 第23章 组织通用管理（4节）
  'ch23-s1': { stars: 2, label: '了解即可', freqNote: '了解即可：工作分析、招聘培训、薪酬管理与职业规划' },
  'ch23-s2': { stars: 3, label: '常考基础', freqNote: '选择常考：业务流程管理BPM、流程重组(BPR) vs 流程改进(BPI)' },
  'ch23-s3': { stars: 3, label: '常考基础', freqNote: '选择常考：显性/隐性知识与SECI四阶段转化模型' },
  'ch23-s4': { stars: 2, label: '了解即可', freqNote: '了解即可：4P/4C营销组合、营销环境与分析工具' },

  // 第24章 法律法规与标准规范（2节）
  'ch24-s1': { stars: 5, label: '重点掌握', freqNote: '重点掌握：招投标法(5/10/15/20/30日)、政采法、知识产权、网安/数安法' },
  'ch24-s2': { stars: 4, label: '高频常考', freqNote: '高频选择：国标/行标/地标/团标/企标层级、软件工程/新一代IT/ITSS标准' }
};

export function renderStars(stars: number): string {
  const n = Math.max(1, Math.min(5, Math.round(stars)));
  return '★'.repeat(n);
}
