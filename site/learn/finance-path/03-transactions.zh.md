---
title: "交易"
slug: transactions
description: "加入 Transaction 记录，追踪账户上每一笔借记、贷记与转账。"
order: 3
embed: official/finance-step-2
---

## 追踪活动

没有交易记录的账户，只是一个静态余额。加入 **Transaction** 之后，钱的流动就被捕捉下来了——每一笔消费、存入、转账和手续费。

于是你可以问：
- 「这位客户上个月在餐饮上花了多少？」
- 「哪些账户的交易模式异常？」
- 「不同账户类型的平均交易金额是多少？」

## Transaction 实体

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `transactionId` | string | ✓ |
| `amount` | decimal (USD) | |
| `type` | string | |
| `timestamp` | datetime | |
| `merchant` | string | |

`timestamp` 用的是 datetime 而不只是 date，因为金融交易需要精度——对欺诈检测来说，下午 2:30 的一笔消费和 2:31 的一笔，是两回事。

`merchant` 属性记录交易发生在哪里——做消费类别分析时很有用。

## 新增关系

- **has_transaction**——`Account` → `Transaction`（一对多）每个账户随时间会累积很多笔交易，但每笔交易只属于一个账户。

这把归属链又延长了一节：`Customer → Account → Transaction`。

## 生长中的图

<ontology-embed id="official/finance-step-2" diff="official/finance-step-1" height="400px"></ontology-embed>

*Transaction 补上了活动这一层。归属链长成了：Customer → Account → Transaction。*

## 我们学到了什么

- **Datetime 精度**在金融与合规场景里很重要
- **归属链**（Customer → Account → Transaction）支撑逐层下钻的查询
- `merchant` 属性不必新建一个 Merchant 实体，就打开了消费分析的空间
- 每加入一个新实体，你能回答的问题就深一层

```quiz
Q: 为什么 Transaction 的 timestamp 用 datetime 类型，而不是 date？
- 因为所有和时间相关的字段默认都用 datetime
- 因为金融交易需要精确到具体时刻，才能做欺诈检测和审计追溯 [correct]
- 因为 date 类型在现代本体里已经废弃了
- 因为 datetime 比 date 更省存储
> 金融合规和欺诈检测都要求精确的时间戳。同一天里相隔几分钟的两笔交易，可能就是一个欺诈模式。datetime 同时保留日期和时间，正好提供了这份精度。
```

接下来，我们加入 Loan 和 Investment，把银行的产品线补齐。
