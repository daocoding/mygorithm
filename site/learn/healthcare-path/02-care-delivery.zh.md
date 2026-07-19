---
title: "诊疗交付"
slug: care-delivery
description: "定义 Patient、Provider 与 Appointment——支撑医疗排期与诊疗交付的三个核心实体。"
order: 2
embed: official/healthcare-step-1
---

## 诊疗交付的地基

医疗服务的交付，围绕三个概念展开：

- **Patient（患者）**——谁在接受诊疗？
- **Provider（医务人员）**——谁在提供诊疗？
- **Appointment（就诊预约）**——诊疗在什么时间、什么地点发生？

这三个实体撑起了医疗的排期与交付。之后的每一次诊断、每一次治疗，都从一次预约流出来。

## 定义实体

### Patient

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `patientId` | string | ✓ |
| `mrn` | string | |
| `dateOfBirth` | date | |
| `bloodType` | string | |
| `allergies` | string | |

`mrn`（Medical Record Number，病案号）是医院内部的标识符。本体的标识符用的是 `patientId`；`mrn` 则是一个领域专有属性，对应到 EHR 系统里的编号。

### Provider

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `providerId` | string | ✓ |
| `name` | string | |
| `specialty` | string | |
| `licenseNumber` | string | |
| `department` | string | |

`specialty` 和 `department` 这两个属性，让你可以按临床领域筛选医务人员——转诊和分诊类的查询全靠它们。

### Appointment

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `appointmentId` | string | ✓ |
| `scheduledTime` | datetime | |
| `duration` | integer (minutes) | |
| `type` | string | |
| `status` | string | |

`duration` 属性用整数搭配「分钟」单位——这样才能做排期计算和资源利用率分析。

## 关系

- **has_appointment**——`Patient` → `Appointment`（一对多）一位患者随着时间会有很多次就诊预约。

- **sees**——`Provider` → `Appointment`（一对多）一位医务人员要处理很多次预约。

> **共享实体模式：** Appointment *同时*连向 Patient 和 Provider。它是两个各自独立的实体发生交互的会合点。只要有两个角色参与同一个事件，这个模式就会出现。

## 目前的图

<ontology-embed id="official/healthcare-step-1" height="350px"></ontology-embed>

*Patient 与 Provider 都连向 Appointment——诊疗交付的会合点。*

## 我们学到了什么

- **共享实体**（Appointment）把两个独立的角色（Patient、Provider）连在一起
- **时长类属性**用整数搭配单位（分钟、小时、天）
- **领域专有标识符**（MRN）与本体标识符（patientId）可以并存
- 排期三角（Patient–Appointment–Provider）就是整套医疗本体的地基

```quiz
Q: 为什么 Appointment 要同时连接 Patient 和 Provider，而不是只连其中一个？
- 这样图看起来更完整
- 因为 Appointment 是共享实体——它代表两个角色发生交互的那个点 [correct]
- 因为每个实体都必须至少有两条关系
- 因为 Patient 和 Provider 的属性是一样的
> 一次就诊，本质上就是患者和医务人员共同参与的事件。两条关系都建出来，才拿得到完整的排期图景，也才能从任意一端提问：「这位患者下次什么时候来？」或者「这位医生一天看多少位患者？」
```

接下来，我们加入 Diagnosis，用来记录病情。
