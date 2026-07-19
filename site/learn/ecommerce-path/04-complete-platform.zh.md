---
title: "完整平台"
slug: complete-platform
description: "加入 Review，合上买家反馈闭环，补完这套电商本体。"
order: 4
embed: official/ecommerce-step-3
---

## 合上反馈闭环

电商这幅拼图的最后一块，是**顾客评价**。评价把买家重新连回商品，形成一个会影响后续购买的反馈闭环。

## Review 实体

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `reviewId` | string | ✓ |
| `rating` | integer | |
| `title` | string | |
| `body` | string | |
| `verified` | boolean | |

`verified` 这个布尔值表示评价者是否真的买过这件商品——无论对其他买家还是对分析，这都是一个关键的信任信号。

## 新的关系

- **writes**——`Buyer` → `Review`（一对多）
  一位买家可以随着时间写很多条评价。

- **reviews**——`Review` → `Product`（多对一）
  每条评价只针对一件商品，而一件商品可以有很多条评价。

> **反馈闭环：** `Buyer → writes → Review → reviews → Product` 这条路径绕回了 Product——买家消费商品，然后评价它，进而影响其他买家。

## 完整的图

<ontology-embed id="official/ecommerce-step-3" diff="official/ecommerce-step-2" height="500px"></ontology-embed>

*完整的电商本体：5 种实体，6 条关系。Review 合上了买家反馈闭环。*

## 完整模型能回答什么

| 问题 | 图路径 |
|---|---|
| 哪些商品拥有评分最高的已验证评价？ | Review (verified=true) → Product |
| 哪些买家购物车满满、却一单没下？ | Buyer → Cart (itemCount > 0) with no Buyer → Order |
| 某个品类下商品的平均评分是多少？ | Review → Product (group by category) |
| 哪些忠诚买家写的评价最多？ | Buyer (loyaltyTier=Gold) → Review (count) |

## GQL 查询示例

为那些正躺在某人购物车里的商品，找出它们已验证的评价：

```gql
MATCH (b:Buyer)-[:has_cart]->(c:Cart)-[:contains]->(p:Product)<-[:reviews]-(r:Review)
WHERE r.verified = true
RETURN p.name, r.rating, r.title
```

## 我们建成了什么

| 步骤 | 新增实体 | 累计 | 关键概念 |
|---|---|---|---|
| 1 | Buyer、Product、Order | 3 | 购买流程、SKU 标识符 |
| 2 | Shopping-Cart | 4 | 会话实体、一对一 |
| 3 | Review | 5 | 反馈闭环、已验证的信任 |

## 关键收获

1. **会话实体**（Cart）捕捉进行中的状态
2. **一对一**关系表达独占的归属
3. **布尔属性**（verified）让基于信任的筛选成为可能
4. **反馈闭环**能造出比线性链条更丰富的查询路径
5. 完整的图支撑起从浏览到评价的**漏斗分析**

```quiz
Q: 在这套本体里，Review 实体是怎么造出一个「反馈闭环」的？
- 因为它和图里其他每一个实体都相连
- 因为它开辟了一条不同于购买路径的通道，把 Buyer 重新连回 Product [correct]
- 因为它的属性比任何其他实体都多
- 因为它用了一个布尔类型的 verified 属性
> 没有 Review 的时候，从 Buyer 到 Product 只有经过 Order 这一条路。Review 开出了第二条——Buyer → Review → Product——于是形成了闭环。这种双路径结构让对比型查询成为可能（比如「买了但没评价」对上「评价了却没买」）。
```

你已经走完了电商平台学习路径！去[典藏](#/catalogue)加载任意一步，动手交互探索。
