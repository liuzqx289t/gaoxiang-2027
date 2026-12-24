export interface SectionImportance {
  stars: 1 | 2 | 3 | 4 | 5;
  label: '历年必考' | '高频常考' | '常考基础' | '了解即可' | '低频选读';
  freqNote: string;
}

export const SECTION_STAR_LEGEND: { stars: string; label: string; desc: string }[] = [
  { stars: '★★★★★', label: '历年必考', desc: '几乎每期选择/计算/案例/论文必现' },
  { stars: '★★★★', label: '高频常考', desc: '2021-2026 真题多次出现的核心考点' },
  { stars: '★★★', label: '常考基础', desc: '常规轮考 1-2 题，掌握表格结论即可' },
  { stars: '★★', label: '了解即可', desc: '出题频率较低，记住关键词与对比结论' }
];

// 根据 2021-2026 真题题库分布与《教程（第4版）》考纲权重诚实评定（覆盖全 24 章 85 小节）
export const SECTION_IMPORTANCE: Record<string, SectionImportance> = {
  // 第1章 信息化发展（选择 3-5 分）
  'ch1-s1': { stars: 3, label: '常考基础', freqNote: '选择常考：信息质量7属性、六要素定位' },
  'ch1-s2': { stars: 4, label: '高频常考', freqNote: '第4版高频：新基建三类与数字中国2522' },
  'ch1-s3': { stars: 3, label: '常考基础', freqNote: '选择常考：数字经济四化与数字化转型' },

  // 第2章 信息技术发展（选择 5-8 分）
  'ch2-s1': { stars: 4, label: '高频常考', freqNote: '高频选择：OSI七层、交换机/路由器、TCP/UDP' },
  'ch2-s2': { stars: 4, label: '高频常考', freqNote: '高频选择：物联网三层、IaaS/PaaS/SaaS' },
  'ch2-s3': { stars: 4, label: '高频常考', freqNote: '高频选择：大数据5V价值密度低、联盟链特征' },
  'ch2-s4': { stars: 3, label: '常考基础', freqNote: '新趋势选择：AI大模型与VR/AR/数字孪生' },

  // 第3章 信息系统治理（选择 2-4 分）
  'ch3-s1': { stars: 4, label: '高频常考', freqNote: '高频辨析：IT治理(EDM) vs IT管理' },
  'ch3-s2': { stars: 3, label: '常考基础', freqNote: '选择常考：IT治理三大目标与核心领域' },
  'ch3-s3': { stars: 3, label: '常考基础', freqNote: '选择常考：IT审计独立性、四阶段与穿行测试' },

  // 第4章 信息系统管理（选择 3-5 分）
  'ch4-s1': { stars: 3, label: '常考基础', freqNote: '选择常考：战略三角与BSP/U-C矩阵' },
  'ch4-s2': { stars: 5, label: '历年必考', freqNote: '第4版超高频：DCMM 5级与8大能力域' },
  'ch4-s3': { stars: 4, label: '高频常考', freqNote: '高频选择：事件vs问题管理、等保2.0定级测评' },

  // 第5章 信息系统工程（选择 4-6 分）
  'ch5-s1': { stars: 4, label: '高频常考', freqNote: '高频选择：微服务架构与黑白盒测试方法' },
  'ch5-s2': { stars: 4, label: '高频常考', freqNote: '高频辨析：CMMI 5级（已定义级 vs 稳健级）' },
  'ch5-s3': { stars: 4, label: '高频常考', freqNote: '高频选择：ITSS四要素（人过技资）与OLAP' },
  'ch5-s4': { stars: 4, label: '高频常考', freqNote: '高频选择：RPO/RTO容灾与数字签名机制' },

  // 第6章 项目管理概论（三科基石，4-6 分）
  'ch6-s1': { stars: 4, label: '高频常考', freqNote: '高频选择：项目特征、项目集/组合层级与PM角色' },
  'ch6-s2': { stars: 5, label: '历年必考', freqNote: '年年必考：5种组织结构权力对比与PMO三型' },
  'ch6-s3': { stars: 4, label: '高频常考', freqNote: '高频选择：预测/迭代/增量/敏捷/混合型选型' },
  'ch6-s4': { stars: 5, label: '历年必考', freqNote: '第4版灵魂：价值交付系统与12项项目管理原则' },

  // 第7章 项目立项管理（选择+案例，3-5 分）
  'ch7-s1': { stars: 3, label: '常考基础', freqNote: '选择常考：立项四阶段与项目建议书内容' },
  'ch7-s2': { stars: 4, label: '高频常考', freqNote: '高频选择：机会/初步/详细可研五维论证' },
  'ch7-s3': { stars: 3, label: '常考基础', freqNote: '选择常考：第三方评估与承建方投标立项' },

  // 第8章 项目整合管理（三科超级核心，8-12 分）
  'ch8-s1': { stars: 4, label: '高频常考', freqNote: '高频选择：章程批准权、管理计划 vs 项目文件' },
  'ch8-s2': { stars: 4, label: '高频常考', freqNote: '选择+案例：缺陷补救/纠正/预防、经验教训' },
  'ch8-s3': { stars: 5, label: '历年必考', freqNote: '历年必考：工作绩效数据→信息→报告唯一出处' },
  'ch8-s4': { stars: 5, label: '历年必考', freqNote: '三科王炸：整体变更控制8步法与CCB/收尾' },

  // 第9章 项目范围管理（三科超级核心，8-12 分）
  'ch9-s1': { stars: 4, label: '高频常考', freqNote: '高频选择：产品vs项目范围与需求收集工具' },
  'ch9-s2': { stars: 4, label: '高频常考', freqNote: '选择+案例：需求跟踪矩阵RTM与除外责任' },
  'ch9-s3': { stars: 5, label: '历年必考', freqNote: '历年必考：WBS五大法则与范围基准三件套' },
  'ch9-s4': { stars: 5, label: '历年必考', freqNote: '年年必考：控制质量→确认范围顺序与范围蔓延' },

  // 第10章 项目进度管理（选择+计算必考，10-15 分）
  'ch10-s1': { stars: 4, label: '高频常考', freqNote: '计算基础：里程碑(0天)与PDM提前/滞后量' },
  'ch10-s2': { stars: 4, label: '高频常考', freqNote: '选择+计算：PERT期望值/标准差与完工概率' },
  'ch10-s3': { stars: 5, label: '历年必考', freqNote: '计算必考：关键路径CPM、六标时、TF与FF' },
  'ch10-s4': { stars: 5, label: '历年必考', freqNote: '计算+案例：资源平衡vs平滑、赶工vs快速跟进' },

  // 第11章 项目成本管理（选择+挣值必考，10-15 分）
  'ch11-s1': { stars: 3, label: '常考基础', freqNote: '选择常考：沉没/机会成本与ROM估算精度' },
  'ch11-s2': { stars: 5, label: '历年必考', freqNote: '选择+案例：应急储备vs管理储备与成本基准BAC' },
  'ch11-s3': { stars: 5, label: '历年必考', freqNote: '计算必考：PV/EV/AC、CV/SV/CPI/SPI四象限' },
  'ch11-s4': { stars: 5, label: '历年必考', freqNote: '计算必考：典型/非典型EAC/ETC与TCPI公式' },

  // 第12章 项目质量管理（选择+案例+2026论文热点，6-10 分）
  'ch12-s1': { stars: 4, label: '高频常考', freqNote: '高频选择：质量vs等级、质量成本COQ四象限' },
  'ch12-s2': { stars: 3, label: '常考基础', freqNote: '选择常考：规划质量与质量测量指标' },
  'ch12-s3': { stars: 5, label: '历年必考', freqNote: '选择+案例：管理质量(QA)与独立质量审计' },
  'ch12-s4': { stars: 5, label: '历年必考', freqNote: '历年必考：控制质量(QC)、七大工具与七点规则' },

  // 第13章 项目资源管理（选择+案例，5-8 分）
  'ch13-s1': { stars: 4, label: '高频常考', freqNote: '高频选择：RACI矩阵铁律（唯一A）与团队章程' },
  'ch13-s2': { stars: 4, label: '高频常考', freqNote: '高频选择：塔克曼五阶段与建设团队' },
  'ch13-s3': { stars: 4, label: '高频常考', freqNote: '高频选择：马斯洛、双因素(保健/激励)与X-Y' },
  'ch13-s4': { stars: 4, label: '高频常考', freqNote: '高频辨析：冲突5策略与控制资源(仅实物)' },

  // 第14章 项目沟通管理（选择+案例，4-6 分）
  'ch14-s1': { stars: 4, label: '高频常考', freqNote: '高频计算：沟通渠道公式 n(n-1)/2 与5C原则' },
  'ch14-s2': { stars: 4, label: '高频常考', freqNote: '高频选择：交互式/推式/拉式三大沟通方法' },
  'ch14-s3': { stars: 3, label: '常考基础', freqNote: '选择常考：管理沟通 vs 监督沟通辨析' },

  // 第15章 项目风险管理（选择+案例+2026 AI安全论文，8-12 分）
  'ch15-s1': { stars: 3, label: '常考基础', freqNote: '选择常考：风险登记册、SWOT与PESTLE提示清单' },
  'ch15-s2': { stars: 4, label: '高频常考', freqNote: '高频计算：概率影响矩阵、龙卷风图与EMV决策' },
  'ch15-s3': { stars: 5, label: '历年必考', freqNote: '历年必考：威胁5策略(规转减接上)与机会5策略' },
  'ch15-s4': { stars: 5, label: '历年必考', freqNote: '2026热点：权变措施与AI数据安全/幻觉风险' },

  // 第16章 项目采购管理（选择+案例，5-8 分）
  'ch16-s1': { stars: 4, label: '高频常考', freqNote: '高频选择：自制/外购分析与RFI/RFQ/RFP辨析' },
  'ch16-s2': { stars: 5, label: '历年必考', freqNote: '选择+计算：三大合同风险天平与FPIF/PTA公式' },
  'ch16-s3': { stars: 4, label: '高频常考', freqNote: '高频选择：投标人会议合规与招投标关键节点' },
  'ch16-s4': { stars: 4, label: '高频常考', freqNote: '高频案例：分包红线、索赔谈判首选与采购关闭' },

  // 第17章 项目干系人管理（选择+案例+论文，4-7 分）
  'ch17-s1': { stars: 5, label: '历年必考', freqNote: '历年必考：权力/利益方格四象限与凸显模型' },
  'ch17-s2': { stars: 4, label: '高频常考', freqNote: '选择+案例：干系人参与度评估矩阵(C→D)' },
  'ch17-s3': { stars: 3, label: '常考基础', freqNote: '案例常考：化解一线抵制与动态识别新干系人' },

  // 第18章 项目绩效域（2025-2027 论文绝对核心，10-15 分）
  'ch18-s1': { stars: 4, label: '高频常考', freqNote: '第4版核心：八大绩效域总览与服务型领导力' },
  'ch18-s2': { stars: 4, label: '高频常考', freqNote: '高频选择：开发方法、交付节奏与混合型选型' },
  'ch18-s3': { stars: 4, label: '高频常考', freqNote: '高频选择：规划估算四维度与项目工作绩效域' },
  'ch18-s4': { stars: 5, label: '历年必考', freqNote: '2025论文核心：交付绩效域目标、协同与指标' },
  'ch18-s5': { stars: 5, label: '历年必考', freqNote: '2025-2027核心：度量6陷阱与不确定性/韧性' },

  // 第19章 配置与变更管理（选择+案例常考，4-7 分）
  'ch19-s1': { stars: 5, label: '历年必考', freqNote: '历年必考：开发/受控/产品三库权限与基线' },
  'ch19-s2': { stars: 5, label: '历年必考', freqNote: '历年必考：版本号规则(0.YZ / X.Y / X.YZ)' },
  'ch19-s3': { stars: 4, label: '高频常考', freqNote: '高频选择：FCA功能审计 vs PCA物理审计' },

  // 第20章 高级项目管理（选择，3-5 分）
  'ch20-s1': { stars: 4, label: '高频常考', freqNote: '高频辨析：项目/项目集(关联)/项目组合(战略)' },
  'ch20-s2': { stars: 3, label: '常考基础', freqNote: '选择常考：项目集管理5大绩效域与效益阶段' },
  'ch20-s3': { stars: 3, label: '常考基础', freqNote: '选择常考：OPM框架与量化管理基础' },

  // 第21章 项目管理科学基础（综合知识计算必考，4-6 分）
  'ch21-s1': { stars: 5, label: '历年必考', freqNote: '计算必考：最小生成树、最短路径与最大流' },
  'ch21-s2': { stars: 4, label: '高频常考', freqNote: '高频计算：二元线性规划交点求最值' },
  'ch21-s3': { stars: 4, label: '高频常考', freqNote: '高频计算：不确定型后悔值法与决策树EMV' },
  'ch21-s4': { stars: 4, label: '高频常考', freqNote: '高频计算：折现现值、NPV与动态回收期' },

  // 第22章 组织通用治理（选择，1-2 分）
  'ch22-s1': { stars: 2, label: '了解即可', freqNote: '低频选择：组织治理vs管理、三道防线' },
  'ch22-s2': { stars: 3, label: '常考基础', freqNote: '常考基础：平衡计分卡BSC四大维度（财客内学）' },

  // 第23章 组织通用管理（选择，1-2 分）
  'ch23-s1': { stars: 2, label: '了解即可', freqNote: '低频选择：BPR vs BPI 与 ESIA 优化顺序' },
  'ch23-s2': { stars: 3, label: '常考基础', freqNote: '常考基础：知识管理 SECI 四象限（潜外汇内）' },

  // 第24章 法律法规与标准规范（固定送分题，3-5 分）
  'ch24-s1': { stars: 5, label: '历年必考', freqNote: '固定送分：招投标5/10/15/20/30日与2%/10%' },
  'ch24-s2': { stars: 4, label: '高频常考', freqNote: '高频选择：政府采购6方式、10%添购与两法衔接' },
  'ch24-s3': { stars: 5, label: '历年必考', freqNote: '固定送分：软著50年、专利发20外15实10与权属' },
  'ch24-s4': { stars: 4, label: '高频常考', freqNote: '2026热点：网安/数安/个保法与五级标准体系' }
};

export function renderStars(stars: number): string {
  const n = Math.max(1, Math.min(5, Math.round(stars)));
  return '★'.repeat(n);
}
