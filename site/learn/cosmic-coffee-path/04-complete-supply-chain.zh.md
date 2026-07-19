---
title: "完整供应链"
slug: complete-supply-chain
description: "加入 Supplier 和 Shipment，补完 Fourth Coffee 本体——把采购、物流与零售连成一体。"
order: 4
embed: official/cosmic-coffee-step-3
---

## 补全整幅图

Fourth Coffee 不只是卖咖啡——它还要从世界各地的供应商采购咖啡豆、在门店收货，并追踪整条供应链。加入 **Supplier** 和 **Shipment**，这个闭环才算合上。

## Supplier

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `supplierId` | string | ✓ |
| `name` | string | |
| `country` | string | |
| `certification` | enum (Fair Trade, Rainforest Alliance, Organic, Direct Trade, None) | |
| `rating` | decimal | |

`certification` 属性是一个枚举，记录可持续方面的资质。`rating` 是小数（1–5），用来给质量打分。

## Shipment

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `shipmentId` | string | ✓ |
| `dispatchDate` | date | |
| `arrivalDate` | date | |
| `status` | enum (In Transit, Delivered, Delayed) | |
| `weight` | decimal (kg) | |

Shipment 扮演的是**枢纽实体**——它通过 Product 把 Supplier 和 Store 连了起来，桥接了这门生意的采购端与零售端。

## 新的关系

四条新关系补完了整条供应链：

- **sourcedFrom**——`Product` → `Supplier`（多对一）
  每种商品的咖啡豆都来自同一家供应商。

- **sentBy**——`Shipment` → `Supplier`（多对一）
  每一批货运都由一家供应商发出。

- **deliveredTo**——`Shipment` → `Store`（多对一）
  每一批货运都送达一家门店。

- **carries**——`Shipment` → `Product`（多对多）
  一批货运可以装载多种商品，一种商品也可以出现在多批货运里。

> **枢纽实体模式：** Shipment 连接了三个不同的实体（Supplier、Store、Product）。枢纽实体的威力就在于，它能把图里原本互不相连的部分接通。

## 完整的图

<ontology-embed id="official/cosmic-coffee-step-3" diff="official/cosmic-coffee-step-2" height="500px"></ontology-embed>

*完整的 Fourth Coffee 本体：6 种实体类型，7 条关系。Shipment 作为枢纽，连接着 Supplier、Store 和 Product。*

## 完整模型能回答什么

| 问题 | 图路径 |
|---|---|
| 哪些供应商提供有机咖啡豆？ | Product (isOrganic=true) → Supplier |
| 哪些门店收到过延迟的货运？ | Shipment (status=Delayed) → Store |
| 我们最好的供应商评分是多少？ | Product → Supplier (sort by rating) |
| 哪些有认证的供应商在给我们最大的门店供货？ | Supplier → Shipment → Store (sort by capacity) |

## GQL 查询示例

找出持有 Fair Trade 认证、并且给加州门店供货的供应商：

```gql
MATCH (sup:Supplier)<-[:sentBy]-(s:Shipment)-[:deliveredTo]->(st:Store)
WHERE sup.certification = 'Fair Trade' AND st.state = 'CA'
RETURN sup.name, st.name, s.status
```

## 我们建成了什么

| 步骤 | 新增实体 | 累计 | 关键概念 |
|---|---|---|---|
| 1 | Customer、Order、Product | 3 | 实体类型、标识符、基数 |
| 2 | Store | 4 | 位置建模、多对一 |
| 3 | Supplier、Shipment | 6 | 供应链、枢纽实体 |

## 关键收获

1. **从小处起步**——三个实体就足以创造价值
2. **枢纽实体**（比如 Shipment）能把不同的业务领域桥接起来
3. **枚举属性**在模型层面就把数据质量守住了
4. **图是一步步长起来的**——每加一步，就多一类查询能力
5. **GQL 查询**直接映射到本体结构——没有阻抗不匹配

```quiz
Q: 在这套本体里，Shipment 为什么被称作「枢纽实体」？
- 因为它的属性比任何其他实体都多
- 因为它连接了三个不同的实体：Supplier、Store 和 Product [correct]
- 因为它是被查询得最频繁的实体
- 因为它是模型里最后加入的那个实体
> Shipment 之所以是枢纽，是因为它同时与 Supplier（sentBy）、Store（deliveredTo）和 Product（carries）建立了关系——用一个实体，就把采购、物流和零售三个领域桥接在了一起。
```

你已经走完了 Fourth Coffee 学习路径！去[典藏](#/catalogue)加载任意一步，动手交互探索。
