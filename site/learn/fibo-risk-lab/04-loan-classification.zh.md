---
title: "第 3 步：贷款分级"
slug: loan-classification
description: 加入带巴塞尔风险权重的贷款类型、抵押品类别，以及 OCC／FDIC 的集中度分桶。
order: 4
embed: official/fibo-risk-step-3
reviewStatus: under-human-review
---

## 产品维度

我们已经建模了风险落在*哪里*（地理）和*哪些部门*有暴露（行业）。现在加上**贷款产品维度**——按类型对贷款分级、它们的抵押品，以及它们所落入的监管集中度分桶。

巴塞尔 III 的风险权重，就是从这里进入画面的。

## 新增实体类型

### ConcentrationCategory

由 OCC／FDIC 指引定义的监管分桶。银行必须逐类别监控敞口。

| 属性 | 类型 | 说明 |
|---|---|---|
| `categoryId` | string | 标识符（如 "CRE"、"C&I"、"CONSUMER"） |
| `name` | string | 显示名称 |
| `description` | string | 哪些东西归入这一类别 |
| `occGuidance` | string | 相关的 OCC／FDIC 指引出处 |

示例类别：**CRE**（商业地产）、**C&I**（工商业）、**Consumer**（消费类）、**Agriculture**（农业）。

### LoanType

带有巴塞尔 III 资本要求的具体贷款产品。

| 属性 | 类型 | 说明 |
|---|---|---|
| `loanTypeCode` | string | 标识符（如 "residential_mortgage"） |
| `name` | string | 显示名称 |
| `baselRiskWeight` | decimal (%) | 巴塞尔 III 标准法风险权重 |
| `regulatoryTreatment` | string | 监管机构如何归类该产品 |
| `capitalTier` | string | 资本处理层级 |
| `description` | string | 产品描述 |

几个关键例子：

| 贷款类型 | 巴塞尔风险权重 |
|---|---|
| 住宅按揭 | 35% |
| 汽车贷款 | 75% |
| SBA 贷款 | 0%（政府担保） |
| 建筑贷款 | 150% |
| 商业地产按揭 | 100% |

### CollateralType

为贷款提供担保的资产类别，附带回收预期。

| 属性 | 类型 | 说明 |
|---|---|---|
| `collateralTypeCode` | string | 标识符 |
| `name` | string | 显示名称 |
| `recoveryExpectation` | string | 预期回收率（如 "high"、"moderate"、"low"） |
| `description` | string | 资产类别描述 |

## 新增关系

- **loanClassifiedAs**：`LoanType` → `ConcentrationCategory` (`many-to-one`) —— 每种贷款类型映射到一个集中度分桶
- **collateralClassifiedAs**：`CollateralType` → `ConcentrationCategory` (`many-to-one`) —— 抵押品类型同样映射到集中度分桶
- **typicallySecuredBy**：`CollateralType` → `LoanType` (`many-to-many`) —— 表示哪些抵押品类型通常为哪些贷款类型提供担保

## 设计范式：枢纽实体

**ConcentrationCategory** 是一个*枢纽实体*——它把贷款分级这一块子图接到模型的其余部分上。LoanType 和 CollateralType 都指向它，从而形成一个供监管分析共用的参照点。

到第 4 步，RegulatoryLimit 也会连到 ConcentrationCategory，使它成为合规查询的中心节点。

## 巴塞尔 III 风险权重：为什么重要

巴塞尔 III 给出的风险权重，决定了银行针对每一类贷款必须持有多少资本。住宅按揭 35% 的风险权重，意味着每放出一美元贷款所需的资本更少；而建筑贷款 150% 的权重，则意味着需要多得多的资本。

这直接影响：

- **盈利能力**：风险权重越低 = 占用资本越少 = 净资产收益率越高
- **组合策略**：银行会把风险权重纳入考量来优化贷款结构
- **监管合规**：突破风险加权资产限额会触发监管行动

## 第 3 步图谱（与第 2 步的差异）

<ontology-embed id="official/fibo-risk-step-3" diff="official/fibo-risk-step-2" height="440px"></ontology-embed>

*三个新实体组成了贷款分级集群。ConcentrationCategory 是连接贷款类型与抵押品类型的枢纽。*

```quiz
Q: 为什么建筑贷款的巴塞尔风险权重是 150%，而 SBA 贷款是 0%？
- 建筑贷款的审批流程更久
- SBA 贷款有政府担保，银行不承担信用风险；而建筑贷款有很高的违约与完工风险 [correct]
- 建筑公司的盈利能力更差
- SBA 是 Safe Banking Asset 的缩写
> 巴塞尔 III 的风险权重反映的是银行实际承担的信用风险。SBA（美国小企业管理局）贷款由美国政府背书，银行的信用风险为零。建筑贷款则面临完工风险、市场风险和较高的违约率，因此银行需要按 150% 的风险加权计提资本。
```
