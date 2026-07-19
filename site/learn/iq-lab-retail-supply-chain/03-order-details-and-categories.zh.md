---
title: 订单明细与品类
slug: order-details-and-categories
description: 引入 OrderLine 作为 Order 与 Product 之间的关联实体，并用 ProductCategory 对产品分组。
order: 3
embed: official/iq-lab-retail-step-2
---

## 多对多的麻烦

在第 1 步，我们用一个多对多关系把 Order 直接连到了 Product。对“这笔订单里有哪些产品？”这类简单查询来说够用了 —— 但**数量**和**行金额**该放哪儿？

一个直接的多对多关系没法携带属性。如果 Customer A 订了 3 件 Product X，Customer B 只订了 1 件，这个数量该记在哪里？记在 Order 上不行（它有多个产品），记在 Product 上也不行（它出现在多笔订单里）。

## 关联实体模式

解法是引入一个**关联实体** —— 它夹在两个实体类型之间，专门承载每一对关联自身的属性：

**OrderLine** 把一笔 Order 连到一个 Product，并保存：

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `orderLineId` | string | ✓ |
| `quantity` | integer | |
| `lineTotal` | decimal (USD) | |

### 新增的关系

- **OrderHasLineItem** —— `Order` → `OrderLine`（一对多）
  每笔订单有一条或多条行项目。

- **OrderLineReferencesProduct** —— `OrderLine` → `Product`（多对一）
  每条行项目恰好引用一个产品。

现在遍历路径变成了：`Order` → `OrderLine` → `Product`，而每条行项目都带着自己的 `quantity` 和 `lineTotal`。

> **设计模式：**只要一个多对多关系需要携带属性（数量、价格、日期），就引入一个关联实体。它相当于关系数据库中的关联表在本体里的对应物。

## 用品类来组织产品

产品很少孤立存在 —— 它们属于“冷冻食品”“家居用品”“电子产品”这样的**品类**。加入 ProductCategory 实体后，我们就能把产品分组，回答“哪个品类的退货最多？”这类问题。

**ProductCategory**：

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `categoryId` | string | ✓ |
| `categoryName` | string | |

### 新增的关系

- **ProductInCategory** —— `Product` → `ProductCategory`（多对一）
  每个产品恰好属于一个品类。

## 第 2 步的图

<ontology-embed id="official/iq-lab-retail-step-2" diff="official/iq-lab-retail-step-1" height="400px"></ontology-embed>

*五个实体类型，五个关系。OrderLine 成了 Order 与 Product 之间的桥梁，承载数量数据。ProductCategory 把产品分组。*

## 学到了什么

- **关联实体**解决了多对多关系无法携带属性的问题
- 当一个关系需要有自己的数据时，就把它建模成实体
- **层级结构**（Product → ProductCategory）让上卷查询成为可能
- 图在长大 —— 每个新实体都会连到已有的实体上

```quiz
Q: 什么时候该引入关联实体（比如 OrderLine），而不是直接用一个关系？
- 当实体类型超过三个的时候
- 当两个实体之间的关系需要携带自己的属性时 [correct]
- 当两个实体类型都有标识符属性时
- 当这些实体位于不同的命名空间时
> 当一个多对多关系需要携带自己的数据（比如数量或行金额）时，就需要关联实体。直接的关系无法保存属性。
```

接下来，我们要用 Region 和 Store 加入地理结构。
