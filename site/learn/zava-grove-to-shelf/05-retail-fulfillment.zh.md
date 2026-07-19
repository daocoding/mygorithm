---
title: 零售履约
slug: retail-fulfillment
description: 加入 RetailDC、Store 和 Order，把 Zava 的供应链接到零售伙伴，也接到收入。
order: 5
embed: official/zava-grove-to-shelf-step-4
---

## 供应链与收银台相遇的地方

上一步结束时，一批货还在运输途中。这一步要给收货方一张具体的面孔：哪家零售连锁、哪个配送中心、哪些门店、哪些订单。

三个新实体补齐 Zava 的商业侧：

- **RetailDC**——零售商的配送中心，负责接收 Zava 的货。
- **Store**——零售商的门店，由某一个配送中心供货。
- **Order**——门店针对某个具体水果品种下的采购订单。

## 实体

### RetailDC

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `dcId` | string | ✓ |
| `name` | string | |
| `country` | string | |
| `city` | string | |
| `retailerCode` | string | |

### Store

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `storeId` | string | ✓ |
| `name` | string | |
| `retailerName` | string | |
| `country` | string | |
| `city` | string | |

### Order

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `orderId` | string | ✓ |
| `kilograms` | decimal (kg) | |
| `orderDate` | date | |
| `deliveryDate` | date | |
| `status` | string | |
| `unitPriceEur` | decimal (EUR) | |

## 新增关系

| 起点 | 谓词 | 终点 | 基数 |
|---|---|---|---|
| Shipment | deliveredTo | RetailDC | 多对一 |
| RetailDC | supplies | Store | 一对多 |
| Store | places | Order | 一对多 |
| Order | forVariety | FruitVariety | 多对一 |

## 现在，冷链超温查询闭环了

回想第 3 步那个超温问题。零售侧就位之后，完整的遍历长这样：

```
ColdChainSensor[breach]
   → Shipment
   → HarvestLot ─ ofVariety → FruitVariety
   → Shipment
   → RetailDC
   → Store
   → Order[forVariety = same variety, status = open]
```

Fabric IQ Data Agent 现在可以用业务语言回答“客户会受多大影响”这个问题：

> *“运单 SH-2026-04812 发生冷链超温，哪些零售订单有风险？收入敞口是多少（kg × unitPriceEur）？”*

## 目前的图

<ontology-embed id="official/zava-grove-to-shelf-step-4" diff="official/zava-grove-to-shelf-step-3" height="480px"></ontology-embed>

*十一个实体。零售分支（RetailDC → Store → Order）通过 `Order forVariety FruitVariety` 直接插进 FruitVariety 这个枢纽，从果园到货架的路径就此闭合。*

```quiz
Q: 在这条超温查询里，已经有了 `Shipment carries HarvestLot ofVariety FruitVariety`，为什么*还*需要 `Order forVariety FruitVariety`？
- Fabric IQ 要求保留这种冗余
- 它让我们能把出问题的批次匹配到*同一品种的未完成订单*，因为订单是按品种下的，不是按具体批次下的 [correct]
- 它只是为了可视化好看
- 少了它，这张图就断开了
> 零售商按品种下单，不按批次。要知道某个批次超温*会波及哪些订单*，就得拿它的品种去对照 `Order.forVariety`。少了这条边，图只能告诉我们这趟运输有风险，却说不出到底是哪些未完成订单。
```

还差最后一个实体——正是它，让这个模型在 Zava 的 CSR 故事里真正出彩。
