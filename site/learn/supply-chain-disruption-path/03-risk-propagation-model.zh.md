---
title: "风险传播模型"
slug: risk-propagation-model
description: "看懂中断如何级联——用 7 条关系刻画供应商受影响 → 零部件风险 → 产品敞口 → 缓解动作的完整链条。"
order: 3
---

## 级联：7 条关系

这套本体的威力在于它的关系——关系编码了影响如何在供应链里流动。数据智能体正是顺着这些路径，去回答"这家供应商出事，会波及多少条产品线？"之类的问题。

### 1. **Supplier supplies Component**（一对多）

```
Supplier "ChipX Corp" 
  supplies→ Component "GPU Module"
         → Component "Memory Board"
         → Component "Power Supply"
```

- **为什么重要**：一家供应商出问题，它供的所有零部件都会跟着受影响
- **查询示例**："列出所有由台湾供应商提供的零部件"

### 2. **Component used in ProductLine**（多对多）

```
Component "GPU Module"
  usedIn→ ProductLine "Gaming Laptop 2024"
       → ProductLine "Workstation Pro"
       → ProductLine "Tablet Plus"
```

- **为什么重要**：单个零部件断供，可能让多条产品线同时停摆
- **查询示例**："有多少条产品线依赖这个零部件？"

### 3. **DisruptionEvent affects Supplier**（多对多）

```
DisruptionEvent "Taiwan Power Outage 2024-05-01"
  affects→ Supplier "ChipX Corp"
        → Supplier "Memory Inc"
```

- **为什么重要**：一场灾害可能同时击中多家供应商
- **查询示例**："哪些供应商在洪水影响区内？"

### 4. **DisruptionEvent triggers RiskAssessment**（一对多）

```
DisruptionEvent "Taiwan Power Outage"
  triggers→ RiskAssessment "Gaming Laptop - Impact Analysis"
         → RiskAssessment "Workstation - Impact Analysis"
```

- **为什么重要**：每次中断都会为受影响的产品线触发一轮详细的影响分析
- **查询示例**："这次中断一共有多少收入面临风险？"

### 5. **RiskAssessment recommends MitigationAction**（一对多）

```
RiskAssessment "Gaming Laptop - Impact Analysis"
  recommends→ MitigationAction "Activate Alt Supplier X"
           → MitigationAction "Increase Safety Stock"
           → MitigationAction "Redesign Component"
```

- **为什么重要**：每一轮影响分析都会产出一份按优先级排序的行动清单
- **查询示例**："要把中断影响降到最低，最该做哪个动作？"

### 6. **MitigationAction activates AlternativeSupplier**（多对多）

```
MitigationAction "Activate Alt Supplier X"
  activates→ AlternativeSupplier "ChipX Europe"
          → AlternativeSupplier "SemiCorp Japan"
```

- **为什么重要**：一个动作可以同时把多个备份供应商拉上线
- **查询示例**："哪些预先认证的供应商可以接手？"

### 7. **AlternativeSupplier canReplace Supplier**（多对一）

```
AlternativeSupplier "ChipX Europe"
  canReplace→ Supplier "ChipX Corp"

AlternativeSupplier "SemiCorp Japan"  
  canReplace→ Supplier "ChipX Corp"
```

- **为什么重要**：关键供应商往往备有多个已审批的备份
- **查询示例**："这家供应商有没有已审批的备份？"

## 完整的级联示例

我们拿一个真实场景，把影响一路追下去：

```
DISRUPTION
│
├─ Taiwan Power Outage (2024-05-01, Critical severity)
│
├─ AFFECTS
│  └─ Supplier "ChipX Corp" (singleSourced=true)
│     ├─ SUPPLIES
│     │  ├─ Component "GPU Module" (daysOfSupplyOnHand=3)
│     │  │  ├─ USED IN
│     │  │  │  ├─ ProductLine "Gaming Laptop 2024" ($50M annual revenue)
│     │  │  │  ├─ ProductLine "Workstation Pro" ($30M annual revenue)
│     │  │  │
│     │  │  └─ TRIGGERS RiskAssessment
│     │  │     ├─ revenueAtRisk=$80M
│     │  │     ├─ timeToImpactDays=3
│     │  │     │
│     │  │     └─ RECOMMENDS
│     │  │        ├─ MitigationAction "Activate ChipX Europe"
│     │  │        │  ├─ estimatedCost=$2M
│     │  │        │  ├─ leadTimeSavedDays=2
│     │  │        │  │
│     │  │        │  └─ ACTIVATES
│     │  │        │     ├─ AlternativeSupplier "ChipX Europe" 
│     │  │        │     │  ├─ qualificationStatus=Approved
│     │  │        │     │  ├─ capacityAvailable=50,000 units/month
│     │  │        │     │  ├─ pricePremiumPercent=12%
│     │  │        │     │  │
│     │  │        │     │  └─ CAN REPLACE
│     │  │        │     │     └─ Supplier "ChipX Corp"
│     │  │        │     │
│     │  │        │     └─ AlternativeSupplier "SemiCorp Japan"
│     │  │        │        └─ (secondary option)
│     │  │        │
│     │  │        └─ MitigationAction "Increase Safety Stock"
│     │  │           └─ estimatedCost=$500K
│     │  │
│     │  └─ Component "Memory Board"
│     │     └─ (similar cascade...)
```

## 这套结构为什么能支撑自动化

你的数据智能体现在可以：

1. **检测**——"盯住这些供应商和这个区域"
2. **追溯**——"ChipX Corp 一出问题，自动追到受影响的全部 14 条产品线"
3. **量化**——"算出面临风险的总收入（8000 万美元）和距离受影响的时间（3 天）"
4. **推荐**——"启用预先认证的替代方案：省下 2 天，多花 200 万美元，换回 8000 万美元的损失"
5. **执行**——"发出采购告警、更新生产排期、通知相关方"
6. **学习**——"记录哪些动作真正奏效，以及实际影响与预估影响的差距"

## 基数规则

| 关系 | 基数 | 原因 |
|---|---|---|
| Supplier → Component | 1:N | 一家供应商可能提供多个零部件 |
| Component → ProductLine | M:N | 零部件被复用，产品之间共享零部件 |
| Disruption → Supplier | M:N | 一场灾害击中多家供应商；一家供应商也面临多种威胁 |
| Disruption → Assessment | 1:N | 每次中断都会为每条受影响的产品线生成评估 |
| Assessment → Action | 1:N | 每份评估都会推荐多个动作 |
| Action → Alternative | M:N | 一个动作可启用多个备份；一个备份也能应付多种情况 |
| Alternative → Supplier | M:1 | 同一家主供应商可以有多个预先认证的备份 |

下一节，我们来看怎么用这个模型在实际中跑通缓解流程。
