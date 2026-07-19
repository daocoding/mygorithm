---
title: "完整的大学模型"
slug: complete-university
description: "加入 Department，让大学本体完整起来——把教师、课程和学生组织进各个专业项目。"
order: 4
embed: official/university-step-3
---

## 组织结构

大学是按 **Department**（院系）划分的——院系是承载师资、开设课程、授予学位的行政单位。加入 Department，就搭起了把一切串在一起的组织层级。

## Department 实体

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `departmentId` | string | ✓ |
| `name` | string | |
| `building` | string | |
| `budget` | float | |
| `headOfDept` | string | |

`budget` 这个 float 让资源分配类查询成为可能。`headOfDept` 属性指向领导该院系的那位教授——这是组织层级里常见的自引用模式。

## 新增关系

- **belongs_to**（隶属于）——`Professor` → `Department`（多对一）
  教授挂靠在某个院系之下。

- **offers**（开设）——`Department` → `Course`（一对多）
  院系开设课程，作为其专业项目的一部分。

> **组织层级：** Department 位于大学本体的顶端，向下同时连着 Professor（师资）和 Course（课程体系）。这个枢纽位置让它特别适合做汇总查询，也就是“院系级统计”。

## 完整的图

<ontology-embed id="official/university-step-3" diff="official/university-step-2" height="500px"></ontology-embed>

*完整的大学本体：5 个实体、6 条关系。Department 同时统管师资和课程体系。*

## 完整模型能回答什么

| 问题 | 图路径 |
|---|---|
| 哪些院系学生的平均 GPA 最高？ | Department → Course ← Enrollment ← Student (avg GPA) |
| 哪些教授教了本院系之外的课？ | Professor → Department vs Professor → Course → Department |
| 各院系的选课率分别是多少？ | Department → Course ← Enrollment (count) / Course.maxEnrollment |
| 哪些院系拥有最多的终身教职教师？ | Department ← Professor (tenured=true, count) |

## GQL 查询示例

找出学生学得吃力的院系（平均成绩低于 B）：

```gql
MATCH (d:Department)-[:offers]->(c:Course)<-[:for_course]-(e:Enrollment)<-[:enrolls_in]-(s:Student)
WHERE e.grade IN ['C', 'D', 'F']
RETURN d.name, c.title, COUNT(e) AS struggling_count
ORDER BY struggling_count DESC
```

## 我们搭出了什么

| 步骤 | 新增实体 | 累计 | 关键概念 |
|---|---|---|---|
| 1 | Student, Course, Enrollment | 3 | 关联实体、多对多 |
| 2 | Professor | 4 | 传递式查询、布尔属性 |
| 3 | Department | 5 | 组织层级、枢纽实体 |

## 核心要点

1. **关联实体**(Enrollment)化解带属性的多对多关系
2. **传递式查询**沿多跳路径遍历，挖出单跳看不见的洞察
3. **布尔属性**(tenured)支撑分类过滤
4. **组织层级**(Department)提供汇总分组的维度
5. **枢纽实体**(Department)把本体的多个分支连到一起

```quiz
Q: 为什么说 Department 是这个大学本体里的“枢纽实体”？
- 因为它的属性最多
- 因为它同时连着 Professor 和 Course，位于组织层级的顶端 [correct]
- 因为它是最后加进来的
- 因为枢纽实体必须有 budget 属性
> Department 通过 belongs_to 向下连到 Professor，又通过 offers 向下连到 Course。这两条连接让它成为组织上的枢纽——最适合做那些需要在院系层面把师资数据和课程数据合在一起的汇总查询。
```

你已经走完大学系统学习路径！到[目录](#/catalogue)里加载任意一步，就能交互式地继续探索。
