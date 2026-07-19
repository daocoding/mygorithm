---
title: 履约与物流
slug: fulfillment-and-logistics
description: 加入 Shipment、Carrier 和 Warehouse，建模配送链路 —— 订单如何从仓库送到客户手中。
order: 5
embed: official/iq-lab-retail-step-4
---

## 配送链路

客户下了单，可这些订单是怎么送到他们手上的？履约这一层，把订单和真实世界的物流基础设施连了起来：

- **Shipment** —— 一条发货记录
- **Carrier** —— 物流服务商（FedEx、UPS 等）
- **Warehouse** —— 备货并发货的履约中心

## Shipment

每一条 Shipment 代表一次配送：

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `shipmentId` | string | ✓ |
| `shipDate` | date | |
| `deliveryDate` | date | |
| `status` | string | |

## Carrier

负责配送的物流公司：

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `carrierId` | string | ✓ |
| `carrierName` | string | |
| `serviceType` | string | |

## Warehouse

履约中心：

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `warehouseId` | string | ✓ |
| `warehouseName` | string | |
| `capacity` | integer | |

## 新增的关系

三个新关系把物流实体连了起来：

- **ShipmentFulfillsOrder** —— `Shipment` → `Order`（多对一）
  每次发货履约一笔订单。同一笔订单也可以由多次发货来完成（拆单发货）。

- **ShipmentByCarrier** —— `Shipment` → `Carrier`（多对一）
  每次发货由一家承运商负责。

- **ShipmentDepartedFromWarehouse** —— `Shipment` → `Warehouse`（多对一）
  每次发货从一个仓库出库。

## 枢纽模式

注意 **Shipment** 扮演的是**枢纽实体**的角色 —— 它同时连着 Order、Carrier 和 Warehouse。对于那些横跨多个概念的交易类或事件类实体来说，这是很常见的模式：

```
Carrier ← Shipment → Order → Customer
              ↓
          Warehouse
```

从 Carrier 出发，经 Shipment 到 Order 再到 Customer，一次图遍历就回答了：“哪些客户收到了 CarrierX 发出的货？”

## 第 4 步的图

<ontology-embed id="official/iq-lab-retail-step-4" diff="official/iq-lab-retail-step-3" height="450px"></ontology-embed>

*十个实体类型，构成了一张内容丰富的连通图。Shipment 把物流层（Carrier、Warehouse）和商务层（Order、Customer）连在一起。沿着这张图，你可以从任意一个仓库走到任意一位客户。*

## 学到了什么

- **枢纽实体**（比如 Shipment）能把多个领域连起来
- 物流层是在商务层之上扩展出来的 —— 不需要改动已有实体
- 图遍历让跨领域查询变得自然：“哪些仓库往西南区发货？”一个 SQL 联接都不用写
- 本体现在有 10 个实体、10 个关系 —— 在长大，但仍然读得过来

```quiz
Q: Shipment 实体在本体中扮演什么角色？
- 它取代了 Order 实体
- 它是把物流层和商务层连起来的枢纽 [correct]
- 它存放客户地址
- 它定义了 Warehouse 与 Carrier 之间的基数
> Shipment 是一个枢纽实体，连接着多个领域：它把 Order 接到物流基础设施（Carrier、Warehouse）上，让跨领域查询无需改动已有实体就能实现。
```

接下来，我们要加入库存跟踪和需求预测。
