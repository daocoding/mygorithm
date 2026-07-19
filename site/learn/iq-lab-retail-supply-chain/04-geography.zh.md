---
title: 地理
slug: geography
description: 建模 Region 与 Store，加入地理结构 —— 订单在哪里履约，门店又位于何处。
order: 4
embed: official/iq-lab-retail-step-3
---

## 加入位置维度

商业活动不会凭空发生 —— 它发生在**具体的地方**。加入地理实体后，我们就能回答这样的问题：

- “西南区的总销售额是多少？”
- “东北区哪些门店的订单量在下滑？”
- “西南区是否需要冷链物流？”

## Region

区域代表一大片地理范围，里面包含门店和仓库：

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `regionId` | string | ✓ |
| `regionName` | string | |
| `timezone` | string | |
| `coldChainRequired` | boolean | |

`coldChainRequired` 是**布尔属性**的一个好例子 —— 它把一条是/否的业务规则（这个区域需不需要冷藏运输？）变成可查询的属性，而不是把它埋在文档里。

## Store

门店是客户下单的实体零售点：

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `storeId` | string | ✓ |
| `storeName` | string | |
| `address` | string | |

## 新增的关系

- **OrderFulfilledToRegion** —— `Order` → `Region`（多对一）
  每笔订单在一个区域内履约。有了它就能做区域销售分析。

- **StoreInRegion** —— `Store` → `Region`（多对一）
  每家门店属于一个区域。它和上面那条订单关系合在一起，就出现了通向 Region 的两条路径 —— 分别服务于不同的分析视角。

## 地理层级

注意这个模式：**Store** → **Region** 构成了一条**地理层级**。在更细致的本体里，你还可以加上 City、State、Country 这些层级。核心原则是：

> 层级中的每一层都通过一个多对一关系连到上一层。这样就能自动上卷：门店级的数据聚合成区域级的汇总。

## 第 3 步的图

<ontology-embed id="official/iq-lab-retail-step-3" diff="official/iq-lab-retail-step-2" height="400px"></ontology-embed>

*七个实体类型。Region 和 Store 补上了地理维度。注意 Order 现在同时连着 Customer（谁买的）和 Region（在哪儿履约的）。*

## 学到了什么

- **地理实体**让基于位置的分析成为可能
- **布尔属性**（比如 `coldChainRequired`）把业务规则显式化
- **层级结构**让数据能从明细上卷到汇总
- 一个实体可以和多个不同实体建立关系 —— Order 就连着 Customer、Product（经由 OrderLine）和 Region

```quiz
Q: 为什么要把 Region 建模成独立实体，而不是在 Store 上加一个 "region" 文本属性？
- 这样能节省存储空间
- 这样能支持上卷查询，并让地理数据保持唯一可信来源 [correct]
- 这样本体图更好看
- Fabric IQ 强制要求这么做
> 把 Region 建模成独立实体，就形成了 Store → Region 的层级。IQ 因此能按区域聚合数据（“东北区的总销售额”），而且区域的元数据只需定义一次，不必在每家门店上重复。
```

接下来，我们要建模订单实际是怎么送到客户手里的。
