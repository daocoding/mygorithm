---
title: "师资"
slug: faculty
description: "加入 Professor，追踪谁教什么——通过授课安排把教师、课程和学生连起来。"
order: 3
embed: official/university-step-2
---

## 加入师资

这些课是谁教的？**Professor** 实体补上了“教”这个维度——把教师连到课程上，再顺着连到学生。

加入 Professor 之后，你可以问：
- “哪位教授开的 400 级课程最多？”
- “Smith 教授的课，学生平均 GPA 是多少？”
- “哪些拿到终身教职的教师在上入门课？”

## Professor 实体

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `professorId` | string | ✓ |
| `name` | string | |
| `rank` | string | |
| `tenured` | boolean | |
| `officeHours` | string | |

`rank` 属性（Assistant, Associate, Full，即助理教授、副教授、正教授）体现学术职级。`tenured` 这个 boolean 让关于职位保障和学校长期投入的查询成为可能。

## 新增关系

- **teaches**（讲授）——`Professor` → `Course`（一对多）
  一位教授每学期教一门或多门课。

- **advises**（指导）——`Professor` → `Student`（一对多）
  一位教授指导本专业的多名学生。

> **传递式查询：** 有了 Professor → Course ← Enrollment ← Student，你现在可以问那些跨越授课关系的问题了：“哪些学生正在上有终身教职的教授开的课？”回答它需要沿 Professor → Course → Enrollment → Student 一路走下去。

## 逐步长大的图

<ontology-embed id="official/university-step-2" diff="official/university-step-1" height="400px"></ontology-embed>

*Professor 带着授课和指导两条关系加入。diff 高亮的是新增的部分。*

## 我们学到了什么

- **布尔属性**(tenured)造出可用于过滤的是/否分类
- **传递式查询**跨越多条关系，把相隔很远的实体连起来
- **学术职级**遵循既定的阶梯(Assistant → Associate → Full)
- 这张图现在既支持以学生为中心的查询，也支持以教师为中心的查询

```quiz
Q: 在这个大学本体里，一个传递式查询长什么样？
- 查询单个实体的属性
- 沿 Professor → Course → Enrollment → Student 跨越多条关系，把相隔很远的实体连起来 [correct]
- 用 ID 查出某位教授
- 统计系统里一共有多少门课
> 传递式查询是图式本体最大的长处之一。沿 Professor → Course → Enrollment → Student 一路遍历，你就能回答“哪些学生在有终身教职的教授班上？”这类问题——把本来没有直接关系、只靠中间节点相连的实体接上。
```

下一节，我们加入 Department，把学术组织结构搭起来。
