---
title: "诊断"
slug: diagnoses
description: "加入 Diagnosis 来记录病情——把患者连到自己的临床发现，把医务人员连到他们做出的判断。"
order: 3
embed: official/healthcare-step-2
---

## 记录临床发现

一次就诊会产出临床发现——患者到底是什么病？**Diagnosis** 实体就是用标准化编码把这些发现记录下来。

加入 Diagnosis 之后，你能回答：
- 「哪些患者被诊断出糖尿病？」
- 「上个季度哪位医务人员识别出的重症最多？」
- 「按科室看，最常见的诊断是哪些？」

## Diagnosis 实体

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `diagnosisId` | string | ✓ |
| `icdCode` | string | |
| `description` | string | |
| `severity` | string | |
| `diagnosedDate` | date | |

`icdCode` 属性存的是标准 ICD（国际疾病分类）编码——一套全球通用的编码体系。有了它，这套本体就能和保险、计费、科研系统对上话。

## 新增关系

- **diagnosed_with**——`Patient` → `Diagnosis`（一对多）一位患者的病史里可以有多条诊断。

- **diagnoses**——`Provider` → `Diagnosis`（一对多）医务人员根据自己的临床判断记录诊断。

> **双重归属：** Diagnosis 同时连向 Patient（病在谁身上）和 Provider（谁看出来的）。这条双向连接让两种视角都成立：以患者为中心的「我身上的所有病情」，和以医生为中心的「我判断过的所有病情」。

## 生长中的图

<ontology-embed id="official/healthcare-step-2" diff="official/healthcare-step-1" height="400px"></ontology-embed>

*Diagnosis 进入图中，同时连接 Patient 和 Provider。差异高亮标出了新增的部分。*

## 我们学到了什么

- **标准化编码**（ICD）让本体能与外部系统互操作
- **双向连接的实体**（Patient → Diagnosis ← Provider）同时留住了两种视角
- **严重程度属性**让风险分层与临床优先级排序成为可能
- 这张图现在既支持排期类查询（经由 Appointment），也支持临床类查询（经由 Diagnosis）

```quiz
Q: 为什么 ICD 编码属性对 Diagnosis 实体这么重要？
- 它能让诊断的标识符更短
- 它提供了一套全球标准的编码体系，让本体能与保险、计费和科研系统互操作 [correct]
- 所有本体格式都强制要求 ICD 编码
- 它能防止重复录入同一条诊断
> ICD（国际疾病分类）编码是给病情分类的通用标准。把它写进本体，互操作性就来了——同一个编码在电子病历、保险理赔、临床试验和公共卫生系统里，指的都是同一种病。
```

接下来，我们加入 Prescription，把治疗链补完。
