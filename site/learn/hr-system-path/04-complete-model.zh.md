---
title: "完整的人力资源模型"
slug: complete-model
description: "加入 PerformanceReview，把完整的人力资源本体用到真实的人力分析问题上。"
order: 4
embed: community/ravi-chandu/hr-system
---

## 补上人力分析这一层

最后一个实体是 **PerformanceReview**。它按评估周期，把评估结果挂到员工身上。

关系：

- `Employee` -> `PerformanceReview`（一对多）

### PerformanceReview 的属性

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `reviewId` | string | ✓ |
| `reviewPeriod` | string | |
| `rating` | enum | |
| `reviewDate` | date | |

到这一步，这套本体已经能在同一张图上回答人力资源的日常问题和战略问题。

## 完整的图

<ontology-embed id="community/ravi-chandu/hr-system" height="460px"></ontology-embed>

*人力资源系统本体，共 5 个实体：Employee、Department、Position、Assignment、PerformanceReview。*

## 图查询示例

| 问题 | 图上的路径 |
|---|---|
| 哪些部门的资深员工最多？ | Department <- Assignment <- Employee（`jobLevel=senior`） |
| 过去一年里哪些员工换过岗位？ | Employee -> Assignment（按日期存在多条记录）-> Position |
| 哪些团队拿到的优秀评级特别多？ | Department <- Assignment <- Employee -> PerformanceReview（`rating=outstanding`） |
| 哪些任职记录已经失效？ | Assignment（`endDate` 已填，或 `isPrimary=false`） |

## 要点回顾

1. 把**人**、**组织单元**和**岗位**拆成彼此独立的实体。
2. 用 **Assignment** 这个关联实体承载带时间维度的任职历史。
3. 用 **PerformanceReview** 把可度量的结果挂到人力实体上。
4. 保持标识符稳定，用枚举值约束状态取值。

```quiz
Q: 哪个实体让你能够回溯岗位和部门随时间发生的变化？
- Employee
- Department
- Assignment [correct]
- PerformanceReview
> Assignment 为每一条"员工—部门—岗位"的关联记录了起止日期。没有它，任职历史就无法干净地追溯。
```

你已经完成了人力资源系统学习路径。可以在[目录](#/catalogue/community/ravi-chandu/hr-system)中打开这个模型，或者到[设计器](#/designer/community/ravi-chandu/hr-system)里继续迭代。
