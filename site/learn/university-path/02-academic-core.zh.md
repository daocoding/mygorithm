---
title: "教务核心"
slug: academic-core
description: "定义 Student、Course 和 Enrollment——支撑学籍记录的关联实体模式。"
order: 2
embed: official/university-step-1
---

## 学籍记录的地基

学籍记录围绕一个核心问题展开：*谁选了哪门课，又学得怎么样？* 三个实体就能回答它：

- **Student**（学生）——谁在学？
- **Course**（课程）——教的是什么？
- **Enrollment**（选课记录）——把某个学生、某门课和一个成绩连在一起的那条记录

## 定义实体

### Student

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `studentId` | string | ✓ |
| `name` | string | |
| `gpa` | float | |
| `enrollmentYear` | integer | |
| `major` | string | |

`gpa` 属性是 float——平均绩点的取值范围是 0.0 到 4.0。这个汇总指标让学业情况查询和优等生名单计算成为可能。

### Course

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `courseId` | string | ✓ |
| `title` | string | |
| `credits` | integer | |
| `level` | string | |
| `maxEnrollment` | integer | |

`level` 属性(100, 200, 300, 400)表示课程难度和先修要求。`maxEnrollment` 这个 integer 让容量规划成为可能。

### Enrollment

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `enrollmentId` | string | ✓ |
| `semester` | string | |
| `grade` | string | |
| `enrollDate` | date | |
| `status` | string | |

Enrollment 是一个**关联实体**——它存在的意义，就是把 Student 和 Course 连起来，并携带额外的上下文（成绩、学期、状态）。

## 关系

- **enrolls_in**（选课）——`Student` → `Enrollment`（一对多）
  一个学生跨多个学期会有多条选课记录。

- **for_course**（对应课程）——`Enrollment` → `Course`（多对一）
  每条选课记录对应一门具体的课。

> **关联实体模式：** 当两个实体之间是多对多、而这段关系本身还带属性时，你就该建一个关联实体。一个学生选很多门课，一门课有很多学生。Enrollment 坐在中间，带着成绩、学期和状态。这是本体设计里最常见的模式之一。

## 目前的图

<ontology-embed id="official/university-step-1" height="350px"></ontology-embed>

*Student 和 Course 通过 Enrollment 相连——经典的关联实体模式。*

## 我们学到了什么

- **关联实体**(Enrollment)化解带属性的多对多关系
- **float 属性**(GPA)支撑汇总计算和阈值判断
- **integer 属性**(credits、maxEnrollment)支撑容量和课业负荷规划
- 教务核心的主线是 Student → Enrollment → Course

```quiz
Q: 为什么把 Enrollment 建成独立实体，而不是直接在 Student 和 Course 之间连一条关系？
- 为了让图里的节点更多
- 因为 Enrollment 自己带属性(成绩、学期、状态)，这些属性既不属于 Student 也不属于 Course [correct]
- 本体至少要有三个实体
- 实体之间不允许直接建立关系
> 一条直连 Student 和 Course 的关系，没地方安放成绩、学期和状态。关联实体模式把这段关系本身升格成一等公民的实体，于是“这个学生这学期在这门课上拿了什么成绩？”才问得出来——因为答案挂在连接上，而不在两端任何一头。
```

下一节，我们加入 Professor，追踪师资安排。
