---
title: "完整的工厂模型"
slug: complete-factory
description: "加入 Quality-Check，让制造本体完整起来——合上从生产到检验的闭环。"
order: 4
embed: official/manufacturing-step-3
---

## 合上质量闭环

零件做出来，制造并没有结束——它还得经过检验。**Quality-Check** 通过核验零件是否符合规格，把生产循环合上。

## Quality-Check 实体

| 属性 | 类型 | 标识符？ |
|---|---|---|
| `checkId` | string | ✓ |
| `inspector` | string | |
| `checkDate` | date | |
| `passed` | boolean | |
| `defectCode` | string | |

`passed` 这个布尔值是最关键的属性——它决定一个零件是发货还是返工。`defectCode` 属性则把不合格情况分类，供根因分析使用。

## 新增关系

- **inspects**（检验）——`Quality-Check` → `Part`（多对一）
  每一次质检针对一个具体零件。同一个零件可能经历多次检验（首检，以及返工后的复检）。

> **反馈闭环：** 一旦质检不合格，生产链路就反向回溯：`Quality-Check (passed=false) → Part → Work-Order → Machine`。智能工厂正是靠这条反馈闭环找出有问题的机器，让生产质量随时间持续改善。

## 完整的图

<ontology-embed id="official/manufacturing-step-3" diff="official/manufacturing-step-2" height="500px"></ontology-embed>

*完整的智能制造本体：5 个实体、5 条关系。Quality-Check 把从检验回到生产的反馈闭环合上。*

## 完整模型能回答什么

| 问题 | 图路径 |
|---|---|
| 哪些机器生产出了检验不合格的零件？ | Machine → Part ← Quality-Check (passed=false) |
| 不良零件产出时，哪些传感器处于异常状态？ | Sensor → Machine → Part ← Quality-Check (passed=false) |
| 按工单优先级看，不良率分别是多少？ | Work-Order (priority) → Part ← Quality-Check |
| 哪些零件需要复检？ | Part ← Quality-Check (passed=false, count > 1) |

## GQL 查询示例

把传感器异常和质量不合格关联起来：

```gql
MATCH (s:Sensor)-[:monitors]->(m:Machine)-[:has_part]->(p:Part)<-[:inspects]-(qc:QualityCheck)
WHERE s.lastReading > s.threshold AND qc.passed = false
RETURN m.name, s.type, s.lastReading, p.name, qc.defectCode
```

## 我们搭出了什么

| 步骤 | 新增实体 | 累计 | 关键概念 |
|---|---|---|---|
| 1 | Machine, Sensor | 2 | 物联网层级、遥测 |
| 2 | Work-Order, Part | 4 | 生产链路、公差 |
| 3 | Quality-Check | 5 | 反馈闭环、检验 |

## 核心要点

1. **物联网层级**把传感器挂在机器之下，便于遥测数据聚合
2. **生产链路**通过排程实体把设备和产出连接起来
3. **质量反馈闭环**让根因分析可以贯穿整条生产链路
4. **基于阈值的告警**驱动预测性维护
5. **布尔属性**(passed)在流程中造出清晰的判定点

```quiz
Q: Quality-Check 是怎样在制造本体里形成反馈闭环的？
- 它直接连到 Machine
- 一次不合格的检验可以沿 Part → Work-Order → Machine 回溯，定位缺陷来源 [correct]
- 它回环连到 Sensor 实体
- 质检并不会形成反馈闭环
> 当一次质检不合格时，Quality-Check → Part → Work-Order → Machine 这条路径能把缺陷追溯到源头。这个反馈闭环是智能制造持续改进的根本——它告诉你到底是哪些机器、哪些工单、哪些工况在产出不良品。
```

你已经走完智能制造学习路径！到[目录](#/catalogue)里加载任意一步，就能交互式地继续探索。
