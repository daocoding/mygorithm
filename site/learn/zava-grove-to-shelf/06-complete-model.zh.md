---
title: 完整模型
slug: complete-model
description: 加入 SustainabilityProgram，补完从果园到货架的模型——12 个实体、13 条关系，随时可以上台演示。
order: 6
embed: official/zava-grove-to-shelf-step-5
---

## 最后一个实体：可持续发展

Zava 有一套面向种植端的发展计划——内部代号 **Dreams**——合作农场可以自愿加入。它出资支持节水、公平薪酬和生物多样性方面的项目。今天这些数据待在营销系统里，和供应链完全脱节。

一个实体加一条关系，就能把它拉进模型：

### SustainabilityProgram

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `programId` | string | ✓ |
| `name` | string | |
| `focusArea` | string | |
| `startYear` | integer | |

### 新增关系

| 起点 | 谓词 | 终点 | 基数 |
|---|---|---|---|
| Farm | participatesIn | SustainabilityProgram | 多对多 |

之所以是多对多：一个农场可以同时参加好几个计划（比如 *Dreams Water* 和 *Dreams Biodiversity*），而一个计划也会有很多农场加入。

## 完整的图

<ontology-embed id="official/zava-grove-to-shelf-step-5" diff="official/zava-grove-to-shelf-step-4" height="520px"></ontology-embed>

*12 个实体、13 条关系。Zava 在意的每一个业务领域，现在都成了由命名边连接起来的一等概念。*

## 这个模型能在台上撑起什么

五个问题，过去每一个都要跨系统折腾好几天，现在都能从同一套本体里问出答案：

| 问题 | 路径 |
|---|---|
| *“给我看上季度柑橘的收入，按零售连锁和产地国家拆开。”* | `Order forVariety FruitVariety[category=citrus]`，按 `Store.retailerName` 和 `HarvestLot → Plot → Farm.country` 分组 |
| *“过去 30 天里，哪些种植商的蓝莓出过质检不合格？”* | `QualityCheck[passed=false] → HarvestLot[ofVariety.category=berry] → Plot → Farm ← owns ← Grower` |
| *“运输途中，哪些货的温度已经高过其品种的安全阈值？”* | `Shipment monitoredBy ColdChainSensor[temperatureC > carries.harvestLot.ofVariety.maxStorageTempC]` |
| *“运单 SH-2026-04812 的这次超温，哪些零售订单有风险？收入敞口是多少？”* | `Shipment[id=SH-2026-04812] → RetailDC supplies Store places Order[forVariety = breached variety, status=open]`，再对 `kilograms × unitPriceEur` 求和 |
| *“本季我们的浆果产量里，有多大比例来自参加 Dreams 计划的农场？”* | `HarvestLot[ofVariety.category=berry, harvestDate∈season]`，按 `fromPlot → Farm participatesIn SustainabilityProgram[name~"Dreams"]` 是否成立分组 |

## 我们建成了什么

| 步骤 | 新增实体 | 累计 | 核心概念 |
|---|---|---|---|
| 1 | Grower, Farm, Plot, FruitVariety | 4 | 多产地采购、溯源锚点 |
| 2 | HarvestLot, QualityCheck | 6 | 溯源事件、四段式质检体系 |
| 3 | Shipment, ColdChainSensor | 8 | 枢纽实体、时序绑定 |
| 4 | RetailDC, Store, Order | 11 | 闭环到收入 |
| 5 | SustainabilityProgram | 12 | 多对多的 CSR 叠加层 |

## 关键要点

1. **一套词汇，横跨五个系统。** 农艺 ERP、包装厂质检应用、IoT Eventhouse、零售 EDI 数据流和 CSR 记录，最后都变成同一个 12 实体模型上的绑定。
2. **枢纽实体很关键。** `HarvestLot` 是溯源枢纽，`Shipment` 是 Lakehouse↔Eventhouse 枢纽，`FruitVariety` 是供给↔需求枢纽。
3. **时序遥测是一等公民。** `ColdChainSensor` 在本体里和其他实体看起来没什么两样——底层存储选了 Eventhouse，提问的人根本不需要知道。
4. **可持续发展不是一张附带的表格。** 加入 `SustainabilityProgram` 之后，CSR 的问题和收入的问题跑在同一张图上。
5. **本体本身成了契约。** GQL 查询、Fabric Data Agent 的提示词、Activator 规则，引用的都是同一套实体名和关系名。

```quiz
Q: 在 Zava 的完整模型里，回答 *“本季我们的浆果产量里，有多大比例来自参加 Dreams 计划的农场？”* 需要走哪条路径？
- Order → Store → RetailDC → Farm
- HarvestLot → Plot → Farm → SustainabilityProgram [correct]
- ColdChainSensor → Shipment → Farm → SustainabilityProgram
- FruitVariety → SustainabilityProgram
> 产量记录在 HarvestLot 上。要判断这个批次是不是来自参加 Dreams 计划的农场，就沿着 HarvestLot → fromPlot → Plot →（包含它的）Farm → participatesIn → SustainabilityProgram 走一遍，再按计划名称筛选。
```

你已经走完了 Zava 从果园到货架实验课。在 Playground 里打开[第 5 步的本体](#/catalogue/official/zava-grove-to-shelf-step-5)，就能查询、扩展或导出它。
