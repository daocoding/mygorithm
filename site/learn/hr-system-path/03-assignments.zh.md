---
title: "任职记录"
slug: assignments
description: "引入 Assignment 作为关联实体，把员工、部门、岗位之间的任职历史建成模型。"
order: 3
---

## 任职历史带来的麻烦

一个员工会在不同时期换部门、换岗位。一个部门可以容纳很多员工。一个岗位在不同时间可以由不同的人来担任。

这显然不是简单的一对一结构。

## 用 Assignment 做关联实体

创建 **Assignment**，把三者连起来：

- `Employee` -> `Assignment`（一对多）
- `Assignment` -> `Department`（多对一）
- `Assignment` -> `Position`（多对一）

关系本身的上下文信息，都由 Assignment 来承载。

### Assignment 的属性

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `assignmentId` | string | ✓ |
| `startDate` | date | |
| `endDate` | date | |
| `isPrimary` | boolean | |

有了 `startDate` 和 `endDate`，你就能回答带时间的历史问题：

- "第二季度谁在财务部？"
- "今年有哪些员工换过部门？"

## 这个模式的其他用法

同样的模式在很多领域都能见到：

- 学生—课程：通过 Enrollment
- 客户—产品：通过 Order 的行项目
- 员工—部门—岗位：通过 Assignment

只要一段关系本身需要携带属性，就该用关联实体。

```quiz
Q: 为什么 Assignment 应该是一个独立实体？
- 因为它能让图里的图标更好看
- 因为它承载了 startDate、endDate 这些属于关系本身的属性 [correct]
- 因为它让标识符变得不再必要
- 因为它能阻止出现多对一关系
> Assignment 保存的是任职随时间变化的上下文。这些属性属于这段关系，而不属于 Employee、Department 或 Position 中的任何一个。
```

接下来，我们加入绩效评估，把人力分析模型补完整。
