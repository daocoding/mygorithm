---
title: "核心订单"
slug: core-orders
description: "定义 Customer、Order 和 Product——咖啡生意最基础的三个实体——再用关系把它们连起来。"
order: 2
embed: official/cosmic-coffee-step-1
---

## 地基

任何商业系统都从三个核心概念开始：

- **Customer**——谁在买？
- **Order**——发生了什么交易？
- **Product**——买走的是什么？

这三个实体类型构成 Fourth Coffee 本体的心脏。后面添加的一切，最终都连回它们。

## 定义实体

### Customer

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `customerId` | string | ✓ |
| `name` | string | |
| `email` | string | |
| `loyaltyTier` | enum (Bronze, Silver, Gold, Platinum) | |
| `joinDate` | date | |
| `totalSpend` | decimal (USD) | |

`customerId` 唯一标识每一位顾客。`loyaltyTier` 用枚举把取值限制在几个合法等级内——这能挡住下游分析里的数据质量问题。

### Order

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `orderId` | string | ✓ |
| `timestamp` | datetime | |
| `total` | decimal (USD) | |
| `status` | enum (Pending, Preparing, Ready, Completed, Cancelled) | |
| `paymentMethod` | enum (Card, Cash, Mobile, Gift Card) | |

### Product

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `productId` | string | ✓ |
| `name` | string | |
| `category` | enum (Espresso, Brewed, Cold Brew, Tea, Food, Merchandise) | |
| `price` | decimal (USD) | |
| `origin` | string | |
| `isOrganic` | boolean | |

`isOrganic` 是个布尔值——后面做筛选和合规查询的时候很有用。

## 用关系连起来

光有实体，那还只是一堆彼此孤立的表。**关系**才让它们变成一张图：

- **places**——`Customer` → `Order`（一对多）
  一位顾客可以下很多单，但每一单只属于一位顾客。

- **contains**——`Order` → `Product`（多对多）
  一笔订单可以包含多件商品，一件商品也会出现在很多订单里。

## 目前的图

<ontology-embed id="official/cosmic-coffee-step-1" height="350px"></ontology-embed>

*三个实体，两条关系。后面的一切都建在这个地基上。*

## 学到了什么

- 每个实体都需要一个**标识符属性**——一个唯一键
- **枚举属性**把取值约束在合法选项之内
- **布尔属性**让简单筛选成为可能
- **基数**（一对多还是多对多）决定了实体之间怎么关联

```quiz
Q: Order 和 Product 之间的 contains 关系，为什么设成多对多而不是一对多？
- 每笔订单只能有一件商品
- 一件商品同一时间只能出现在一笔订单里
- 一笔订单可以包含多件商品，同时一件商品也能出现在多笔订单里 [correct]
- 多对多本来就是关系的默认类型
> 一笔订单通常包含好几样东西（一杯拿铁、一个马芬、一袋咖啡豆），而每件商品又散落在许许多多不同的订单里——这种双向的多重性，只能用多对多来表达。
```

接下来，我们加入 Store，看看订单究竟是在哪里处理的。
