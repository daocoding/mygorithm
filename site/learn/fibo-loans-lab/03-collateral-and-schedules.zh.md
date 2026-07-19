---
title: 抵押品与还款计划
slug: collateral-and-schedules
description: 用 FIBO 的抵押品与还款计划概念，为模型加上担保协议和还款节奏。
order: 3
embed: official/fibo-loans-step-2
reviewStatus: under-human-review
---

## 从合约到结构

当你加上 FIBO 的两个概念之后，一笔贷款才真正具备可运营的意义：

- **Collateral** —— 为还款提供担保的东西（改编自 [FBC/DebtAndEquities/Debt](https://github.com/edmcouncil/fibo/tree/master/FBC/DebtAndEquities/Debt) 中的 `fibo-fbc-dae-dbt:Collateral`）
- **LoanPaymentSchedule** —— 还款在时间上的预期安排（改编自 [LOAN/LoansGeneral/Loans](https://github.com/edmcouncil/fibo/tree/master/LOAN/LoansGeneral/Loans) 中的 `fibo-loan-ln-ln:LoanPaymentSchedule`）

这两处补充，抓住了 FIBO 的两个核心关切：**担保协议**与**时间性义务**。

## 新增属性

### Collateral

| 属性 | 类型 | 说明 |
|---|---|---|
| `assetType` | string | 标识符——资产的种类（如 "real property"、"vehicle"、"securities"） |
| `appraisedValue` | decimal (USD) | 评估时点的市场价值 |

> **FIBO 参考**：在完整本体中，债务抵押品建模为 `fibo-fbc-dae-dbt:Collateral`，既可以表示实物资产，也可以表示非实物的质押资产。在 FIBO 的 Mortgages 模块（[LOAN/RealEstateLoans/Mortgages](https://github.com/edmcouncil/fibo/tree/master/LOAN/RealEstateLoans/Mortgages)）中，`LoanSecuredByRealEstate` 把抵押品约束为 `fibo-fnd-plc-rp:RealProperty`，并通过 `owl:Restriction` 块关联到 `SecurityAgreement`。

### LoanPaymentSchedule

| 属性 | 类型 | 说明 |
|---|---|---|
| `scheduleId` | string | 标识符 |
| `expectedPayments` | integer | 预计的还款期数 |

## 新增关系

- **securedBy**：`Loan` → `Collateral` (`one-to-many`) —— 一笔贷款可以由多项资产担保
- **repaidBySchedule**：`Loan` → `LoanPaymentSchedule` (`one-to-one`) —— 每笔贷款有一份主还款计划

## 第 2 步图谱（与第 1 步的差异）

<ontology-embed id="official/fibo-loans-step-2" diff="official/fibo-loans-step-1" height="380px"></ontology-embed>

*高亮的是新增实体：Collateral 与 LoanPaymentSchedule 为贷款模型补上了担保结构和时间结构。*

```quiz
Q: 在 FIBO 中，Collateral 这个概念出自哪里？
- LOAN/LoansGeneral/Loans
- FBC/DebtAndEquities/Debt [correct]
- FND/Agreements/Contracts
- FND/Places/RealProperty
> Collateral 定义在 FIBO 的 FBC（Financial Business and Commerce）领域下的 DebtAndEquities/Debt 模块中。它表示为担保还款义务而质押的资产——这个概念被所有担保类借贷共用，并不限于按揭。
```
