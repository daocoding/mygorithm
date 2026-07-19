---
title: 风险与分类器
slug: risk-and-classifiers
description: 加入 FIBO 的所有权与留置权分类器，支撑授信审批和抵押品风险分析。
order: 5
embed: official/fibo-loans-step-4
reviewStatus: under-human-review
---

## 分类层

FIBO 大量依赖显式的分类器——这类实体的主要职责就是给别的实体归类。在这最后一步，我们加入两个对按揭和担保类借贷的风险分析至关重要的概念：

- **OwnershipInterest** —— 对抵押品法律所有权类型的分类（改编自 [LOAN/LoansGeneral/Loans](https://github.com/edmcouncil/fibo/tree/master/LOAN/LoansGeneral/Loans) 中的 `fibo-loan-ln-ln:OwnershipInterest`，其根基是 `fibo-fnd-oac-own:Ownership`）
- **LenderLienPosition** —— 对贷款人就抵押资产主张的受偿顺位的分类（改编自 [LOAN/LoansGeneral/Loans](https://github.com/edmcouncil/fibo/tree/master/LOAN/LoansGeneral/Loans) 中的 `fibo-loan-ln-ln:LenderLienPosition`）

## 分类器为什么重要

在 FIBO 的 Mortgages 模块（[LOAN/RealEstateLoans/Mortgages](https://github.com/edmcouncil/fibo/tree/master/LOAN/RealEstateLoans/Mortgages)）中，留置权顺位决定了止赎时的受偿优先级。第一顺位留置权的按揭，其回收预期强于次级留置权，这直接影响：

- 信用风险建模
- 违约损失率估计
- 组合风险汇总
- 监管资本计算

> **FIBO 参考**：FIBO 的 Mortgages 本体用 `owl:Restriction` 块来约束不动产抵押品与合约语义。在 LOAN 本体中，`SecurityAgreement` 和 `Loan` 会进一步被 `LenderLienPosition`、`OwnershipInterest` 这类分类器的用法所约束。参见 [LOAN/RealEstateLoans/Mortgages.rdf](https://github.com/edmcouncil/fibo/blob/master/LOAN/RealEstateLoans/Mortgages.rdf) 和 [LOAN/LoansGeneral/Loans.rdf](https://github.com/edmcouncil/fibo/blob/master/LOAN/LoansGeneral/Loans.rdf)。

## 新增关系

- **classifiesCollateralOwnership**：`OwnershipInterest` → `Collateral` (`one-to-many`)
- **hasLienPosition**：`Collateral` → `LenderLienPosition` (`many-to-one`)

## 第 4 步图谱（与第 3 步的差异）

<ontology-embed id="official/fibo-loans-step-4" diff="official/fibo-loans-step-3" height="460px"></ontology-embed>

*两个分类器实体（OwnershipInterest 与 LenderLienPosition）为模型补齐了风险与授信审批语义。*

## 完整的改编模型

你也可以查看用同一批 FIBO 源概念构建的完整外部子集：

<ontology-embed id="external/fibo/loans-general" height="420px"></ontology-embed>

## 你构建了什么

现在你有了一个循序渐进、受 FIBO 启发的贷款本体，覆盖：

| 层次 | 实体 | FIBO 源模块 |
|---|---|---|
| 合约参与方 | Loan, Borrower, Lender | [LOAN/LoansGeneral/Loans](https://github.com/edmcouncil/fibo/tree/master/LOAN/LoansGeneral/Loans) |
| 担保与还款计划 | Collateral, LoanPaymentSchedule | [FBC/DebtAndEquities/Debt](https://github.com/edmcouncil/fibo/tree/master/FBC/DebtAndEquities/Debt) |
| 贷款服务运营 | Servicer, PaymentHistory, PaymentTransaction | [LOAN/LoansGeneral/Loans](https://github.com/edmcouncil/fibo/tree/master/LOAN/LoansGeneral/Loans) + [FBC/ProductsAndServices/ClientsAndAccounts](https://github.com/edmcouncil/fibo/tree/master/FBC/ProductsAndServices/ClientsAndAccounts) |
| 风险分类器 | OwnershipInterest, LenderLienPosition | [LOAN/LoansGeneral/Loans](https://github.com/edmcouncil/fibo/tree/master/LOAN/LoansGeneral/Loans) + [FND/OwnershipAndControl/Ownership](https://github.com/edmcouncil/fibo/tree/master/FND/OwnershipAndControl) |

这是一个扎实的地基，可以继续向领域专属模块扩展——按揭类型、HELOC 产品、汽车信贷，或者小微企业贷款。

## 延伸阅读

- **FIBO GitHub**：[github.com/edmcouncil/fibo](https://github.com/edmcouncil/fibo)
- **FIBO 规范**：[spec.edmcouncil.org/fibo](https://spec.edmcouncil.org/fibo/)
- **EDM Council**：[edmcouncil.org](https://edmcouncil.org/)
- **FIBO Loans 模块**：[LOAN/LoansGeneral/Loans 源码](https://github.com/edmcouncil/fibo/tree/master/LOAN/LoansGeneral/Loans)
- **FIBO Mortgages 模块**：[LOAN/RealEstateLoans/Mortgages 源码](https://github.com/edmcouncil/fibo/tree/master/LOAN/RealEstateLoans/Mortgages)
- **FIBO Debt 模块**：[FBC/DebtAndEquities/Debt 源码](https://github.com/edmcouncil/fibo/tree/master/FBC/DebtAndEquities/Debt)
- **FIBO Clients and Accounts 模块**：[FBC/ProductsAndServices/ClientsAndAccounts 源码](https://github.com/edmcouncil/fibo/tree/master/FBC/ProductsAndServices/ClientsAndAccounts)

## 许可

本实验室引用的所有 FIBO 本体内容：

- **版权**归 EDM Council, Inc. 与 Object Management Group, Inc. 所有（准确的年份区间见各模块头部）
- **许可**基于 [MIT 许可证](https://opensource.org/licenses/MIT)

MIT 许可证允许使用、修改和再分发这些本体文件，包括用于商业目的，前提是保留版权声明。本实验室中的本体文件是为教学目的制作的改编子集。

```quiz
Q: 在抵押品模型中加入 LenderLienPosition，主要价值是什么？
- 它可以替代借款人信息
- 它记录了贷款人主张的受偿顺位，这是信用风险和损失建模的关键 [correct]
- 它保存还款的时间戳
- 它自动决定贷款的利率
> 留置权顺位刻画的是受偿优先级（比如第一顺位与次级留置权之分），这直接影响止赎时的回收预期。它对授信审批、组合风险模型和监管资本计算都至关重要——是 FIBO 债务与权益模块中的一个关键概念。
```
