---
title: "购物车"
slug: shopping-carts
description: "加入 Shopping-Cart 来刻画活跃的购物会话，并引入一对一关系这个模式。"
order: 3
embed: official/ecommerce-step-2
---

## 购买之前

不是每一次浏览都会变成购买。**购物车（Shopping Cart）**记录的是买家在结账之前正在考虑的东西。它是一个会话实体——临时的，而且随时会变。

加入购物车之后，我们就能回答这样的问题：
- 「这周有多少个购物车被放弃了？」
- 「平均购物车金额和平均订单金额差多少？」
- 「哪些商品最常被加进购物车、却最终没被买走？」

## Shopping-Cart 实体

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `cartId` | string | ✓ |
| `createdAt` | datetime | |
| `itemCount` | integer | |
| `subtotal` | decimal (USD) | |

`itemCount` 和 `subtotal` 是反范式的汇总属性——它们本来可以由购物车内容算出来，但直接存下来查询更快。

## 新的关系

- **has_cart**——`Buyer` → `Shopping-Cart`（一对一）
  每位买家恰好有一个活跃购物车，每个购物车也恰好属于一位买家。

- **contains**——`Shopping-Cart` → `Product`（多对多）
  一个购物车可以装多件商品，一件商品也可以躺在很多人的购物车里。

> **一对一模式：** `has_cart` 之所以是一对一，是因为每位买家同时只有一个活跃的购物会话。这和订单（一对多）不一样——订单会随时间不断累积，而购物车在任何一个时刻都只有一个。

## 长大中的图

<ontology-embed id="official/ecommerce-step-2" diff="official/ecommerce-step-1" height="400px"></ontology-embed>

*Shopping-Cart 通过两条新关系把 Buyer 和 Product 连了起来。diff 视图标出了第 1 步之后的变化。*

## 学到了什么

- **会话实体**刻画临时或进行中的状态（购物车、草稿、会话）
- **一对一关系**强制一种严格的配对（一位买家 ↔ 一个购物车）
- **反范式属性**（itemCount、subtotal）用存储空间换查询速度
- 购物车分析能带来**转化漏斗**层面的洞察（购物车 → 订单的转化率）

```quiz
Q: Buyer 和 Shopping-Cart 之间的 has_cart 关系，为什么设成一对一而不是一对多？
- 因为购物车不需要唯一标识符
- 因为每位买家在任一时刻都恰好只有一个活跃购物车 [correct]
- 因为一对一实现起来更简单
- 因为购物车在购买之后就被删掉了
> 一位买家同一时间只维持一个活跃的购物会话（购物车）。订单会在买家的整个生命周期里不断累积，而购物车是一个「当前状态」实体——一位买家，一个活跃购物车。
```

接下来，我们用顾客评价把这个平台补完整。
