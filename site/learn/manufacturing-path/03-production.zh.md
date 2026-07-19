---
title: "生产追踪"
slug: production
description: "加入 Work-Order 和 Part，追踪正在生产什么——把机器和它的产出连接起来。"
order: 3
embed: official/manufacturing-step-2
---

## 从监测到生产

传感器告诉我们机器运行得*怎么样*，但我们还需要知道它们*在生产什么*。**Work-Order** 和 **Part** 两个实体，为工厂模型补上生产追踪。

加上生产追踪之后，你可以问：
- “这个班次哪台机器产出的零件最多？”
- “有多少工单已经落后于计划？”
- “CNC-01 上正在加工哪些零件？”

## Work-Order 实体

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `workOrderId` | string | ✓ |
| `priority` | string | |
| `status` | string | |
| `startDate` | date | |
| `dueDate` | date | |

工单同时有 `startDate` 和 `dueDate`——这样才算得出计划达成情况。再结合 `priority`，就能支撑生产排程类的查询。

## Part 实体

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `partId` | string | ✓ |
| `name` | string | |
| `material` | string | |
| `weight` | float | |
| `tolerance` | float | |

`tolerance` 属性定义允许的加工偏差，也就是公差。公差越严的零件，越需要高精度机床——这是生产排程里的一个关键约束。

## 新增关系

- **assigned_to**（指派给）——`Work-Order` → `Machine`（多对一）
  工单被指派到具体的机器上生产。

- **produces**（产出）——`Work-Order` → `Part`（一对多）
  一张工单产出一个或多个零件。

- **has_part**（拥有零件）——`Machine` → `Part`（一对多）
  机器产出零件（从产出这一侧看）。

> **生产链路：** `Machine ← Work-Order → Part` 这条链路，通过一个排程实体把设备和产出连了起来。这和医疗场景里 Appointment 连接 Patient 与 Provider 是同一个套路——中间那个实体代表的是事件本身。

## 逐步长大的图

<ontology-embed id="official/manufacturing-step-2" diff="official/manufacturing-step-1" height="400px"></ontology-embed>

*Work-Order 和 Part 加入图中，在物联网基础之上补上了生产追踪。diff 高亮的是新增的部分。*

## 我们学到了什么

- **生产链路**通过排程实体(Work-Order)把设备和产出连接起来
- **成对的日期属性**(startDate/dueDate)让计划达成情况可以被追踪
- **公差属性**把制造精度要求编码进了模型
- 工厂模型现在同时覆盖了监测（传感器）和生产（工单）

```quiz
Q: Part 实体上的 tolerance 属性代表什么？
- 允许出现的最大缺陷零件数
- 允许的加工偏差，也就是公差——超出公差的零件需要更高精度的机床 [correct]
- 加工这个零件允许占用的时间
- 零件能承受的温度范围
> 公差定义了零件的实际尺寸相对规格可以偏离多少。公差越严，越需要高精度机床和更细致的质量管控——这让它成为生产排程中的一个关键约束。
```

下一节，我们加入 Quality-Check，合上生产闭环。
