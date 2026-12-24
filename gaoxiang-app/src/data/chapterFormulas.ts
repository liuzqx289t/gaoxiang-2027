export interface TextbookFormulaItem {
  id: string;
  sectionRef: string; // 官方教材小节编号，如 '10.6'
  name: string;
  formula: string;
  variables: string;
  examTip?: string;
  example?: string;
  source: string;
  priority: '必考' | '高频' | '常考';
}

// 严格依据《信息系统项目管理师教程（第4版）》提取的官方核心公式库
export const CHAPTER_FORMULAS: Record<number, TextbookFormulaItem[]> = {
  1: [
    {
      id: 'f-1-entropy',
      sectionRef: '1.1',
      name: '香农信息熵（不确定性度量）',
      formula: 'H(X) = −∑ [ pᵢ × log₂(pᵢ) ]',
      variables: 'pᵢ：事件 i 出现的概率；单位：比特（bit）。信息量越大，熵越低，不确定性越小。',
      examTip: '等概率事件（如抛硬币正反面各 0.5）熵最大：H = −(0.5×(−1) + 0.5×(−1)) = 1 bit。',
      source: '《教程（第4版）》第1.1.1节',
      priority: '常考'
    }
  ],
  2: [
    {
      id: 'f-2-availability',
      sectionRef: '2.1',
      name: '系统可用性指标（“几个9”）',
      formula: 'A = MTBF / (MTBF + MTTR)',
      variables: 'MTBF：平均无故障时间；MTTR：平均修复时间。',
      example: '99.9%（3个9）年停机 ≤ 8.76小时；99.99%（4个9）年停机 ≤ 52.6分钟；99.999%（5个9）年停机 ≤ 5.26分钟。',
      examTip: '提高 MTBF 或缩短 MTTR 都能提高系统可用性。',
      source: '《教程（第4版）》第2.1/4.2.2节',
      priority: '高频'
    },
    {
      id: 'f-2-raid',
      sectionRef: '2.1',
      name: 'RAID 阵列有效容量与容错数（n 块同容量 d 盘）',
      formula: 'RAID0: n·d (容0) ｜ RAID1: d (容n−1) ｜ RAID5: (n−1)·d (容1) ｜ RAID6: (n−2)·d (容2) ｜ RAID10: (n/2)·d (至少容1)',
      variables: 'n：磁盘块数（RAID5 需 n≥3，RAID6 与 RAID10 需 n≥4 且 RAID10 为偶数）。',
      example: '4 块 2TB 硬盘组 RAID5：有效容量 = (4−1)×2 = 6TB，允许坏 1 块盘。',
      source: '《教程（第4版）》第2.1.3节',
      priority: '常考'
    }
  ],
  5: [
    {
      id: 'f-5-cc',
      sectionRef: '5.1',
      name: '程序控制流图圈复杂度（McCabe）',
      formula: 'V(G) = E − N + 2 = P + 1',
      variables: 'E：边数；N：节点数；P：判定节点数（if/while/for 等分支节点）。',
      examTip: '白盒路径覆盖测试中，V(G) 给出线性独立路径的【最少测试用例数】。',
      example: '控制流图有 10 条边、8 个节点 → V(G) = 10 − 8 + 2 = 4。',
      source: '《教程（第4版）》第5.1.4节（软件测试基础）',
      priority: '常考'
    },
    {
      id: 'f-5-rel',
      sectionRef: '5.4',
      name: '系统可靠性（串联 vs 并联）',
      formula: '串联：R总 = R₁ × R₂ × … × Rₙ ｜ 并联：R总 = 1 − (1−R₁)(1−R₂)…(1−Rₙ)',
      variables: 'Rᵢ：第 i 个部件或子系统的可靠度（0 ≤ Rᵢ ≤ 1）。',
      example: '两个可靠度 0.9 的部件：串联 = 0.81（低于单个）；并联 = 1 − 0.1×0.1 = 0.99（显著提高）。',
      source: '《教程（第4版）》第5.4.2节（安全系统可靠性）',
      priority: '高频'
    }
  ],
  10: [
    {
      id: 'f-10-pert',
      sectionRef: '10.6',
      name: '三点估算（PERT 贝塔分布 & 三角分布）',
      formula: '贝塔：tₑ = (O + 4M + P) / 6 ｜ 三角：tₑ = (O + M + P) / 3 ｜ σ = (P − O) / 6 ｜ Var = σ²',
      variables: 'O：乐观时间；M：最可能时间；P：悲观时间；σ：标准差；Var：方差。',
      example: 'O=4，M=7，P=16 → 贝塔 tₑ = (4+28+16)/6 = 8天，σ = (16−4)/6 = 2天；±1σ 概率 68.26%，±2σ 为 95.46%，±3σ 为 99.73%。',
      examTip: '关键路径上多活动串联时，【方差直接相加再开方】：σ总 = √(σ₁² + σ₂² + … + σₙ²)，绝不能直接把 σ 相加！',
      source: '《教程（第4版）》第10.6.2节',
      priority: '必考'
    },
    {
      id: 'f-10-cpm',
      sectionRef: '10.7',
      name: '关键路径法（CPM）六标时与浮动时间',
      formula: 'EF = ES + DU ｜ LS = LF − DU ｜ TF = LS − ES = LF − EF ｜ FF = min(紧后活动ES) − EF',
      variables: 'ES/EF：最早开始/完成；LS/LF：最晚开始/完成；DU：持续时间；TF：总浮动时间；FF：自由浮动时间。',
      examTip: '关键路径上 TF = 0（正常不赶工前提下）；总浮动影响【总工期】，自由浮动仅影响【紧后活动最早开始】。',
      source: '《教程（第4版）》第10.7.2节',
      priority: '必考'
    },
    {
      id: 'f-10-crash',
      sectionRef: '10.7',
      name: '赶工成本斜率（单位工期压缩成本）',
      formula: '成本斜率 = (赶工成本 − 正常成本) / (正常工期 − 赶工工期)',
      variables: '只压缩【关键路径】上的活动，且优先压缩斜率最小（每省 1 天花钱最少）的活动。',
      example: '正常 10 天/10万，赶工 7 天/14.5万 → 斜率 = (14.5−10)/(10−7) = 1.5 万元/天。',
      source: '《教程（第4版）》第10.7.2节',
      priority: '高频'
    }
  ],
  11: [
    {
      id: 'f-11-budget',
      sectionRef: '11.5',
      name: '项目成本基准与总预算构成',
      formula: '成本基准（BAC）= 活动成本估算 + 应急储备 ｜ 项目总预算 = 成本基准 + 管理储备',
      variables: '应急储备应对“已知—未知”风险（PM 可动用）；管理储备应对“未知—未知”风险（需管理层审批）。',
      examTip: '计算挣值（EVM）时，BAC【不包含管理储备】！',
      source: '《教程（第4版）》第11.5.3节',
      priority: '必考'
    },
    {
      id: 'f-11-evm-base',
      sectionRef: '11.6',
      name: '挣值管理（EVM）四大绩效偏差与指数',
      formula: 'CV = EV − AC ｜ SV = EV − PV ｜ CPI = EV / AC ｜ SPI = EV / PV',
      variables: 'PV：计划值；EV：挣值（已完成工作的预算值）；AC：实际成本。',
      examTip: '永远把【EV 放前面】！CV/SV > 0（或 CPI/SPI > 1）为有利（省钱/提前）；< 0（或 < 1）为不利（超支/滞后）。',
      source: '《教程（第4版）》第11.6.2节',
      priority: '必考'
    },
    {
      id: 'f-11-evm-eac',
      sectionRef: '11.6',
      name: '完工尚需估算（ETC）与完工估算（EAC）',
      formula: '非典型：ETC = BAC − EV，EAC = AC + BAC − EV ｜ 典型：ETC = (BAC − EV)/CPI，EAC = BAC / CPI ｜ 综合：EAC = AC + (BAC − EV)/(CPI×SPI)',
      variables: 'VAC = BAC − EAC（完工偏差，> 0 预计结余，< 0 预计超支）。',
      example: 'BAC=100, EV=40, AC=50 → CPI=0.8。非典型 EAC=50+60=110；典型 EAC=100/0.8=125。',
      examTip: '题干写“偏差为一次性/已采取纠正措施”选非典型；写“保持当前效率/未改进”选典型。',
      source: '《教程（第4版）》第11.6.2节',
      priority: '必考'
    },
    {
      id: 'f-11-tcpi',
      sectionRef: '11.6',
      name: '完工尚需绩效指数（TCPI）',
      formula: '按原预算完工：TCPI = (BAC − EV) / (BAC − AC) ｜ 按新估算完工：TCPI = (BAC − EV) / (EAC − AC)',
      variables: '分子：剩余工作量；分母：剩余可用资金。',
      examTip: 'TCPI > 1 表示未来必须【提高】成本效率才能守住目标（>1 反而压力大，与 CPI 含义相反！）。',
      source: '《教程（第4版）》第11.6.2节',
      priority: '必考'
    }
  ],
  12: [
    {
      id: 'f-12-sigma',
      sectionRef: '12.5',
      name: '控制图控制限与西格玛质量水平',
      formula: 'CL = μ ｜ UCL = μ + 3σ ｜ LCL = μ − 3σ ｜ 3σ 合格率 = 99.73% ｜ 6σ = 99.99966% (3.4 DPMO)',
      variables: 'μ：过程均值；σ：标准差；UCL/LCL：上/下控制限（注意区别于客户要求的【规格限 USL/LSL】）。',
      examTip: '控制图失控判据：任一点超出 ±3σ 控制限，或连续【7 点】落在均值同一侧/持续上升下降。',
      source: '《教程（第4版）》第12.5.2节',
      priority: '高频'
    }
  ],
  14: [
    {
      id: 'f-14-channels',
      sectionRef: '14.3',
      name: '沟通渠道数量公式',
      formula: 'C = n(n − 1) / 2 ｜ 新增 k 人增加的渠道数 ΔC = k(2n + k − 1) / 2',
      variables: 'n：原干系人总人数（务必看清题干是否“包括项目经理本人”！）。',
      example: '6 人沟通渠道 = 6×5/2 = 15 条；新增 3 人（共 9 人）后 = 9×8/2 = 36 条，净增 21 条。',
      source: '《教程（第4版）》第14.3.2节',
      priority: '必考'
    }
  ],
  15: [
    {
      id: 'f-15-emv',
      sectionRef: '15.6',
      name: '期望货币价值（EMV）与决策树',
      formula: 'EMV = ∑(发生概率 pᵢ × 结果影响金额 xᵢ) − 初始方案成本',
      variables: '机会取正值，威胁取负值；决策树从右往左回算，机会节点求期望，决策节点选最大值。',
      example: '某风险 30% 损失 20 万，10% 损失 50 万，40% 收益 15 万 → EMV = 0.3×(−20)+0.1×(−50)+0.4×15 = −5 万元。',
      source: '《教程（第4版）》第15.6.2节',
      priority: '必考'
    }
  ],
  16: [
    {
      id: 'f-16-fpif',
      sectionRef: '16.6',
      name: '总价加激励费用合同（FPIF）与最高限价点（PTA）',
      formula: 'PTA = (最高限价 − 目标总价) / 买方分担比例 + 目标成本 ｜ 结算总价 = min(最高限价, 目标成本 + 目标费用 + 买方分担比例×(实际成本 − 目标成本))',
      variables: '超出 PTA 后，卖方利润不断被吞噬，超支成本 100% 由卖方承担。注意目标总价 = 目标成本 + 目标费用。',
      example: '目标成本 100 万、目标费用 10 万（目标总价 110 万）、最高限价 124 万、分担 70/30（买方70%）：PTA = (124−110)/0.7 + 100 = 120 万元。',
      source: '《教程（第4版）》第16.6.1节',
      priority: '必考'
    }
  ],
  18: [
    {
      id: 'f-18-metrics',
      sectionRef: '18.7',
      name: '度量绩效域核心效率与价值指标',
      formula: '缺陷密度 = 缺陷数 / 代码千行(KLOC)或功能点 ｜ ROI = (收益 − 成本) / 成本 ｜ BCR = 收益现值 / 成本现值',
      variables: '度量须遵循 SMART 原则；避免虚荣指标、霍桑效应等 6 大度量陷阱。',
      examTip: 'BCR > 1 表示项目经济可行；度量重在驱动正确决策，而非单纯展示好看的看板数字。',
      source: '《教程（第4版）》第18.7.1节',
      priority: '高频'
    }
  ],
  20: [
    {
      id: 'f-20-cpk',
      sectionRef: '20.4',
      name: '量化项目管理过程能力指数（SPC）',
      formula: 'Cp = (USL − LSL) / 6σ ｜ Cpk = min[ (USL − μ)/(3σ), (μ − LSL)/(3σ) ]',
      variables: 'USL/LSL：上/下规格限（客户容忍边界）；μ：过程均值；σ：过程标准差。',
      examTip: 'Cpk 考虑了过程均值偏离目标中心的情况，Cpk ≥ 1.33 通常表示过程能力充足。',
      source: '《教程（第4版）》第20.4.1节',
      priority: '常考'
    }
  ],
  21: [
    {
      id: 'f-21-tvm',
      sectionRef: '21.1',
      name: '资金时间价值等值计算与实际年利率',
      formula: 'F = P(1+i)ⁿ ｜ P = F/(1+i)ⁿ ｜ 年金终值 F = A[(1+i)ⁿ−1]/i ｜ 年金现值 P = A[(1+i)ⁿ−1]/[i(1+i)ⁿ] ｜ i有效 = (1+r/m)ᵐ − 1',
      variables: 'P：现值；F：终值；A：每期等额年金；i：期利率；n：计息期数；r：名义年利率；m：年复利次数。',
      example: '年名义利率 12% 按季复利（m=4）：i有效 = (1 + 0.12/4)⁴ − 1 = 12.55%。',
      source: '《教程（第4版）》第21.1.1节',
      priority: '必考'
    },
    {
      id: 'f-21-npv',
      sectionRef: '21.1',
      name: '净现值（NPV）与静/动态投资回收期',
      formula: 'NPV = ∑[ (CI − CO)ₜ / (1+i)ᵗ ] ｜ 回收期 = (累计首次转正年 − 1) + |上年累计| / 当年净现金流',
      variables: 'CI：现金流入；CO：现金流出；i：折现率。动态回收期使用【折现后】净现金流累计，静态则不折现。',
      example: '初始 −100，第 1~3 年现金流 40/50/60（i=10%）：PV = 36.36/41.32/45.08，NPV = 22.76 万，静态 2.17 年，动态 ≈ 2.50 年。',
      source: '《教程（第4版）》第21.1.2节',
      priority: '必考'
    },
    {
      id: 'f-21-decision',
      sectionRef: '21.2',
      name: '不确定型决策五种准则',
      formula: '乐观：max(行max) ｜ 悲观：max(行min) ｜ 折衷：max[ α·行max + (1−α)·行min ] ｜ 后悔值：min[ 行max(列max − xᵢⱼ) ]',
      variables: 'α：乐观系数（0≤α≤1）；等可能（拉普拉斯）准则取各状态等概率平均值最大者。',
      examTip: '后悔值法口诀：【先算列最大减当前值，再取每行最大，最后挑最小的】。',
      source: '《教程（第4版）》第21.2.7节',
      priority: '必考'
    },
    {
      id: 'f-21-graph',
      sectionRef: '21.2',
      name: '运筹学图与网络核心定理',
      formula: '最小生成树边数 = n − 1 ｜ 网络最大流 = 最小割容量',
      variables: '克鲁斯卡尔（避圈法）按边权从小到大选不成环的 n−1 条边；指派问题用匈牙利法求最小总成本。',
      source: '《教程（第4版）》第21.2.5节',
      priority: '必考'
    }
  ],
  23: [
    {
      id: 'f-23-pce',
      sectionRef: '23.2',
      name: '流程周期效率（PCE）',
      formula: 'PCE = 增值时间 / 总流程周期时间 × 100%',
      variables: '消除审批等待、返工等非增值活动，可直接提升 PCE。',
      source: '《教程（第4版）》第23.2.4节（流程评价）',
      priority: '常考'
    }
  ],
  24: [
    {
      id: 'f-24-bid',
      sectionRef: '24.1',
      name: '《招标投标法》保证金与评标专家红线公式',
      formula: '投标保证金 ≤ 项目估算价 × 2%（一般 ≤ 80万）｜ 履约保证金 ≤ 中标合同金额 × 10% ｜ 技术经济专家 ≥ 评标委员会人数 × 2/3（且总人数 ≥ 5人单数）',
      variables: '政府采购法下：合同金额添购上限 ≤ 原合同金额 × 10%。',
      examTip: '记住“投2%（封顶80万）、履10%、专家≥2/3、评委≥5单数、添购≤10%”。',
      source: '《教程（第4版）》第24.1.2/24.1.3节',
      priority: '必考'
    }
  ]
};

export const TOTAL_FORMULA_COUNT = Object.values(CHAPTER_FORMULAS).reduce(
  (sum, list) => sum + list.length,
  0
);
