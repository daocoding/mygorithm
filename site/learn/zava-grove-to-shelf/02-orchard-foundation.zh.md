---
title: 果园基础
slug: orchard-foundation
description: 定义 Grower、Farm、Plot 和 FruitVariety —— 用四个实体刻画 Zava 的多产地采购模式。
order: 2
embed: official/zava-grove-to-shelf-step-1
---

## Zava 的数据从哪里开始

Zava 的优质水果来自一张合作生产商网络。在谈质检、运输和零售订单之前，我们得先有一套词汇来说清楚**谁、在哪里、种了什么**。

四个实体就能刻画这件事：

- **Grower**——合作的种植公司（例如 *Finca La Marina S.L.*）。
- **Farm**——种植商拥有或经营的地理场地。
- **Plot**——农场内部的一块管理地块，种植单一品种。
- **FruitVariety**——商业品种（例如 *Nadorcott* 柑橘、*Sekoya Pop* 蓝莓）。

## 实体

### Grower

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `growerId` | string | ✓ |
| `name` | string | |
| `country` | string | |
| `partnerSince` | date | |
| `isMasterGrower` | boolean | |

`isMasterGrower` 标记出 Zava 的战略级长期合作伙伴。

### Farm

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `farmId` | string | ✓ |
| `name` | string | |
| `country` | string | |
| `region` | string | |
| `hectares` | decimal (ha) | |

### Plot

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `plotId` | string | ✓ |
| `hectares` | decimal (ha) | |
| `plantingYear` | integer | |

### FruitVariety

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `varietyId` | string | ✓ |
| `commercialName` | string | |
| `category` | string | |
| `shelfLifeDays` | integer (天) | |

## 关系

| 起点 | 谓词 | 终点 | 基数 |
|---|---|---|---|
| Grower | owns | Farm | 一对多 |
| Farm | contains | Plot | 一对多 |
| Plot | grows | FruitVariety | 多对一 |

`Grower → Farm → Plot → FruitVariety` 这条链，正是**端到端溯源**的基础：从货架上的一颗果子，一路回溯到它出自哪一块地。

## 目前的图

<ontology-embed id="official/zava-grove-to-shelf-step-1" height="380px"></ontology-embed>

*四个实体、三条关系，已经足以回答“Zava 从西班牙采购的 Nadorcott 柑橘一共有多少公顷？”这样的问题。*

```quiz
Q: 在 Zava 的模型里，为什么 `Plot` 是一个独立实体，而不是 `Farm` 的一个属性？
- 这样图看起来更密集一些
- 一个农场可以有多块地、每块种不同品种，而溯源需要地块级别的身份 [correct]
- 地块和农场的所有者不是同一个
- RDF 要求必须这么做
> 地块之所以是一等公民，是因为同一个农场通常并排种着好几个品种，而 Zava 需要把每一批采收追溯到具体的地块——而不只是追到农场。
```

下一步，我们要加上**采收事件**，以及那套著名的**四段式质检**。
