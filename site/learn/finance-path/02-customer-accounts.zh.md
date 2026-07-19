---
title: "客户与账户"
slug: customer-accounts
description: "定义 Customer 与 Account——银行业务的地基，连同持有关系与金融属性。"
order: 2
embed: official/finance-step-1
---

## 银行业务的地基

任何一家金融机构，都从两个核心概念开始：

- **Customer（客户）**——账户是谁的？
- **Account（账户）**——钱存在哪里、由谁打理？

这一对构成了任何银行本体的地基。其余所有金融产品，都要通过它们接进来。

## 定义实体

### Customer

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `customerId` | string | ✓ |
| `name` | string | |
| `ssn` | string | |
| `creditScore` | integer | |
| `riskProfile` | string | |

`creditScore` 是整数（300–850），用于放贷决策。`riskProfile` 属性记录银行自己给出的风险判断，服务于合规与持续监控。

> **敏感数据提示：** 像 `ssn` 这样的属性，在本体里只是元数据——它们描述的是哪些数据*存在*，而不是这些数据的实际值。本体是一张模式，不是一个数据库。

### Account

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `accountNumber` | string | ✓ |
| `type` | string | |
| `balance` | decimal (USD) | |
| `interestRate` | decimal (%) | |
| `openDate` | date | |

`type` 属性用来区分支票、储蓄和证券账户。`interestRate` 用的是百分比单位。

## 持有关系

- **owns**——`Customer` → `Account`（一对多）一位客户可以持有多个账户（支票、储蓄、证券），但每个账户只属于一位客户。

## 目前的图

<ontology-embed id="official/finance-step-1" height="300px"></ontology-embed>

*Customer 与 Account 由持有关系连起来。简单，但这是地基。*

## 我们学到了什么

- **整数属性**很适合评分与分级（creditScore）
- **百分比单位**（%）标示的是费率类属性
- **owns** 关系确立了最根本的那条归属链
- 本体描述的是数据的*形状*，而不是数据本身——SSN 这类敏感字段只以元数据的形式出现

```quiz
Q: 为什么 creditScore 建模成整数，而不是字符串？
- 因为字符串在数据库里更难存
- 因为整数类型支持数值比较和范围查询（比如 creditScore > 700） [correct]
- 因为信用评分永远是三位数
- 因为整数占用的存储空间更小
> 用整数类型，本体就等于对外声明：creditScore 支持数值运算——比较、区间、平均、阈值。换成字符串属性，这份能力就传达不到查询引擎那里。
```

接下来，我们加入 Transaction 来追踪账户活动。
