---
title: "核心实体与属性"
slug: core-entities
description: "了解建模供应链中断所需的 7 个实体类型和 40 个属性，从供应商、零部件一直到风险评估和缓解动作。"
order: 2
---

## 7 个实体类型

这套本体覆盖一次供应链中断的完整生命周期：从触发事件，到发现、评估，再到响应。

### 第 1 层：网络

**Supplier**
- 代表提供原材料或零部件的外部公司
- 关键属性：`supplierId`（唯一）、`name`、`country`、`tier`（Tier 1/2/3）、`reliabilityScore`（0-100）、`singleSourced`（boolean）
- 用途：找出那些会放大风险的关键单源供应商

**Component**
- 从一家或多家供应商采购的零件、材料或半成品
- 关键属性：`componentId`、`name`、`category`（Electronic/Mechanical/Chemical/Packaging/Raw Material）、`daysOfSupplyOnHand`、`criticalityLevel`（Critical/High/Medium/Low）
- 用途：根据安全库存判断哪些零部件扛得住供应商中断

**ProductLine**
- 共用一批零部件的一组成品
- 关键属性：`productLineId`、`name`、`annualRevenue`、`marketSegment`、`productionStatus`（Active/At Risk/Halted/Discontinued）
- 用途：计算收入敞口和生产排期受到的冲击

### 第 2 层：中断

**DisruptionEvent**
- 中断或威胁到一家及以上供应商正常供货的事件
- 关键属性：`eventId`、`type`（Natural Disaster/Geopolitical/Financial/Logistics/Quality Recall/Pandemic/Cyber Attack）、`severity`（Critical/High/Medium/Low）、`startDate`、`estimatedDurationDays`、`region`
- 用途：分类和严重程度决定了升级层级和响应时限

### 第 3 层：分析

**RiskAssessment**
- 对某次中断给供应链带来的业务影响所做的分析
- 关键属性：`assessmentId`、`assessedDate`（datetime）、`revenueAtRisk`（USD）、`timeToImpactDays`、`confidenceLevel`（High/Medium/Low）、`recommendedAction`
- 用途：把影响换算成业务语言（钱和时间），据此排定响应优先级

**MitigationAction**
- 降低或消除中断影响的具体一步
- 关键属性：`actionId`、`type`（Activate Alternative Supplier/Increase Safety Stock/Redesign Component/Reduce Production/Expedite Shipment/Customer Communication）、`status`（Proposed/Approved/In Progress/Completed/Cancelled）、`estimatedCost`（USD）、`leadTimeSavedDays`
- 用途：跟踪哪些动作已经执行，以及实际效果与预估效果的差距

### 第 4 层：备份

**AlternativeSupplier**
- 有资质顶替主供应商的备份供应商
- 关键属性：`altSupplierId`、`name`、`country`、`qualificationStatus`（Pre-qualified/Approved/Pending Audit/Not Qualified）、`capacityAvailable`（单位/月）、`pricePremiumPercent`（%）
- 用途：在产能和成本影响都已知的前提下，快速启用备份

## 属性类型与校验

每个属性都有类型，类型决定了 AI 智能体和看板怎么使用它：

| 类型 | 示例 | 在智能体中的用途 |
|------|---------|---------------|
| `string` | 供应商名称、零部件类别 | 搜索、筛选、报表 |
| `integer` | 可供应天数、产能、数量 | 基于阈值的告警 |
| `decimal` | 收入、价格溢价、可靠性评分 | 成本收益计算 |
| `date` | 中断开始日期 | 时间线比较 |
| `datetime` | 风险评估时间戳 | 审计追踪、趋势分析 |
| `enum` | 供应商层级、中断类型、严重程度 | 分类、决策树 |
| `boolean` | 单源标记 | 风险标记 |

## 标识符属性

每个实体都有一个唯一标识符：

```
Supplier → supplierId (e.g., "SUPP-00456")
Component → componentId (e.g., "COMP-SEM-0821")
ProductLine → productLineId (e.g., "PL-LAP-2024")
DisruptionEvent → eventId (e.g., "DISR-202405-TAIWAN-001")
RiskAssessment → assessmentId (e.g., "RA-20240501-SEM-001")
MitigationAction → actionId (e.g., "MA-20240501-ALT-SUPP")
AlternativeSupplier → altSupplierId (e.g., "ALTSUPP-00789")
```

在查询和报表里，你和你的智能体就是靠这些 ID 指向具体的实例。

## 基数与关系

实体之间通过带明确基数的关系相连：

- **一对多**：一家供应商提供多个零部件；一次中断影响多家供应商
- **多对多**：同一个零部件被多条产品线使用；一个缓解动作可以启用多家替代供应商
- **多对一**：多家替代供应商可以顶替同一家主供应商

下一节我们来看完整的关系图。
