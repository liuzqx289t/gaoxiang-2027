export interface TextbookFormulaItem {
  id: string;
  sectionRef: string; // 官方教材小节编号，如 '10.6'
  name: string;
  formula: string;
  variables: string;
  examTip?: string;
  example?: string;

  priority: '必考' | '高频' | '常考';
}

// 按第4版课程小节组织的公式与补充计算方法
export const CHAPTER_FORMULAS: Record<number, TextbookFormulaItem[]> = {
  1: [
    {
      id: 'f-1-entropy',
      sectionRef: '1.1',
      name: '香农信息熵（不确定性度量）',
      formula: 'H(X) = −∑ᵢ₌₁ⁿ [ pᵢ × log₂(pᵢ) ]',
      variables: 'pᵢ：事件 i 出现的概率；单位：比特（bit）。熵越大，平均不确定性越大。概率为 0 的项按 0 计。见教材第 2 页。',
      example: '等概率事件（如抛硬币正反面各 0.5）熵最大：H = −(0.5×(−1) + 0.5×(−1)) = 1 bit。',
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
      priority: '高频'
    },
    {
      id: 'f-2-raid',
      sectionRef: '2.1',
      name: 'RAID 阵列有效容量与容错数（n 块同容量 d 盘）',
      formula: 'RAID0: n·d (容0) ｜ RAID1: d (容n−1) ｜ RAID5: (n−1)·d (容1) ｜ RAID6: (n−2)·d (容2) ｜ RAID10: (n/2)·d (至少容1)',
      variables: 'n：磁盘块数（RAID5 需 n≥3，RAID6 与 RAID10 需 n≥4 且 RAID10 为偶数）。',
      example: '4 块 2TB 硬盘组 RAID5：有效容量 = (4−1)×2 = 6TB，允许坏 1 块盘。',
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
      priority: '常考'
    },
    {
      id: 'f-5-rel',
      sectionRef: '5.4',
      name: '系统可靠性（串联 vs 并联）',
      formula: '串联：R总 = R₁ × R₂ × … × Rₙ ｜ 并联：R总 = 1 − (1−R₁)(1−R₂)…(1−Rₙ)',
      variables: 'Rᵢ：第 i 个部件或子系统的可靠度（0 ≤ Rᵢ ≤ 1）。',
      example: '两个可靠度 0.9 的部件：串联 = 0.81（低于单个）；并联 = 1 − 0.1×0.1 = 0.99（显著提高）。',
      priority: '高频'
    }
  ],
  7: [
    {
      id: 'f-7-profit',
      sectionRef: '7.2',
      name: '投资收益率与静态回收期',
      formula: 'ROI = 正常年份息税前利润 / 项目总投资 × 100% ｜ 静态回收期 = 初始投资 / 年净现金流',
      example: '期初投入 100 万元，每年净现金流 25 万元。静态回收期为 100 ÷ 25 = 4 年。',
      variables: '回收期简式要求期初一次投入、此后每年净现金流相等且为正，无建设等待期。',
      priority: '常考'
    },
  ],
  10: [
    {
      id: 'f-10-path',
      sectionRef: '10.7',
      name: 'PERT 路径工期与波动',
      formula: 'E(T) = ∑ tᵢ ｜ σ(T) = √(∑ σᵢ²) ｜ Z = (D − E(T)) / σ(T)',
      example: '两项独立活动串行，均值分别为 4、6 天，标准差分别为 3、4 天。路径均值为 10 天，标准差为 √(9+16) = 5 天，目标 15 天时 Z = 1。',
      variables: '固定路径上活动工期相互独立。D 为目标工期，标准差非零时可用正态近似估计按期完成概率。',
      priority: '常考'
    },
    {
      id: 'f-10-pert',
      sectionRef: '10.6',
      name: '三点估算（PERT 贝塔分布 & 三角分布）',
      formula: '贝塔：tₑ = (O + 4M + P) / 6 ｜ 三角：tₑ = (O + M + P) / 3 ｜ σ = (P − O) / 6 ｜ Var = σ²',
      variables: 'O：乐观时间；M：最可能时间；P：悲观时间；σ：标准差；Var：方差。',
      example: 'O=4，M=7，P=16 → 贝塔 tₑ = (4+28+16)/6 = 8天，σ = (16−4)/6 = 2天；±1σ 概率 68.26%，±2σ 为 95.46%，±3σ 为 99.73%。',
      examTip: '关键路径上多活动串联时，【方差直接相加再开方】：σ总 = √(σ₁² + σ₂² + … + σₙ²)，绝不能直接把 σ 相加！',
      priority: '必考'
    },
    {
      id: 'f-10-cpm',
      sectionRef: '10.7',
      name: '关键路径法（CPM）六标时与浮动时间',
      formula: 'EF = ES + DU ｜ LS = LF − DU ｜ TF = LS − ES = LF − EF ｜ FF = min(紧后活动ES) − EF',
      example: '按第 0 天起算，ES = 2，工期 3 天，EF = 5。若 LS = 4，紧后活动最早第 6 天开始，则总浮动 4−2 = 2 天，自由浮动 6−5 = 1 天。',
      variables: 'ES/EF：最早开始/完成；LS/LF：最晚开始/完成；DU：持续时间；TF：总浮动时间；FF：自由浮动时间。',
      examTip: '关键路径上 TF = 0（正常不赶工前提下）；总浮动影响【总工期】，自由浮动仅影响【紧后活动最早开始】。',
      priority: '必考'
    },
    {
      id: 'f-10-crash',
      sectionRef: '10.7',
      name: '赶工成本斜率（单位工期压缩成本）',
      formula: '成本斜率 = (赶工成本 − 正常成本) / (正常工期 − 赶工工期)',
      variables: '只压缩【关键路径】上的活动，且优先压缩斜率最小（每省 1 天花钱最少）的活动。',
      example: '正常 10 天/10万，赶工 7 天/14.5万 → 斜率 = (14.5−10)/(10−7) = 1.5 万元/天。',
      priority: '高频'
    }
  ],
  11: [
    {
      id: 'book-343',
      sectionRef: '11.4',
      name: '成本三点估算 · 第 343 页',
      formula: '三角分布 cE = (cO + cM + cP) / 3 ｜ 贝塔分布 cE = (cO + 4cM + cP) / 6',
      example: '乐观、最可能、悲观成本依次为 4、7、16 万元。三角估算为 27÷3 = 9 万元，贝塔估算为 (4+28+16)÷6 = 8 万元。',
      variables: 'cO、cM、cP 分别为最乐观、最可能、最悲观成本。贝塔估算给最可能值四倍权重。',
      priority: '常考'
    },
    {
      id: 'f-11-vac',
      sectionRef: '11.6',
      name: '完工偏差与剩余成本',
      formula: 'VAC = BAC − EAC ｜ ETC = EAC − AC ｜ 成本偏差率 = CV / EV × 100%',
      example: '预算 100 万元，预计完工花费 125 万元，已花 50 万元。VAC = 100−125 = −25 万元，ETC = 125−50 = 75 万元。',
      variables: 'VAC 为负预计超支。EV 为零时不能计算成本偏差率。',
      priority: '常考'
    },
    {
      id: 'f-11-budget',
      sectionRef: '11.5',
      name: '项目成本基准与总预算构成',
      formula: '成本基准（BAC）= 活动成本估算 + 应急储备 ｜ 项目总预算 = 成本基准 + 管理储备',
      example: '活动估算 90 万元，应急储备 10 万元，管理储备 5 万元。成本基准为 100 万元，总预算为 105 万元。',
      variables: '应急储备应对“已知—未知”风险（PM 可动用）；管理储备应对“未知—未知”风险（需管理层审批）。',
      examTip: '计算挣值（EVM）时，BAC【不包含管理储备】！',
      priority: '必考'
    },
    {
      id: 'f-11-evm-base',
      sectionRef: '11.6',
      name: '挣值管理（EVM）四大绩效偏差与指数',
      formula: 'CV = EV − AC ｜ SV = EV − PV ｜ CPI = EV / AC ｜ SPI = EV / PV',
      example: 'PV、EV、AC 分别为 50、40、60 万元。CV = −20 万元，SV = −10 万元，CPI ≈ 0.67，SPI = 0.80，说明成本超支、进度落后。',
      variables: 'PV：计划值；EV：挣值（已完成工作的预算值）；AC：实际成本。',
      examTip: '永远把【EV 放前面】！CV/SV > 0（或 CPI/SPI > 1）为有利（省钱/提前）；< 0（或 < 1）为不利（超支/滞后）。',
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
      priority: '必考'
    },
    {
      id: 'f-11-tcpi',
      sectionRef: '11.6',
      name: '完工尚需绩效指数（TCPI）',
      formula: '按原预算完工：TCPI = (BAC − EV) / (BAC − AC) ｜ 按新估算完工：TCPI = (BAC − EV) / (EAC − AC)',
      example: 'BAC = 100，EV = 40，AC = 50。守住原预算需要 TCPI = 60÷50 = 1.2，即剩余每花 1 元要完成 1.2 元的预算工作量。',
      variables: '分子：剩余工作量；分母：剩余可用资金。',
      examTip: 'TCPI > 1 表示未来必须【提高】成本效率才能守住目标（>1 反而压力大，与 CPI 含义相反！）。',
      priority: '必考'
    }
  ],
  12: [
    {
      id: 'f-12-coq',
      sectionRef: '12.3',
      name: '质量成本',
      formula: 'COQ = 预防成本 + 评估成本 + 内部失败成本 + 外部失败成本',
      example: '预防 2 万、评估 3 万、内部返工 4 万、外部索赔 1 万，质量成本合计 10 万元。',
      variables: '前两项是合规成本，后两项是非合规成本。交付前返工属于内部失败。',
      priority: '常考'
    },
    {
      id: 'f-12-sigma',
      sectionRef: '12.5',
      name: '控制图控制限与西格玛质量水平',
      formula: 'CL = μ ｜ UCL = μ + 3σ ｜ LCL = μ − 3σ ｜ 正态分布落在 μ±3σ 内的概率约 99.73% ｜ 六西格玛的 3.4 DPMO 采用 1.5σ 漂移假设',
      example: '过程均值 50，标准差 2。三倍标准差控制限为 44 和 56，观测值 57 超出上限。',
      variables: 'μ：过程均值；σ：标准差；UCL/LCL：上/下控制限（注意区别于客户要求的【规格限 USL/LSL】）。',
      examTip: '控制图失控判据：任一点超出 ±3σ 控制限，或连续【7 点】落在均值同一侧/持续上升下降。',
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
      priority: '必考'
    }
  ],
  15: [
    {
      id: 'f-15-score',
      sectionRef: '15.5',
      name: '风险优先级评分',
      formula: '风险分值 = 概率评分 × 影响评分',
      example: '概率评分 3、影响评分 4，风险分值 3×4 = 12，再按项目阈值分级。',
      variables: '适用于乘积型概率影响矩阵。分级阈值由项目定义，分值不等同于货币损失。',
      priority: '常考'
    },
    {
      id: 'f-15-emv',
      sectionRef: '15.6',
      name: '期望货币价值（EMV）与决策树',
      formula: 'EMV = ∑(发生概率 pᵢ × 结果影响金额 xᵢ)（若结果未扣初始成本，再扣一次）',
      variables: '机会取正值，威胁取负值；决策树从右往左回算，机会节点求期望，决策节点选最大值。',
      example: '某风险 30% 损失 20 万，10% 损失 50 万，40% 收益 15 万 → EMV = 0.3×(−20)+0.1×(−50)+0.4×15 = −5 万元。',
      priority: '必考'
    }
  ],
  16: [
    {
      id: 'f-16-cpif',
      sectionRef: '16.6',
      name: '成本加激励费用合同',
      formula: '激励调整 = (目标成本 − 实际成本) × 卖方分担比例 ｜ 结算价 = 实际允许成本 + 调整后费用',
      example: '目标成本 100 万，实际允许成本 90 万，卖方分享 20%，目标费用 8 万。未触及费用上下限时，卖方费用为 8+10×20% = 10 万，结算 100 万。',
      variables: '目标费用加激励调整后，按合同约定的最低和最高费用截取。',
      priority: '常考'
    },
    {
      id: 'f-16-fpif',
      sectionRef: '16.6',
      name: '总价加激励费用合同（FPIF）与最高限价点（PTA）',
      formula: 'PTA = (最高限价 − 目标总价) / 买方分担比例 + 目标成本 ｜ 结算总价 = min(最高限价, 目标成本 + 目标费用 + 买方分担比例×(实际成本 − 目标成本))',
      variables: '超出 PTA 后，卖方利润不断被吞噬，超支成本 100% 由卖方承担。注意目标总价 = 目标成本 + 目标费用。',
      example: '目标成本 100 万、目标费用 10 万（目标总价 110 万）、最高限价 124 万、分担 70/30（买方70%）：PTA = (124−110)/0.7 + 100 = 120 万元。',
      priority: '必考'
    }
  ],
  18: [
    {
      id: 'f-18-metrics',
      sectionRef: '18.7',
      name: '度量绩效域核心效率与价值指标',
      formula: '缺陷密度 = 缺陷数 / 代码千行(KLOC)或功能点 ｜ ROI = (收益 − 成本) / 成本 ｜ BCR = 收益现值 / 成本现值',
      example: '交付 5 千行代码发现 10 个缺陷，缺陷密度为 10÷5 = 2 个/千行。',
      variables: '度量须遵循 SMART 原则；避免虚荣指标、霍桑效应等 6 大度量陷阱。',
      examTip: 'BCR > 1 表示项目经济可行；度量重在驱动正确决策，而非单纯展示好看的看板数字。',
      priority: '高频'
    }
  ],
  20: [
    {
      id: 'book-596',
      sectionRef: '20.4',
      name: '皮尔逊相关系数 · 第 596 页',
      formula: 'r = ∑[(xᵢ−x̄)(yᵢ−ȳ)] / √[∑(xᵢ−x̄)² × ∑(yᵢ−ȳ)²]',
      example: 'x 为 1、2、3，y 为 2、4、6。均值为 2 和 4，r = 4÷√(2×8) = 1，二者完全正线性相关。',
      variables: '两组数据均须有波动。符号表示方向，绝对值越接近 1，线性相关越强。',
      priority: '常考'
    },
    {
      id: 'f-20-cpk',
      sectionRef: '20.4',
      name: '量化项目管理过程能力指数（SPC）',
      formula: 'Cp = (USL − LSL) / 6σ ｜ Cpk = min[ (USL − μ)/(3σ), (μ − LSL)/(3σ) ]',
      example: '规格上下限为 16 和 4，均值 11，标准差 2。Cp = 12÷12 = 1，Cpk = min(5,7)÷6 ≈ 0.83。',
      variables: 'USL/LSL：上/下规格限（客户容忍边界）；μ：过程均值；σ：过程标准差。',
      examTip: 'Cpk 考虑了过程均值偏离目标中心的情况，Cpk ≥ 1.33 通常表示过程能力充足。',
      priority: '常考'
    }
  ],
  21: [
    {
      id: 'book-638',
      sectionRef: '21.2',
      name: '期望值与标准差决策 · 第637至638页',
      formula: 'μ = ∑ pᵢ xᵢ ｜ σ = √[∑ pᵢ (xᵢ − μ)²] ｜ 收益评分 = μ − Kσ',
      example: '收益10万和30万元的概率各为一半，期望20万元，标准差10万元。取K = 1时得分为10万元，低于稳定收益15万元的方案。',
      variables: '各状态概率之和为1。K为题设的风险权重，K越大，收益波动对评分的影响越大。',
      priority: '常考'
    },
    {
      id: 'book-627',
      sectionRef: '21.2',
      name: '投资分配的逆序递推 · 第 627 页',
      formula: 'Fₖ(s) = max₀≤ₓ≤ₛ [vₖ(x) + Fₖ₊₁(s − x)]',
      example: '仅有 1 万元，投本阶段可获 3000 元，留给下阶段可获 4000 元。比较两条路径，最大收益为 4000 元。',
      variables: 's 是剩余资金，x 是本阶段投入，vₖ 是对应收益。末阶段之后的收益为零，从后往前求解。',
      priority: '常考'
    },
    {
      id: 'book-614',
      sectionRef: '21.1',
      name: '费用现值 · 第 614 页',
      formula: 'PC = ∑ₜ Cₜ / (1 + i)ᵗ',
      example: '第一年末支付 110 万，折现率 10%，费用现值为 110÷1.1 = 100 万元。',
      variables: 'Cₜ 是第 t 期净费用，i 为基准折现率。效益相同且计算期可比时，费用现值越小越好。',
      priority: '常考'
    },
    {
      id: 'book-613',
      sectionRef: '21.1',
      name: '净现值率 · 第 613 页',
      formula: 'NPVR = NPV / Kₚ',
      example: '投资现值为 80 万元，净现值为 12 万元。净现值率为 12÷80 = 15%。',
      variables: 'Kₚ 为各期投资支出折现到基准时点的现值总和，须大于零。用于比较单位投资的净收益。',
      priority: '常考'
    },
    {
      id: 'book-611',
      sectionRef: '21.1',
      name: '投资收益率 · 第 611 页',
      formula: 'ROI = EBIT / TI × 100%',
      example: '正常年份息税前利润 12 万元，总投资 100 万元，投资收益率为 12%。',
      variables: 'EBIT 取正常年份息税前利润，年度波动较大时取运营期年平均值。TI 为项目总投资。',
      priority: '常考'
    },
    {
      id: 'book-608',
      sectionRef: '21.1',
      name: '单利与复利终值 · 第 608 页',
      formula: '单利 F = P(1 + ni) ｜ 复利 F = P(1 + i)ⁿ',
      example: '本金 100 元，年利率 10%，两年后单利终值 120 元，复利终值 121 元。',
      variables: 'P 为本金，i 为每期利率，n 为期数。复利将已得利息计入下一期本金。',
      priority: '常考'
    },
    {
      id: 'f-21-lp',
      sectionRef: '21.2',
      name: '线性规划与运输成本',
      formula: '线性目标 Z = ∑ cᵢxᵢ ｜ 总运输成本 = ∑ᵢ∑ⱼ cᵢⱼxᵢⱼ',
      example: '两条线路单位运费分别为 3、5 元，运量分别为 4、2 件，总运费为 3×4+5×2 = 22 元。',
      variables: '运输问题中 xᵢⱼ 为非负运量，cᵢⱼ 为单位运价。产销平衡时行和等于供应量、列和等于需求量。',
      priority: '常考'
    },
    {
      id: 'f-21-irr',
      sectionRef: '21.1',
      name: '内部收益率与线性插值',
      formula: 'NPV(IRR) = 0 ｜ IRR ≈ i₁ + (i₂ − i₁) × NPV₁ / (NPV₁ − NPV₂)',
      example: '折现率 8% 和 10% 时净现值分别为 3 万和 −1 万，插值得 IRR ≈ 8%+2%×3÷4 = 9.5%。',
      variables: '在常规现金流下选相邻折现率，使 NPV₁ 为正、NPV₂ 为负。插值为近似值。',
      priority: '常考'
    },
    {
      id: 'f-21-tvm',
      sectionRef: '21.1',
      name: '资金时间价值等值计算与实际年利率',
      formula: 'F = P(1+i)ⁿ ｜ P = F/(1+i)ⁿ ｜ 年金终值 F = A[(1+i)ⁿ−1]/i ｜ 年金现值 P = A[(1+i)ⁿ−1]/[i(1+i)ⁿ] ｜ i有效 = (1+r/m)ᵐ − 1',
      variables: 'P：现值；F：终值；A：每期等额年金；i：期利率；n：计息期数；r：名义年利率；m：年复利次数。',
      example: '年名义利率 12% 按季复利（m=4）：i有效 = (1 + 0.12/4)⁴ − 1 = 12.55%。',
      priority: '必考'
    },
    {
      id: 'f-21-npv',
      sectionRef: '21.1',
      name: '净现值（NPV）与静/动态投资回收期',
      formula: 'NPV = ∑[ (CI − CO)ₜ / (1+i)ᵗ ] ｜ 回收期 = (累计首次非负年 − 1) + |上年累计| / 当年净现金流',
      variables: 'CI：现金流入；CO：现金流出；i：折现率。动态回收期使用【折现后】净现金流累计，静态则不折现。',
      example: '初始 −100，第 1~3 年现金流 40/50/60（i=10%）：PV = 36.36/41.32/45.08，NPV ≈ 22.76 万，静态 2.17 年，动态 ≈ 2.49 年。',
      priority: '必考'
    },
    {
      id: 'f-21-decision',
      sectionRef: '21.2',
      name: '不确定型决策五种准则',
      formula: '收益矩阵等可能：max(行平均) ｜ 乐观：max(行max) ｜ 悲观：max(行min) ｜ 折衷：max[ α·行max + (1−α)·行min ] ｜ 后悔值：min[ 行max(列max − xᵢⱼ) ]',
      example: '两种状态下，甲收益为 10、50，乙为 20、30。乐观法比较 50 和 30 选甲，悲观法比较 10 和 20 选乙。',
      variables: 'α：乐观系数（0≤α≤1）；等可能（拉普拉斯）准则取各状态等概率平均值最大者。',
      examTip: '后悔值法口诀：【先算列最大减当前值，再取每行最大，最后挑最小的】。',
      priority: '必考'
    },
    {
      id: 'f-21-graph',
      sectionRef: '21.2',
      name: '运筹学图与网络核心定理',
      formula: '最小生成树边数 = n − 1 ｜ 网络最大流 = 最小割容量',
      example: '要让 7 个站点连通且没有回路，树中需要 7−1 = 6 条边。',
      variables: '克鲁斯卡尔（避圈法）按边权从小到大选不成环的 n−1 条边；指派问题用匈牙利法求最小总成本。',
      priority: '必考'
    }
  ],
  23: [
    {
      id: 'f-23-pce',
      sectionRef: '23.2',
      name: '流程周期效率（PCE）',
      formula: 'PCE = 增值时间 / 总流程周期时间 × 100%',
      example: '总耗时 10 小时，其中增值活动 4 小时，流程周期效率为 4÷10 = 40%。',
      variables: '消除审批等待、返工等非增值活动，可直接提升 PCE。',
      priority: '常考'
    }
  ],
  24: [
    {
      id: 'f-24-bid',
      sectionRef: '24.1',
      name: '《招标投标法》保证金与评标专家红线公式',
      formula: '投标保证金 ≤ 项目估算价 × 2%｜ 履约保证金 ≤ 中标合同金额 × 10% ｜ 依法必须招标项目的技术经济专家 ≥ 评标委员会人数 × 2/3（且总人数 ≥ 5人单数）',
      example: '依法必须招标项目的评标委员会共 7 人，技术和经济专家至少为 7×2/3 向上取整，即 5 人。',
      variables: '政府采购法下：合同金额添购上限 ≤ 原合同金额 × 10%。',
      examTip: '记住“投2%、履10%、专家≥2/3、评委≥5单数、添购≤10%”。',
      priority: '必考'
    }
  ]
};

export const TOTAL_FORMULA_COUNT = Object.values(CHAPTER_FORMULAS).reduce(
  (sum, list) => sum + list.length,
  0
);
