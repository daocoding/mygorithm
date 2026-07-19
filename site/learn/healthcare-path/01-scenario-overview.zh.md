---
title: "场景概览"
slug: scenario-overview
description: "认识这套医疗管理系统——一个需要用本体把患者、医务人员、诊断与治疗连起来的诊疗平台。"
order: 1
---

## 场景

你正在为一套**医疗管理系统**设计数据模型。这家医院网络需要追踪：

- **Patients（患者）**——病历、血型与过敏史
- **Providers（医务人员）**——医生与专科医师，带执业证书与所属科室
- **Appointments（就诊预约）**——为患者与特定医务人员安排就诊时间
- **Diagnoses（诊断）**——记录病情，带 ICD 编码与严重程度
- **Prescriptions（处方）**——追踪用药医嘱、剂量与续方次数

数据分散在电子健康档案（EHR）、预约排班系统、药房数据库与计费平台之间。

## 为什么需要本体？

一个临床问题，比如**「哪些患者被心内科医务人员诊断为重症，而手上的处方已经没有续方次数了？」**，要同时跨过患者档案、诊断史、医务人员专科和药房数据。

有了本体，它就映射成：`Patient → Diagnosis (severity=severe) ← Provider (specialty=Cardiology)`，加上 `Diagnosis → Prescription (refillsRemaining=0)`。

## 我们要建什么

| 步骤 | 实体 | 你会学到 |
|---|---|---|
| 1 | Patient, Provider, Appointment | 核心临床实体、就诊排期关系 |
| 2 | + Diagnosis | 病情记录、多来源关系 |
| 3 | + Prescription | 治疗链，闭合整个诊疗周期 |

走完这三步，你会得到一套 5 个实体、6 条关系的本体，覆盖从预约到治疗的完整诊疗历程。

## 关键概念

- **临床工作流**——预约、诊断、治疗
- **共享关系**——Patient 和 Provider 都连向 Appointment
- **诊疗链**——Patient → Diagnosis → Prescription
- **标准化标识符**——MRN（病案号）、ICD 编码、Rx 处方号

先从诊疗交付这块地基开始。
