---
title: 场景概览
slug: scenario-overview
description: FIBO 是什么、从何而来，以及本实验室要构建的东西。
order: 1
reviewStatus: under-human-review
---

## FIBO 是什么？

**金融行业业务本体**（Financial Industry Business Ontology，FIBO）是由 [EDM Council](https://edmcouncil.org/) 与 [Object Management Group](https://www.omg.org/)（OMG）共同开发的一套行业标准本体族。它为金融工具、参与方、合约和监管概念提供了形式化、机器可读的词汇表。

FIBO 的特点：

- **开源**，采用 [MIT 许可证](https://opensource.org/licenses/MIT)
- **托管在 GitHub**，仓库为 [edmcouncil/fibo](https://github.com/edmcouncil/fibo)
- **以 OWL 本体形式发布**，地址 [spec.edmcouncil.org/fibo](https://spec.edmcouncil.org/fibo/)
- **自 2012 年起持续开发**，主要金融机构、监管机构与标准化组织都有贡献

> **来源**：本实验室的概念主要改编自 `LOAN/LoansGeneral/Loans`，并辅以 `FBC/DebtAndEquities/Debt`、`FBC/ProductsAndServices/ClientsAndAccounts` 和 `FND/OwnershipAndControl/Ownership` 中的相关概念。完整的源模块见 [FIBO GitHub 仓库](https://github.com/edmcouncil/fibo)。

## 为什么要做这个实验室

FIBO 很庞大——数百个本体模块，覆盖证券、衍生品、公司行为、指数等等。单是 `LOAN` 领域就横跨多个子模块：

| FIBO 模块 | 覆盖内容 |
|---|---|
| `LOAN/LoansGeneral/Loans` | 贷款生命周期概念（贷款、贷款服务、还款历史、留置权与所有权分类器） |
| `FBC/DebtAndEquities/Debt` | 借款人与贷款人角色、抵押品、担保协议、债务条款 |
| `FBC/ProductsAndServices/ClientsAndAccounts` | 还款历史所依赖的交易记录与单笔交易 |
| `LOAN/RealEstateLoans/Mortgages` | 房地产专属约束（不动产抵押品与按揭构造） |
| `FND/OwnershipAndControl/Ownership` | 被贷款所有权分类器复用的所有权语义 |

*（来源：[FIBO 本体结构](https://github.com/edmcouncil/fibo/tree/master/LOAN)）*

本实验室抽取了一个可教学的子集，聚焦贷款合约与还款流转，让你不必在完整的模块层级里穿行，也能学会 FIBO 的建模范式。

## 我们要构建什么

我们将用四个递进的步骤，建出一个包含 10 个实体类型和 10 条关系的**贷款本体**：

1. **核心贷款三角** —— `Loan`、`Borrower`、`Lender`
2. **抵押品与还款计划** —— `Collateral`、`LoanPaymentSchedule`
3. **贷款服务与还款历史** —— `Servicer`、`PaymentHistory`、`PaymentTransaction`
4. **风险分类器** —— `OwnershipInterest`、`LenderLienPosition`

## 这个模型能回答的真实问题

- 哪些有抵押的贷款处在次级留置权顺位？
- 哪些借款人持有本金超过某一阈值的只付息贷款？
- 不同贷款服务机构之间，还款交易的模式有什么差别？
- 哪些所有权结构与还款问题相关？

## 许可与署名

本实验室改编自 EDM Council 的 FIBO 本体：

- **版权**：EDM Council, Inc. 与 Object Management Group, Inc.（准确的年份区间见各模块头部）
- **许可证**：[MIT 许可证](https://opensource.org/licenses/MIT)
- **源代码仓库**：[github.com/edmcouncil/fibo](https://github.com/edmcouncil/fibo)
- **规范**：[spec.edmcouncil.org/fibo](https://spec.edmcouncil.org/fibo/)

本实验室中的本体文件是简化过的、便于课堂使用的改编版本。它们保留了 FIBO 的核心语义，同时降低复杂度，以适合逐步讲解。

```quiz
Q: FIBO 由哪个组织开发和维护？
- 世界银行
- EDM Council 与 Object Management Group（OMG） [correct]
- 欧洲中央银行
- W3C 万维网本体工作组
> FIBO 由 EDM Council（企业数据管理委员会）与 Object Management Group 合作开发，基于 MIT 许可证开源，代码托管在 GitHub 的 edmcouncil/fibo 仓库。
```
