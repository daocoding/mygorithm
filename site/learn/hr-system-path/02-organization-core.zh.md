---
title: "组织核心"
slug: organization-core
description: "定义 Employee、Department 和 Position，为组织结构搭出核心骨架。"
order: 2
---

## 搭起组织的骨架

任何人力资源本体都从三个核心实体开始：

- **Employee**：你员工队伍里的那个具体的人
- **Department**：组织工作的业务单元
- **Position**：描述职责和职级的岗位定义

这三个实体构成了招聘、汇报和人力规划所需的最小结构。

## 实体设计

### Employee

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `employeeId` | string | ✓ |
| `name` | string | |
| `hireDate` | date | |
| `employmentStatus` | enum | |
| `jobLevel` | enum | |

`employeeId` 是一个稳定的业务标识符。不要拿邮箱这类会变的属性当主键。

### Department

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `departmentId` | string | ✓ |
| `name` | string | |
| `budget` | decimal | |
| `status` | enum | |

把部门预算放进模型，同一张图就能同时支撑资源规划和成本中心分析。

### Position

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `positionId` | string | ✓ |
| `title` | string | |
| `level` | enum | |
| `salaryBand` | string | |

Position 把岗位定义和当前坐在这个岗位上的人分开了。

## 这样拆分为什么重要

如果把这些概念压进一个 "EmployeeProfile" 实体，你会失去处理以下情况的灵活性：

- 历史上的任职变动
- 岗位调动
- 招到人之前就已存在的空缺岗位

拆成独立实体，模型才能保持干净、好扩展。

```quiz
Q: 为什么要把 Position 建成独立实体，而不是把岗位相关字段直接挂在 Employee 上？
- 因为本体工具要求至少有三个实体
- 因为 Position 是一份可复用的岗位定义，能够独立于某个具体员工存在 [correct]
- 为了减少关系的数量
- 为了避免使用标识符属性
> Position 代表岗位本身（名称、职级、薪资带），Employee 代表人。把两者分开，才能表达空缺岗位和岗位调动，任职分析也更干净。
```

接下来，我们加入 Assignment，记录谁在什么时候、在哪里、担任了哪个岗位。
