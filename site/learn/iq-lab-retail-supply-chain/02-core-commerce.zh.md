---
title: 核心商务
slug: core-commerce
description: 定义 Customer、Order 和 Product —— 任何零售本体的三个基础实体 —— 并用关系把它们连起来。
order: 2
embed: official/iq-lab-retail-step-1
---

## 地基

任何零售系统都从三个核心概念开始：

- **Customer** —— 谁在买？
- **Order** —— 发生了什么交易？
- **Product** —— 买的是什么？

这三个实体类型构成了本体的核心。后面各步添加的一切，最终都会连回它们。

## 定义实体类型

每个实体类型都需要：

1. 一个**名称** —— 单数、有描述性（比如 `Customer`，而不是 `Customers` 或 `tbl_cust`）
2. 一个**标识符属性** —— 每个实例的唯一键
3. **属性** —— 描述每个实例的那些特征

### Customer

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `customerId` | string | ✓ |
| `name` | string | |
| `email` | string | |
| `loyaltyTier` | string | |
| `lifetimeValue` | decimal (USD) | |

`customerId` 唯一标识每一位客户。`loyaltyTier`、`lifetimeValue` 这类属性名带着业务含义，而它们在源数据库里对应的列名可能晦涩难懂。

### Order

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `orderId` | string | ✓ |
| `orderDate` | datetime | |
| `status` | string | |
| `totalAmount` | decimal (USD) | |

### Product

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `productId` | string | ✓ |
| `name` | string | |
| `unitCost` | decimal (USD) | |
| `discountPercent` | decimal (%) | |

## 用关系连接起来

光有实体，不过是一堆彼此孤立的表。**关系**把它们变成一张连通的图：

- **OrderPlacedByCustomer** —— `Order` → `Customer`（多对一）
  每笔订单恰好由一位客户下单，而一位客户可以下很多笔订单。

- **OrderContainsProduct** —— `Order` → `Product`（多对多）
  一笔订单可以包含多个产品，一个产品也可以出现在多笔订单中。

### 基数很重要

基数告诉系统该怎么计数、怎么聚合：

| 基数 | 含义 | 例子 |
|---|---|---|
| 一对一 | 两边都恰好一个 | Employee → Badge |
| 一对多 | 一个父，多个子 | Customer → Orders |
| 多对一 | 多个子，一个父 | Orders → Customer |
| 多对多 | 没有限制 | Orders ↔ Products |

选对基数，“每位客户下了多少单？”这类查询才能给出正确的计数。

## 目前为止的图

只用三个实体、两个关系，我们已经有了一张连通的图：

<ontology-embed id="official/iq-lab-retail-step-1" height="350px"></ontology-embed>

*Customer、Order、Product 由两个关系连接起来。这就是后续一切的地基。*

## 学到了什么

- 每个实体类型都需要一个标识符属性
- 用带业务含义的名字，不要用内部列名
- 关系带有基数，它会影响数据如何被计数
- 哪怕只有三个实体，也已经是一张有用的连通图

```quiz
Q: 一位 Customer 可以下很多笔 Order，而每笔 Order 只属于一位 Customer。这是什么基数？
- 一对一
- 多对多
- 一对多 [correct]
- 多对一
> 从 Customer 的角度看，这是一对多：一位客户可以有很多订单。从 Order 的角度看则是多对一。这个关系定义为 Customer → Order，基数为一对多。
```

接下来，我们要给订单补上明细，并把产品归入品类。
