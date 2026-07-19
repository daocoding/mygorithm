---
title: "车间现场"
slug: factory-floor
description: "定义 Machine 和 Sensor——实时监测工厂设备的物联网基础。"
order: 2
embed: official/manufacturing-step-1
---

## 物联网基础

每座智能工厂都从两个概念起步：

- **Machine**（机器）——车间里有哪些设备？
- **Sensor**（传感器）——它们正在产生什么数据？

Machine 和 Sensor 构成遥测主干。在追踪生产和质量之前，你得先知道什么设备在运行、它们又在上报什么。

## 定义实体

### Machine

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `machineId` | string | ✓ |
| `name` | string | |
| `type` | string | |
| `status` | string | |
| `installDate` | date | |

`status` 属性记录设备的运行状态——`running`、`idle`、`maintenance` 或 `offline`。有了它，实时看板和维护排程才有依据。

### Sensor

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `sensorId` | string | ✓ |
| `type` | string | |
| `unit` | string | |
| `lastReading` | float | |
| `threshold` | float | |

`threshold` 属性定义告警边界。当 `lastReading` 超过 `threshold` 时，系统触发告警。这个模式是预测性维护的基础。

## 关系

- **monitors**（监测）——`Sensor` → `Machine`（多对一）
  同一台机器可以被多个传感器监测——一个测温度，一个测振动，等等。

> **归属层级：** 在物联网本体里，传感器属于机器。方向很重要：是传感器监测机器，不是反过来。物联网平台正是用这种父子层级来组织遥测数据的。

## 目前的图

<ontology-embed id="official/manufacturing-step-1" height="300px"></ontology-embed>

*一个简单但有意义的起点：机器，以及监测它们的传感器。*

## 我们学到了什么

- **物联网层级**用父子关系来表达(Sensor → Machine)
- **状态属性**支撑实时的运行情况追踪
- **阈值属性**驱动预测性维护告警
- 哪怕只有两个实体，也能构成一条有用的遥测主干

```quiz
Q: 为什么 Sensor 实体同时需要 lastReading 和 threshold 两个属性？
- 互为备份，以防其中一个出错
- threshold 定义告警边界——当 lastReading 超过它时，系统触发告警，支撑预测性维护 [correct]
- 所有物联网标准都强制要求这两个值
- threshold 用来计算传感器的精度
> 阈值模式是预测性维护的基础。把当前读数与已知的安全边界作比较，系统就能自动发现异常，在设备真正故障之前提醒操作人员。
```

下一节，我们用 Work-Order 和 Part 加上生产追踪。
