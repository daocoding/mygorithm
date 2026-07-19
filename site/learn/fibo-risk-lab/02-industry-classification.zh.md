---
title: "第 1 步：行业分类"
slug: industry-classification
description: 建模经济层级——Sector、Subsector 与 IndustryGroup，并带上气候与周期性属性。
order: 2
embed: official/fibo-risk-step-1
reviewStatus: under-human-review
---

## 为什么要对行业分类

银行需要清楚自己在各个经济部门上的敞口。如果组合中 40% 的贷款都投向了建筑企业，一轮楼市下行就可能是毁灭性的。**NAICS**（北美产业分类体系）提供了一套标准分类法，FIBO 正是在它之上构建的。

这一步我们建模一个三层结构：Sector → Subsector → IndustryGroup，并补上与风险相关的属性。

## 实体类型

### Sector

最宽的一层分类——想想「制造业」「金融」「医疗健康」这样的粒度。

| 属性 | 类型 | 说明 |
|---|---|---|
| `sectorCode` | string | 标识符（如 "31-33"） |
| `sectorName` | string | 显示名称 |
| `description` | string | 这个门类覆盖什么 |

### Subsector

门类之下的细分——比如「制造业」里的「食品制造」。

| 属性 | 类型 | 说明 |
|---|---|---|
| `subsectorCode` | string | 标识符（如 "311"） |
| `subsectorName` | string | 显示名称 |

### IndustryGroup

最细的一层，带有对组合分析真正有用的风险属性。

| 属性 | 类型 | 说明 |
|---|---|---|
| `naicsCode` | string | 标识符——官方 NAICS 代码 |
| `name` | string | 行业名称 |
| `cyclicality` | string | 对经济周期的敏感程度（如 "high"、"low"、"counter-cyclical"） |
| `climateSensitivity` | string | 对气候事件的暴露程度（如 "high"、"moderate"、"low"） |
| `essentialServices` | boolean | 该行业是否提供必需服务（韧性更强） |
| `description` | string | 行业描述 |

## 关系

- **partOfSector**：`Subsector` → `Sector` (`many-to-one`) —— 每个子门类恰好属于一个门类
- **belongsToSubsector**：`IndustryGroup` → `Subsector` (`many-to-one`) —— 每个行业组都属于某个子门类

这构成了一棵严格的层级树：`Sector` ← `Subsector` ← `IndustryGroup`

## 设计范式：分类层级

这是最常见的本体范式之一——一棵**严格的树形层级**，每个子节点恰好只有一个父节点。它带来：

- **上卷汇总**：把一个 Subsector 下所有 IndustryGroup 的贷款相加，就得到该子门类的敞口
- **下钻分析**：从 Sector 层出发，钻进 Subsector，再钻到具体的 IndustryGroup
- **风险属性继承**：如果某个 Sector 是「周期性」的，它的所有子节点都继承这层风险语境

## 第 1 步图谱

<ontology-embed id="official/fibo-risk-step-1" height="340px"></ontology-embed>

*三个实体构成一棵分类树——行业集中度分析的基础范式。*

```quiz
Q: 为什么 IndustryGroup 要带一个 climateSensitivity 属性？
- 为了追踪该行业的碳排放
- 为了支持按行业对飓风、野火等气候事件的暴露程度来筛选的组合风险查询 [correct]
- 为了满足 ESG 报告的合规要求
- 为了计算贷款的保险费率
> climateSensitivity 属性让风险分析人员能识别出贷款组合中哪些部分暴露于气候相关事件。再与下一步的地理数据结合，就能做出很有威力的跨域集中度查询。
```
