---
title: "第 2 步：地理层级"
slug: geographic-hierarchy
description: 加入区域、国家与司法辖区，并带上灾害区标记，用于地域集中度分析。
order: 3
embed: official/fibo-risk-step-2
reviewStatus: under-human-review
---

## 风险落在哪里

行业分类告诉你组合暴露在*哪些*部门上，地理层级则告诉你暴露在*哪里*。集中在佛罗里达的组合和集中在加州的组合，面对的风险完全不同——一边是飓风，一边是地震和野火。

这一步我们加入三个实体，以逐级细化的粒度刻画地理位置，并补上自然灾害标记。

## 新增实体类型

### Region

大洲级或宏观经济意义上的区域——「北美」「欧洲」「亚太」。

| 属性 | 类型 | 说明 |
|---|---|---|
| `regionCode` | string | 标识符 |
| `regionName` | string | 显示名称 |
| `description` | string | 区域描述 |
| `disasterProfile` | string | 该区域的主要灾害类型 |

### Country

带有经济与监管属性的主权国家。

| 属性 | 类型 | 说明 |
|---|---|---|
| `countryCode` | string | 标识符（ISO 国家代码） |
| `countryName` | string | 显示名称 |
| `economicZone` | string | 经济分类（如 "developed"、"emerging"） |
| `currency` | string | 本国货币代码 |
| `regulatoryFramework` | string | 主要的银行业监管机构 |

### Jurisdiction

次国家级的司法辖区（州、省），带有布尔型的灾害区标记。

| 属性 | 类型 | 说明 |
|---|---|---|
| `code` | string | 标识符（如 "FL"、"CA"） |
| `name` | string | 显示名称 |
| `hurricaneZone` | boolean | 是否暴露于飓风风险 |
| `floodZone` | boolean | 是否暴露于洪涝风险 |
| `earthquakeZone` | boolean | 是否暴露于地震风险 |
| `wildfireZone` | boolean | 是否暴露于野火风险 |
| `coastal` | boolean | 是否为沿海辖区 |
| `latitude` | decimal | 地理纬度 |
| `longitude` | decimal | 地理经度 |

## 新增关系

- **inCountry**：`Jurisdiction` → `Country` (`many-to-one`) —— 每个司法辖区属于一个国家
- **inRegion**：`Jurisdiction` → `Region` (`many-to-one`) —— 每个司法辖区映射到一个地理区域

## 设计范式：布尔型风险标记

注意 Jurisdiction 用的是**一组布尔标记**，而不是单个「riskType」枚举。这是有意为之——一个辖区可以同时处在多个灾害区里。佛罗里达既是 `hurricaneZone` 也是 `floodZone`；加州既是 `earthquakeZone` 也是 `wildfireZone`。

这种范式让筛选可以做得很精确：

- 「列出所有同时满足 `hurricaneZone = true` 且 `coastal = true` 的司法辖区」
- 「我们在 `earthquakeZone` 辖区上的总敞口是多少？」

## 两条互不相连的层级

到这一步，模型里有两个彼此分离的子图：

1. **行业**：Sector ← Subsector ← IndustryGroup
2. **地理**：Region ← Country（经由 Jurisdiction），以及 Region ← Jurisdiction

它们会在后续步骤中，随着贷款产品和监管限额的加入而连通。

## 第 2 步图谱（与第 1 步的差异）

<ontology-embed id="official/fibo-risk-step-2" diff="official/fibo-risk-step-1" height="400px"></ontology-embed>

*三个新实体（已高亮）补上了地理维度。注意此时是两个互不相连的子图——它们将在第 3 步连起来。*

```quiz
Q: 为什么 Jurisdiction 用一组布尔标记，而不是单个 riskType 属性？
- 布尔标记在数据库里更好存
- 一个司法辖区可以同时处在多个灾害区中，而单个枚举表达不了这一点 [correct]
- 布尔标记在图形可视化里渲染效果更好
- FIBO 要求所有分类器都使用布尔属性
> 同一个司法辖区可能同时面临多种自然灾害风险。佛罗里达既易受飓风侵袭，也易发洪涝。布尔标记支持精确的多维筛选，这对「飓风区 且 沿海 且 洪涝区」这类复合风险查询是必不可少的。
```
