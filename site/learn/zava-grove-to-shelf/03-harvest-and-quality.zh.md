---
title: 采收与质检
slug: harvest-and-quality
description: 加入 HarvestLot 和 QualityCheck，记录每一次可追溯的采收事件，以及 Zava 的四段式质检体系。
order: 3
embed: official/zava-grove-to-shelf-step-2
---

## 每一箱都有批次

一块地采收之后，摘下来的那些公斤数就成为一个 **HarvestLot**——供应链后续环节里的溯源单位。之后发生的每一件事（一次温度越界、一笔零售商退货、一条消费者投诉），最终都能指回某个 HarvestLot。

Zava 还执行 **“四次质检”**：同一个批次要在四个不同阶段各接受一次检验——田间、包装厂、目的地配送中心，最后是门店。每次检验都是一条独立的 `QualityCheck` 事件，带着自己的阶段编号。

## 实体

### HarvestLot

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `lotId` | string | ✓ |
| `harvestDate` | date | |
| `kilograms` | decimal (kg) | |
| `qcGrade` | string | |

### QualityCheck

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `checkId` | string | ✓ |
| `stage` | integer (1–4) | |
| `passed` | boolean | |
| `defectRate` | decimal (%) | |
| `checkedAt` | datetime | |

`stage` 字段让四段式体系在语义层里变得显式：像 *“哪些种植商总是通不过第 3 阶段的质检？”* 这样的业务问题，现在就是一次直接的属性筛选。

## 新增关系

| 起点 | 谓词 | 终点 | 基数 |
|---|---|---|---|
| HarvestLot | fromPlot | Plot | 多对一 |
| HarvestLot | ofVariety | FruitVariety | 多对一 |
| QualityCheck | checks | HarvestLot | 多对一 |

既然已经有 `fromPlot → grows → FruitVariety`，`ofVariety` 看起来有点多余，但它让“这趟运输里的品种构成”这类查询少走一跳——更关键的是，它记录的是*采收当时*的实际品种，经过若干轮改种之后，这可能已经和地块登记的名义品种不一致了。

## 目前的图

<ontology-embed id="official/zava-grove-to-shelf-step-2" diff="official/zava-grove-to-shelf-step-1" height="420px"></ontology-embed>

*六个实体。注意两个新的枢纽：HarvestLot 是溯源锚点，QualityCheck 从侧面挂在它上面。*

## 这解锁了哪些业务问题

- *“过去 30 天里，哪些种植商的蓝莓出过质检不合格？”*
  → `QualityCheck[passed=false] → HarvestLot → Plot → Farm → Grower`，再按 `ofVariety.category = "berry"` 筛选。
- *“按阶段和产地国家分，我们的质检通过率是多少？”*
  → 按 `QualityCheck.stage` 和 `HarvestLot → Plot → Farm.country` 分组。

```quiz
Q: 为什么 Zava 把 `QualityCheck` 建成独立实体，而不是在 `HarvestLot` 上放四个布尔列（比如 `qc1Passed`、`qc2Passed`……）？
- RDF 不支持布尔值
- 建成实体之后，每次检验都能带上自己的 `inspector`、`defectRate`、`checkedAt`，还能按 `stage` 计数或筛选 [correct]
- 这样图的渲染性能更好
- Fabric IQ 不支持布尔列
> 布尔列会把检验员、时间戳和缺陷率统统压平丢掉。作为实体，QualityCheck 是一等事件，可以聚合、筛选和联接——这正是回答“哪些种植商最常在第 3 阶段不合格？”所需要的。
```

下一步，我们把采收批次接到这门生意的冷链一侧。
