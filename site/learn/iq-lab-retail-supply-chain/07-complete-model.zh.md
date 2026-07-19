---
title: 完整模型
slug: complete-model
description: 加入 Promotion 和 Return，补完这个 15 实体的零售供应链本体 —— 然后探索完整的图。
order: 7
embed: official/iq-lab-retail-step-6
---

## 最后两个实体

最后两个实体类型让零售生命周期闭环：

- **Promotion** —— 拉动销售的营销活动
- **Return** —— 退回来的商品，同时连着订单和产品

## Promotion

针对特定产品的营销活动：

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `promotionId` | string | ✓ |
| `promotionName` | string | |
| `isActivePromotion` | boolean | |

`isActivePromotion` 这个标志位让我们能筛出正在进行的活动 —— 像“哪些进行中的促销关联着退货率高的产品？”这样的问题，走的是 Promotion → Product ← Return 这条路径。

## Return

退回的商品，连回订单和产品：

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `returnId` | string | ✓ |
| `returnDate` | date | |
| `reason` | string | |

## 新增的关系

最后三个关系：

- **PromotionForProduct** —— `Promotion` → `Product`（多对一）
  一场促销针对的是哪个产品。

- **ReturnForOrder** —— `Return` → `Order`（多对一）
  这笔退货关联的是哪笔订单。

- **ReturnOfProduct** —— `Return` → `Product`（多对一）
  退回的是哪个产品。

## 完整的图

<ontology-embed id="official/iq-lab-retail-step-6" diff="official/iq-lab-retail-step-5" height="500px"></ontology-embed>

*完整的零售供应链本体：15 个实体类型，18 个关系。每个实体至少与另一个实体相连，构成一张丰富、可遍历的图。*

## 完整模型能带来什么

有了完整的本体，下面这些问题回答起来就变得很自然：

| 问题 | 图路径 |
|---|---|
| 哪些促销带来了退货？ | Promotion → Product ← Return |
| 被退回的产品还有多少库存？ | Return → Product ← Inventory → Warehouse |
| 哪些承运商服务于需求旺盛的区域？ | DemandSignal → Region ← Store; Shipment → Carrier |
| 哪些客户买过参加促销的产品？ | Customer ← Order → OrderLine → Product ← Promotion |
| 快要缺货的产品，预测需求是多少？ | Inventory → Product ← Forecast |

这里的每一个问题，过去都得写复杂的多表 SQL 联接。有了本体，它们就是一次次图遍历 —— 而在 Fabric IQ 里，自然语言 Data Agent 可以直接依据本体结构给出答案。

## GQL 查询示例

第一个问题 —— “哪些促销带来了退货？” —— 用 GQL 写出来是这样：

```gql
MATCH (r:Return)-[:ReturnOfProduct]->(p:Product)<-[:PromotionForProduct]-(promo:Promotion)
WHERE promo.isActivePromotion = true
RETURN promo.promotionName, p.name, r.reason
```

GQL 的模式直接映射你设计的那些本体关系。模型和查询之间不存在阻抗失配。

## 我们构建了什么

六个步骤下来，我们一层层搭出了一个完整的本体：

| 步骤 | 新增实体 | 累计 | 核心概念 |
|---|---|---|---|
| 1 | Customer, Order, Product | 3 | 实体类型、标识符、基数 |
| 2 | OrderLine, ProductCategory | 5 | 关联实体、层级结构 |
| 3 | Region, Store | 7 | 地理结构、布尔属性 |
| 4 | Shipment, Carrier, Warehouse | 10 | 枢纽实体、跨领域连接 |
| 5 | Inventory, Forecast, DemandSignal | 13 | 跨源统一、计划类数据 |
| 6 | Promotion, Return | 15 | 闭环、GQL 查询 |

## 关键要点

1. **从小处起步，逐步生长** —— 三个实体就足以创造价值
2. **关联实体**解决多对多关系无法携带属性的问题
3. **枢纽实体**（比如 Shipment）打通不同领域
4. **跨源统一**才是核心价值 —— 一个本体，多个数据引擎
5. **图遍历**用直观的路径模式取代了复杂的 SQL 联接
6. **本体本身就是 API** —— GQL 查询和 Data Agent 提问遵循的是同一套结构

```quiz
Q: 在完整的零售本体中，“哪些促销带来了退货？”这个查询用图遍历该怎么表达？
- Customer → Order → Product → Promotion
- Promotion → Product ← Return [correct]
- Return → Order → Customer → Promotion
- Promotion → Return → Product
> Promotion → Product ← Return 这条路径沿着 PromotionForProduct 和 ReturnOfProduct 两个关系走，通过它们共享的 Product 实体，把促销和被退回的产品连接起来。
```

你已经完成了 IQ Lab：零售供应链。到[目录](#/catalogue)里加载任意一步的本体，就能在 Ontology Playground 中交互式地探索它。
