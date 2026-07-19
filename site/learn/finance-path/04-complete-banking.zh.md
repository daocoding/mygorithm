---
title: "完整的银行模型"
slug: complete-banking
description: "加入 Loan 与 Investment，补完这套银行本体——把信贷产品与投资持仓接进来。"
order: 4
embed: official/finance-step-3
---

## 金融产品

除了基础的账户和交易，银行还有两大类产品：

- **Loans（贷款）**——银行把钱借出去的信贷产品
- **Investments（投资持仓）**——客户用来增值财富的持仓

把这两类加进来，整幅图就完整了，同时也带出一组有意思的多路径关系。

## Loan

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `loanId` | string | ✓ |
| `principal` | decimal (USD) | |
| `apr` | decimal (%) | |
| `term` | integer (months) | |
| `status` | string | |

`term` 是以月为单位的整数——时长类属性常见的写法。`apr`（Annual Percentage Rate，年化利率）用的是百分比单位。

## Investment

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `holdingId` | string | ✓ |
| `symbol` | string | |
| `shares` | decimal | |
| `purchasePrice` | decimal (USD) | |
| `currentValue` | decimal (USD) | |

`symbol` 属性（比如 MSFT、AAPL）标识具体的股票。同时保留 `purchasePrice` 和 `currentValue`，才算得出盈亏。

## 新增关系

四条关系把金融产品接了进来：

- **has_loan**——`Customer` → `Loan`（一对多）一位客户可以有多笔贷款。

- **funds**——`Account` → `Loan`（一对多）账户是贷款还款的资金来源。

- **holds**——`Customer` → `Investment`（一对多）客户的投资组合。

- **linked_to**——`Account` → `Investment`（一对多）证券账户与投资持仓相关联。

> **多路径模式：** Investment 通过*两条*不同的路径连到 Customer：一条是直接的 `holds`，另一条绕经 `Account → linked_to`。这份冗余是刻意留的——它同时刻画了持有（这是谁的？）和资金来源（哪个账户在背后支撑？）。

## 完整的图

<ontology-embed id="official/finance-step-3" diff="official/finance-step-2" height="500px"></ontology-embed>

*完整的银行与金融本体：5 个实体，6 条关系。Loan 与 Investment 同时经由 Customer 和 Account 接入。*

## 完整模型能回答什么

| 问题 | 图路径 |
|---|---|
| 哪些高风险客户背着大额贷款？ | Customer (riskProfile=high) → Loan (principal > 100K) |
| 头部客户的组合市值是多少？ | Customer → Investment (sum currentValue) |
| 哪些账户既在支撑贷款、又挂着投资？ | Account → Loan AND Account → Investment |
| 哪些客户的投资跑赢了自己的贷款成本？ | Customer → Investment (currentValue) vs Customer → Loan (principal × apr) |

## GQL 查询示例

找出投资组合市值超过其贷款本金总额的客户：

```gql
MATCH (c:Customer)-[:holds]->(inv:Investment),
      (c)-[:has_loan]->(loan:Loan)
WITH c, SUM(inv.currentValue) AS portfolio, SUM(loan.principal) AS debt
WHERE portfolio > debt
RETURN c.name, portfolio, debt
```

## 我们建了什么

| 步骤 | 新增实体 | 累计 | 核心概念 |
|---|---|---|---|
| 1 | Customer, Account | 2 | 持有关系、金融标识符 |
| 2 | Transaction | 3 | 活动追踪、datetime 精度 |
| 3 | Loan, Investment | 5 | 金融产品、多路径关系 |

## 核心要点

1. **归属链**（Customer → Account → Transaction）支撑合规类查询
2. **Datetime 精度**对金融数据至关重要
3. **多路径关系**用来刻画同一条连接的不同侧面
4. **时长类属性**（term 以月计）用整数搭配单位
5. 金融本体描述的是数据的形状——敏感数据始终留在源系统里

```quiz
Q: 为什么 Investment 既通过「holds」连到 Customer，又通过「linked_to」连到 Account？
- 这是个错误——只需要一条关系就够了
- 因为两条关系刻画的是不同的侧面：持有关系，还是资金来源 [correct]
- 因为 Investment 至少要有两条关系才成立
- 因为一对多关系总是成对出现
> 「holds」回答的是「这笔投资是谁的？」，「linked_to」回答的是「哪个账户在给它出钱？」——这是两个不同的问题，答案也可能不同（比如一个联名账户，为其中一个人的投资出资）。
```

你已经走完「银行与金融」这条学习路径！去[典藏](#/catalogue)里加载任意一步，动手拆开看看。
