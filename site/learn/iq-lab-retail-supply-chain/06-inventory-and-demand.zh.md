---
title: 库存与需求
slug: inventory-and-demand
description: 加入 Inventory、Forecast 和 DemandSignal，跟踪各仓库、各区域的库存水位并预测未来需求。
order: 6
embed: official/iq-lab-retail-step-5
---

## 从交易走向计划

第 1–4 步建模的是**已经发生**的事 —— 订单、发货、送达。现在我们要为**正在发生**的事（库存水位、需求信号）和**将要发生**的事（预测）建立实体。这正是本体最见功力的地方：把历史数据、实时数据和预测数据统一到同一个模型之下。

## Inventory

各仓库的库存水位：

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `inventoryId` | string | ✓ |
| `stockLevel` | integer | |
| `reorderPoint` | integer | |

`reorderPoint` 表示补货阈值 —— 库存低于这个水位就该下单补货，是供应链管理中的关键指标。

## Forecast

对产品需求的预测：

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `forecastId` | string | ✓ |
| `forecastDate` | date | |
| `predictedDemand` | integer | |

## DemandSignal

反映客户需求的实时指标 —— 搜索热度、社交媒体提及、天气变化：

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `signalId` | string | ✓ |
| `signalDate` | datetime | |
| `signalStrength` | decimal | |

## 新增的关系

五个新关系把库存和需求接到已有实体上：

- **InventoryForProduct** —— `Inventory` → `Product`（多对一）
  某个具体产品的库存水位。

- **InventoryAtWarehouse** —— `Inventory` → `Warehouse`（多对一）
  库存存放在哪里。与 InventoryForProduct 合在一起，就构成了那个交叉点：“Product X 在 Warehouse Y 有多少？”

- **ForecastForProduct** —— `Forecast` → `Product`（多对一）
  某个具体产品的需求预测。

- **DemandSignalForProduct** —— `DemandSignal` → `Product`（多对一）
  某个产品的实时需求指标。

- **DemandSignalInRegion** —— `DemandSignal` → `Region`（多对一）
  需求信号来自哪个区域。

## 跨源统一

在真实的 Fabric IQ 部署中，这些实体可能来自截然不同的数据源：

| 实体 | 典型数据源 |
|---|---|
| Inventory | Eventhouse（实时更新） |
| Forecast | Lakehouse（批量 ML 预测） |
| DemandSignal | Eventhouse（流式数据） |
| Product | Lakehouse（目录）和 Eventhouse（折扣）两者兼有 |

本体把这一切**统一**进同一张连通图。像“西南区需求信号强的产品，附近仓库还有多少库存？”这样的查询，可以无缝地横跨所有数据源。

## 第 5 步的图

<ontology-embed id="official/iq-lab-retail-step-5" diff="official/iq-lab-retail-step-4" height="450px"></ontology-embed>

*十三个实体类型。Inventory 把 Product 和 Warehouse 连起来，DemandSignal 把 Product 和 Region 连起来。这张图现在横跨商务、物流和计划三个领域。*

## 学到了什么

- 本体能把**历史、实时和预测**三类数据统一起来
- **Inventory** 是典型的关联实体 —— 它夹在 Product 和 Warehouse 之间
- **DemandSignal** 同时连着 Product 和 Region，支持跨维度分析
- 跨源统一才是核心价值主张 —— 一个模型，多个数据引擎

```quiz
Q: 为什么说 Inventory 是“关联实体”？
- 因为它存的数据比其他实体多
- 因为它夹在 Product 和 Warehouse 之间，表示某个产品在某个地点的库存 [correct]
- 因为它在本体中拥有最多的关系
- 因为它是唯一来自 Eventhouse 的实体
> Inventory 是 Product 与 Warehouse 的交叉 —— 每条库存记录回答的都是“Product X 在 Warehouse Y 有多少？”，这正是典型的关联实体（也叫关联实体）。
```

还剩最后一步：加入 Promotion 和 Return，把整幅图补完整。
