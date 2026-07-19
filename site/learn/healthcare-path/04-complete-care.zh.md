---
title: "完整的诊疗模型"
slug: complete-care
description: "加入 Prescription，补完这套医疗本体——把诊断连到治疗，闭合整个诊疗周期。"
order: 4
embed: official/healthcare-step-3
---

## 治疗链

医疗这块拼图的最后一片是 **Prescription**——针对诊断给出的治疗回应。它闭合了整个诊疗周期：就诊 → 诊断 → 治疗。

## Prescription 实体

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `rxNumber` | string | ✓ |
| `medication` | string | |
| `dosage` | string | |
| `frequency` | string | |
| `refillsRemaining` | integer | |

标识符是 `rxNumber`（处方号）——药房行业的标准标识符。`refillsRemaining` 这个整数属性支撑续方追踪和用药依从性监测。

## 新增关系

- **treated_by**——`Diagnosis` → `Prescription`（一对多）一条诊断可以引出多张处方（比如同一种病开了几种药）。

- **prescribes**——`Provider` → `Prescription`（一对多）医务人员为自己的患者开具处方。

> **诊疗链：** 完整的路径现在是 `Patient → Diagnosis → Prescription`，而 `Provider` 在每一环上都接着（接诊、下诊断、开处方）。这正是真实临床工作流的样子。

## 完整的图

<ontology-embed id="official/healthcare-step-3" diff="official/healthcare-step-2" height="500px"></ontology-embed>

*完整的医疗本体：5 个实体，6 条关系。诊疗链从 Patient 出发，经 Diagnosis 抵达 Prescription。*

## 完整模型能回答什么

| 问题 | 图路径 |
|---|---|
| 哪些患者需要续方？ | Patient → Diagnosis → Prescription (refillsRemaining=0) |
| 哪些医务人员开药最多？ | Provider → Prescription (count) |
| 哪些重症诊断还没有对应的治疗？ | Diagnosis (severity=severe) 且无 → Prescription |
| 哪些专科医生既下诊断、也为同一病情开药？ | Provider → Diagnosis AND Provider → Prescription |

## GQL 查询示例

找出被诊断为重症、且处方即将用完的患者：

```gql
MATCH (p:Patient)-[:diagnosed_with]->(d:Diagnosis)-[:treated_by]->(rx:Prescription)
WHERE d.severity = 'severe' AND rx.refillsRemaining <= 1
RETURN p.patientId, d.description, rx.medication, rx.refillsRemaining
```

## 我们建了什么

| 步骤 | 新增实体 | 累计 | 核心概念 |
|---|---|---|---|
| 1 | Patient, Provider, Appointment | 3 | 共享实体、就诊排期 |
| 2 | Diagnosis | 4 | 标准化编码、双向连接 |
| 3 | Prescription | 5 | 诊疗链、治疗追踪 |

## 核心要点

1. **共享实体**（Appointment、Diagnosis）把多个角色连在一起
2. **标准化编码**（ICD、Rx）打通跨系统互操作
3. **诊疗链**（Patient → Diagnosis → Prescription）刻画临床工作流
4. **Provider 在每一环上都出现**——正对应它在医疗交付中的中心角色
5. **整数属性**（refillsRemaining、duration）支撑运营类查询

```quiz
Q: 在完整的医疗本体里，Provider 实体是怎么连接的？
- Provider 只连到 Appointment
- Provider 同时连到 Appointment、Diagnosis 和 Prescription——对应它在诊疗每一环上的角色 [correct]
- Provider 直接连到 Patient
- Provider 只连到 Prescription
> Provider 是这套本体里连接最多的实体——接诊、下诊断、开处方。这正对应真实世界的工作流：在诊疗链的每一个环节上，医务人员都在场。
```

你已经走完「医疗管理系统」这条学习路径！去[典藏](#/catalogue)里加载任意一步，动手拆开看看。
