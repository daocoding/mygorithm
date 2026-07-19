---
title: 贷款服务与还款历史
slug: servicing-and-payment-history
description: 用 FIBO 的贷款服务机构和可审计的还款事件扩展模型。
order: 4
embed: official/fibo-loans-step-3
reviewStatus: under-human-review
---

## 运营生命周期

放款之后，贷款就进入服务运营阶段。FIBO 用两个模块来刻画这一转变：

- **Servicer** —— 负责收取和处理还款的机构（改编自 [LOAN/LoansGeneral/Loans](https://github.com/edmcouncil/fibo/tree/master/LOAN/LoansGeneral/Loans) 中的 `fibo-loan-ln-ln:Servicer`）
- **PaymentHistory** —— 汇总层面的还款记录（改编自 [LOAN/LoansGeneral/Loans](https://github.com/edmcouncil/fibo/tree/master/LOAN/LoansGeneral/Loans) 中的 `fibo-loan-ln-ln:PaymentHistory`，它扩展了 [FBC/ProductsAndServices/ClientsAndAccounts](https://github.com/edmcouncil/fibo/tree/master/FBC/ProductsAndServices/ClientsAndAccounts) 的交易记录范式）
- **PaymentTransaction** —— 原子级的还款事件（改编自 `fibo-loan-ln-ln:IndividualPaymentTransaction`，后者本身基于 `fibo-fbc-pas-caa:IndividualTransaction`）

这正对应了真实借贷平台的做法：把合约意图和执行日志分开。

## 新增属性

### Servicer

| 属性 | 类型 | 说明 |
|---|---|---|
| `servicerId` | string | 标识符 |
| `organizationName` | string | 贷款服务机构的名称 |

### PaymentHistory

| 属性 | 类型 | 说明 |
|---|---|---|
| `paymentHistoryId` | string | 标识符 |

### PaymentTransaction

| 属性 | 类型 | 说明 |
|---|---|---|
| `paymentTransactionId` | string | 标识符 |
| `amount` | decimal (USD) | 还款金额 |
| `postedAt` | datetime | 该笔还款的入账时间 |

## 新增关系

- **servicedBy**：`Loan` → `Servicer` (`many-to-one`) —— 多笔贷款可以由同一家机构服务
- **hasPaymentHistory**：`LoanPaymentSchedule` → `PaymentHistory` (`one-to-one`) —— 把计划中的预期与实际记录连起来
- **hasIndividualPayment**：`PaymentHistory` → `PaymentTransaction` (`one-to-many`) —— 每份还款历史包含许多笔交易事件

## 审计轨迹

有了这些连接，你就能在模型里走出一条清晰的路径：

`Loan` → `LoanPaymentSchedule` → `PaymentHistory` → `PaymentTransaction`

这条路径支撑审计查询、逾期分析和服务质量指标——正是这类图遍历，让本体驱动的数据集成体现出价值。

> **FIBO 参考**：在生产级的 FIBO 中，贷款服务与还款历史范式横跨 LOAN 和 FBC 两个模块：`Loan` 关联到一个贷款专属账户，还款历史建模为交易记录，单笔还款交易则记录事件级的事实。我们的简化模型抓住了这一核心范式。参见 [LOAN/LoansGeneral/Loans](https://github.com/edmcouncil/fibo/tree/master/LOAN/LoansGeneral/Loans) 和 [FBC/ProductsAndServices/ClientsAndAccounts](https://github.com/edmcouncil/fibo/tree/master/FBC/ProductsAndServices/ClientsAndAccounts)。

## 第 3 步图谱（与第 2 步的差异）

<ontology-embed id="official/fibo-loans-step-3" diff="official/fibo-loans-step-2" height="420px"></ontology-embed>

*三个新实体（Servicer、PaymentHistory、PaymentTransaction）搭起了一层运营视角，用来追踪贷款生命周期中的事件。*

```quiz
Q: 像 amount 和 postedAt 这样的原子级还款事件，应该放在哪个实体里？
- Loan
- Servicer
- PaymentHistory
- PaymentTransaction [correct]
> PaymentHistory 是汇总容器。原子事件属于 PaymentTransaction，它保存用于对账和审计轨迹的事件级细节。这种拆分遵循 FIBO 的建模范式：把汇总记录与单笔交易区分开。
```
