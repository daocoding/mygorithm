---
title: "加入门店"
slug: adding-stores
description: "把 Store 门店引入本体，并把每一笔订单连到处理它的那家门店。"
order: 3
embed: official/cosmic-coffee-step-2
---

## 订单发生在哪里

到目前为止，我们知道*谁*买了*什么*——但不知道在*哪里*。Fourth Coffee 在多个城市开店，每一笔订单都由某一家具体的门店处理。

加入 **Store** 实体，我们就能回答和位置有关的问题：
- 「哪家门店订单最多？」
- 「各个城市的平均客单价是多少？」
- 「按订单量看，哪些门店需要增加人手？」

## Store 实体

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `storeId` | string | ✓ |
| `name` | string | |
| `city` | string | |
| `state` | string | |
| `openDate` | date | |
| `capacity` | integer | |

`capacity`（座位容量）是**整数**——做运营规划时很好用。`city` 和 `state` 给出了地理上下文，又不必背上完整地址层级的复杂度。

## 新的关系

- **processedAt**——`Order` → `Store`（多对一）
  每笔订单只在一家门店处理，而一家门店会处理很多订单。

> **设计说明：** 这是一条多对一关系——多笔订单指向同一家门店。凡是「属于」「发生在」这类语义，多对一都是最常见的基数模式。

## 长大中的图

<ontology-embed id="official/cosmic-coffee-step-2" diff="official/cosmic-coffee-step-1" height="400px"></ontology-embed>

*Store 通过 processedAt 关系加入这张图。diff 视图标出了第 1 步之后新增的部分。*

## 学到了什么

- **多对一关系**用来表达「属于」或「位于」这类模式
- **整数属性**适合可数的量（容量、楼层、座位数）
- 只加一个实体，就打开了一整类和位置相关的查询
- `diff` 视图会清清楚楚告诉你改了什么——本体的演进因此很容易追踪

```quiz
Q: Order 和 Store 之间的 processedAt 关系，应该是什么基数？
- 一对一——每家门店恰好对应一笔订单
- 一对多——每笔订单会在多家门店被处理
- 多对一——多笔订单在同一家门店处理 [correct]
- 多对多——订单可以同时在多家门店处理
> 每笔订单只会在一个门店位置处理，而一家门店一天里要处理很多订单。站在 Order 的角度看，这就是多对一。
```

接下来，我们用 Supplier 和 Shipment 把供应链补完整。
