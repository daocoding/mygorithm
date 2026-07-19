---
title: 核心贷款三角
slug: core-loan-triad
description: 建模 FIBO 贷款三角的基础——Loan、Borrower 与 Lender，连同它们的属性和关系。
order: 2
embed: official/fibo-loans-step-1
reviewStatus: under-human-review
---

## 合约内核

任何一个借贷系统，都从 FIBO 贷款与债务模块中的三个核心概念起步：

- **Loan** —— 债务工具，也是合约的外壳 (`LOAN/LoansGeneral/Loans`)
- **Borrower** —— 承担还款义务的一方角色 (`FBC/DebtAndEquities/Debt`)
- **Lender** —— 提供资金的发起方角色 (`FBC/DebtAndEquities/Debt`)

在 FIBO 的 OWL 本体中，它们分别建模为 `fibo-loan-ln-ln:Loan`、`fibo-fbc-dae-dbt:Borrower` 和 `fibo-fbc-dae-dbt:Lender`。
LOAN 模块导入并约束这些参与方角色概念，使其适用于贷款场景。我们简化了类层级，但保留了核心语义。

## 关键属性

### Loan

| 属性 | 类型 | 说明 |
|---|---|---|
| `loanId` | string | 标识符 |
| `principalAmount` | decimal (USD) | 最初约定的贷款金额 |
| `isInterestOnly` | boolean | 借款人在初始期限内是否只付利息 |

### Borrower

| 属性 | 类型 | 说明 |
|---|---|---|
| `borrowerId` | string | 标识符 |
| `name` | string | 参与方名称 |
| `creditScore` | integer | 授信审批指标（如 FICO 分数） |

### Lender

| 属性 | 类型 | 说明 |
|---|---|---|
| `lenderId` | string | 标识符 |
| `name` | string | 机构名称 |
| `lenderType` | string | 类别（如 "bank"、"credit union"、"mortgage company"） |

## 关系

FIBO 把贷款中的参与方角色建模为从合约对象指向参与方的关系：

- **owedBy**：`Loan` → `Borrower` (`many-to-one`) —— 一笔贷款恰好由一个借款人承担，但一个借款人可以持有多笔贷款
- **originatedBy**：`Loan` → `Lender` (`many-to-one`) —— 一笔贷款由一个贷款人发放，但一个贷款人可以发放很多笔贷款

> **FIBO 参考**：在完整的 FIBO 模型里，borrower 与 lender 是合约参与方角色概念，贯穿债务与贷款本体使用，其角色语义扎根于参与方与合约范式。为清晰起见，我们采用了简化的直接实体模型。参见 [FBC Debt](https://github.com/edmcouncil/fibo/tree/master/FBC/DebtAndEquities/Debt)、[LOAN LoansGeneral](https://github.com/edmcouncil/fibo/tree/master/LOAN/LoansGeneral/Loans) 和 [FND Parties](https://github.com/edmcouncil/fibo/tree/master/FND/Parties)。

## 第 1 步图谱

<ontology-embed id="official/fibo-loans-step-1" height="340px"></ontology-embed>

*三个实体、两条关系，构成核心贷款三角——每一个 FIBO 借贷模型的地基。*

```quiz
Q: 哪条关系最能表达贷款的还款责任？
- Borrower → Loan (originatedBy)
- Loan → Borrower (owedBy) [correct]
- Lender → Loan (owedBy)
- Loan → Lender (hasCollateral)
> 在这个模型里，贷款通过 `owedBy` 指向借款人，使还款义务从合约对象出发被明确表达出来。这遵循了 FIBO 的范式：义务的方向从金融工具指向参与方。
```
