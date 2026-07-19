---
title: 冷链物流
slug: cold-chain-logistics
description: 加入 Shipment 和 ColdChainSensor，为易腐品物流层建模——以及驱动 Zava 最重要那条告警规则的实时温度遥测数据。
order: 4
embed: official/zava-grove-to-shelf-step-3
---

## Zava 一天里最贵的几分钟

HarvestLot 一离开包装厂，倒计时就开始了。水果是易腐品。对某个品种来说，超过安全温度只要 15 分钟，就可能让整柜冷藏集装箱报废——损失轻松六位数。冷链这一层，正是 Zava 在语义建模上的投入回报最狠的地方。

两个新实体刻画这个领域：

- **Shipment**——一个冷藏集装箱或一辆卡车，载着一个或多个 HarvestLot 驶向零售配送中心。
- **ColdChainSensor**——装在运输上的传感器，持续上传温度与湿度遥测数据。

## 实体

### Shipment

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `shipmentId` | string | ✓ |
| `departureDate` | datetime | |
| `etaDate` | datetime | |
| `modality` | string | |
| `containerId` | string | |

### ColdChainSensor

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `sensorId` | string | ✓ |
| `sensorModel` | string | |
| `temperatureC` | decimal (°C) | |
| `humidityPct` | decimal (%) | |

在 Microsoft Fabric IQ 里，`ColdChainSensor` 是**时序实体**的典型例子——它的读数绑定的是 Eventhouse，而不是 Lakehouse 表。本体把这道分界藏了起来：查询照样沿着 `Sensor → Shipment` 遍历过去，不必知道底下跑的是哪个引擎。

## 新增关系

| 起点 | 谓词 | 终点 | 基数 |
|---|---|---|---|
| Shipment | carries | HarvestLot | 一对多 |
| Shipment | monitoredBy | ColdChainSensor | 一对多 |

注意 `Shipment` 扮演的是**枢纽**角色——它把静态的 Lakehouse 世界（HarvestLot 溯源链）和流式的 Eventhouse 世界（传感器遥测数据）桥接了起来。

## 冷链超温查询

Zava 演示里的招牌问题：

> *“运单 SH-2026-04812 的温度刚刚突破 9°C。哪些零售订单会受波及？”*

放在今天，这是一场跨五个系统的人工追查。有了本体，它就是一次遍历：

```
ColdChainSensor[temperatureC > FruitVariety.maxStorageTempC + 2]
   → Shipment
   → HarvestLot
   → (later) Order → Store → Retailer
```

零售那一侧，我们下一步就接上。

## 目前的图

<ontology-embed id="official/zava-grove-to-shelf-step-3" diff="official/zava-grove-to-shelf-step-2" height="450px"></ontology-embed>

*八个实体。右边这条分支（Sensor → Shipment）是实时遥测一侧，左边这条（HarvestLot → Plot → Farm → Grower）是溯源一侧。本体把两者统一了起来。*

```quiz
Q: 说 `Shipment` 是一个“枢纽”实体，究竟是什么意思？
- 它是图里体量最大的实体
- 它用一个共享概念，把本来彼此隔离的两个领域——溯源（采收批次）和遥测（传感器）——连了起来 [correct]
- 其他所有实体都必须经由它相连
- RDF 合规要求必须有枢纽
> 枢纽实体连接的是本来分处不同系统的领域。Shipment 把 HarvestLot（Lakehouse 溯源）和 ColdChainSensor（Eventhouse 遥测）接在一起，于是一次图遍历就能横跨两边。
```

下一步我们把闭环收到零售端——配送中心、门店，以及那些受影响的订单。
