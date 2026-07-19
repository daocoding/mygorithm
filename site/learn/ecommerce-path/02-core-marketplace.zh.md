---
title: "核心市场"
slug: core-marketplace
description: "定义 Buyer、Product 和 Order——支撑任何一个电商平台的三个基础实体。"
order: 2
embed: official/ecommerce-step-1
---

## 购买流程

每一个市场都围绕三个概念转：

- **Buyer**——谁在买？
- **Product**——卖的是什么？
- **Order**——完成的交易是哪一笔？

这三个实体就抓住了购买流程的本质。后面添加的一切，都是在这个地基上加厚。

## 定义实体

### Buyer

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `buyerId` | string | ✓ |
| `email` | string | |
| `memberSince` | date | |
| `loyaltyTier` | string | |
| `totalSpent` | decimal (USD) | |

和线下零售的顾客不同，电商买家一定有 `email` 作为主要联系方式。`totalSpent` 属性让按生命周期价值分层成为可能。

### Product

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `sku` | string | ✓ |
| `name` | string | |
| `category` | string | |
| `price` | decimal (USD) | |
| `stockQty` | integer | |

这里的标识符是 `sku`（Stock Keeping Unit，库存单位）——电商领域里标准的商品标识符。`stockQty` 属性追踪实时库存。

### Order

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `orderId` | string | ✓ |
| `orderDate` | datetime | |
| `status` | string | |
| `total` | decimal (USD) | |
| `shippingMethod` | string | |

## 关系

- **places**——`Buyer` → `Order`（一对多）
  一位买家可以随着时间下很多单。

- **includes**——`Order` → `Product`（多对多）
  一笔订单可以包含多件商品，每件商品也会出现在很多订单里。

## 目前的图

<ontology-embed id="official/ecommerce-step-1" height="350px"></ontology-embed>

*Buyer、Product 和 Order，由购买流程的那几条关系串了起来。*

## 学到了什么

- **SKU** 是电商商品的标准标识符
- `stockQty` 这个整数属性让库存查询成为可能
- 最基本的购买流程（Buyer → Order → Product）是任何市场的主干

```quiz
Q: Product 的标识符为什么用 sku，而不是 productId？
- 因为 SKU 打起来更短
- 因为 SKU（Stock Keeping Unit，库存单位）是电商和零售系统里标准的商品标识符 [correct]
- 因为 productId 会造成命名冲突
- 因为 SKU 一定是数字
> SKU 是 Stock Keeping Unit（库存单位）的缩写——它是库存管理、仓储和电商系统通用的行业标准标识符，用来唯一标识每一件商品。
```

接下来，我们加入 Shopping Cart，把购买之前的那段体验也建模出来。
