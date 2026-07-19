---
title: "第 4 步：监管语境"
slug: regulatory-context
description: 用银行业监管规定、集中度限额和跨域连接，把模型收口。
order: 5
embed: official/fibo-risk-step-4
reviewStatus: under-human-review
---

## 把环闭上

前三步建的都是参考数据：行业、地理、贷款分级。在这最后一步，我们加上**监管执行层**——那些约束组合集中度的监管规定和量化限额。

本体的运营威力正是从这里显现：你现在可以从一笔具体的贷款追到它的集中度类别，再追到适用于它的监管限额，并且知道每条限额是由哪部规定所强制的。

## 新增实体类型

### Regulation

由银行业主管机构发布的监管框架。

| 属性 | 类型 | 说明 |
|---|---|---|
| `regulationCode` | string | 标识符（如 "OCC_CRE_2006"） |
| `name` | string | 规定名称 |
| `issuingAuthority` | string | 发布机构（OCC、FDIC、巴塞尔委员会） |
| `effectiveDate` | date | 生效时间 |
| `scope` | string | 适用范围 |
| `description` | string | 完整描述 |

### RegulatoryLimit

来自某部监管规定的具体量化阈值。

| 属性 | 类型 | 说明 |
|---|---|---|
| `limitId` | string | 标识符 |
| `limitName` | string | 显示名称 |
| `category` | string | 它约束的是哪个维度 |
| `thresholdPct` | decimal (%) | 限额取值 |
| `severity` | string | 突破后的后果（如 "warning"、"action required"、"supervisory intervention"） |
| `description` | string | 这条限额的含义 |

几个关键例子：

| 限额 | 阈值 | 监管依据 |
|---|---|---|
| CRE 集中度 | 资本的 300% | OCC Guidance 2006-46 |
| 气候 + 飓风 | 组合的 15% | 内部风险政策 |
| 地域集中度 | 组合的 20% | OCC Bulletin 2011-12 |
| 行业集中度 | 组合的 25% | FDIC Risk Management |

## 新增关系

- **mandatedBy**：`RegulatoryLimit` → `Regulation` (`many-to-one`) —— 每条限额都由某一部具体的规定所强制
- **limitAppliesToCategory**：`RegulatoryLimit` → `ConcentrationCategory` (`many-to-one`) —— 把限额连到它所约束的集中度类别

## 设计范式：跨域桥梁

有了 `limitAppliesToCategory`，监管层就经由 ConcentrationCategory 接上了贷款分级层。这打通了一条完整的**跨域查询路径**：

```
Jurisdiction (hurricaneZone=true)
  → [geographic dimension]
    → ConcentrationCategory
      → [regulatory dimension]
        → RegulatoryLimit (thresholdPct)
          → Regulation (issuingAuthority)
```

从行业那一侧看则是：

```
IndustryGroup (climateSensitivity="high")
  → [industry dimension]
    → Subsector → Sector
```

## 完整模型

最终的本体横跨四个领域，共 **11 个实体类型**和 **10 条关系**：

| 领域 | 实体 | 关系 |
|---|---|---|
| 行业 | Sector, Subsector, IndustryGroup | partOfSector, belongsToSubsector |
| 地理 | Region, Country, Jurisdiction | inCountry, inRegion |
| 贷款分级 | ConcentrationCategory, LoanType, CollateralType | loanClassifiedAs, collateralClassifiedAs, typicallySecuredBy |
| 监管 | Regulation, RegulatoryLimit | mandatedBy, limitAppliesToCategory |

## 第 4 步图谱（与第 3 步的差异）

<ontology-embed id="official/fibo-risk-step-4" diff="official/fibo-risk-step-3" height="480px"></ontology-embed>

*两个新实体（Regulation 与 RegulatoryLimit）让模型收口。limitAppliesToCategory 这条关系，把监管执行和贷款分级架接了起来。*

## 完整的外部参考本体

你也可以在外部目录中逐个领域地探索：

- [FIBO Industry Classification](/#/catalogue/external/fibo/industry-classification)
- [FIBO Geographic Hierarchy](/#/catalogue/external/fibo/geographic-hierarchy)
- [FIBO Loan Classification](/#/catalogue/external/fibo/loan-classification)
- [FIBO Regulatory Context](/#/catalogue/external/fibo/regulatory-context)

## 你构建了什么

现在你有了一个完整的、受 FIBO 启发的风险管理本体，它能支撑：

- **行业集中度分析** —— 按门类、子门类和行业组逐层上卷敞口
- **地域风险评估** —— 按灾害区标记筛选，并与组合数据交叉比对
- **巴塞尔 III 资本计算** —— 把标准法风险权重套用到各贷款类型上
- **监管合规监控** —— 将组合集中度与强制限额进行比对

这个模型支撑的这类跨域风险查询，在传统数据仓库里需要写复杂的多表 JOIN，而在本体驱动的系统中，只是几次简单的图遍历。

## 许可

本实验室引用的所有 FIBO 本体内容：

- **版权** (c) 2016-2025 EDM Council, Inc. 与 Object Management Group, Inc.
- **许可**基于 [MIT 许可证](https://opensource.org/licenses/MIT)

```quiz
Q: 在完整模型中，ConcentrationCategory 扮演什么角色？
- 它保存地理坐标
- 它是一个枢纽实体，跨领域地把贷款分级、抵押品类型和监管限额连接起来 [correct]
- 它定义每笔贷款的巴塞尔风险权重
- 它在合规追踪中取代了 Regulation 实体
> ConcentrationCategory 是把贷款分级领域与监管领域架接起来的中心枢纽。LoanType 和 CollateralType 都归类到它上面，RegulatoryLimit 又对它施加约束。这使它成为跨域集中度风险查询的关键节点。
```
