---
title: 构建你的第一个本体
slug: building-your-first-ontology
description: 一步步用可视化设计器从零创建一个本体——添加实体、定义属性、用关系连接起来，最后导出为 RDF。
order: 4
embed: official/cosmic-coffee
---

## 我们要做什么

在这个教程里，你会创建一个简单的 **Library**（图书馆）本体，包含三个实体类型：`Book`、`Author` 和 `Member`，并用关系把它们连起来。做完之后，你手上就有了一个合法的 RDF 文件，可以直接交给 Microsoft Fabric IQ 或任何语义工具使用。

## 第 1 步：打开设计器

点击顶部导航栏里的 **Designer** 按钮，或者直接访问 [/#/designer](#/designer)。你会看到一块空白画布：左边是实体表单，右边是实时更新的图预览。

## 第 2 步：创建实体类型

用 **+ Add Entity** 按钮添加三个实体：

**Book**
- 名称（Name）：`Book`
- 图标（Icon）：`📚`
- 颜色（Color）：挑一个蓝色
- 属性（Properties）：
  - `isbn` —— string，**标识符** ✓
  - `title` —— string
  - `publishedYear` —— integer

**Author**
- 名称：`Author`
- 图标：`✍️`
- 颜色：挑一个绿色
- 属性：
  - `authorId` —— string，**标识符** ✓
  - `name` —— string
  - `nationality` —— string

**Member**
- 名称：`Member`
- 图标：`👤`
- 颜色：挑一个紫色
- 属性：
  - `memberId` —— string，**标识符** ✓
  - `name` —— string
  - `joinDate` —— date

每添加一个实体，都留意右边的图预览是如何实时更新的。

## 第 3 步：添加关系

切换到 **Relationships** 标签页，添加：

| 关系 | 源 | 目标 | 基数 |
|-------------|------|-----|-------------|
| `writtenBy` | Book | Author | 多对一 |
| `borrowedBy` | Book | Member | 多对多 |

`writtenBy` 是多对一，因为很多本书可以共用同一位作者，而每本书只有一位主要作者。`borrowedBy` 是多对多，因为一本书可以被很多会员借阅，一位会员也可以借很多本书。

## 第 4 步：校验

点击工具栏里的 **Validate** 按钮。如果一切正常，你会看到一条绿色的“No issues found”提示。否则就照着报出来的问题逐条修：

- 每个实体必须至少有一个标识符属性
- 关系引用的实体类型必须真实存在
- 不能有重复的 ID

## 第 5 步：预览 RDF

在预览面板里点击 **RDF** 标签页。你会看到带语法高亮的实时 RDF/OWL 输出。这就是 Fabric IQ 这类工具真正读取的那个文件。

<ontology-embed id="official/cosmic-coffee" height="400px"></ontology-embed>

*Fourth Coffee 本体就是用同样的流程做出来的。你的 Library 本体看起来会很像——实体是彩色的节点，关系是带方向的连线。*

## 第 6 步：导出

你有三个选择：

1. **Download RDF** —— 把一个 `.rdf` 文件存到你的下载文件夹
2. **Submit to Catalogue** —— 打开一键提交 PR 的流程，把你的本体贡献到社区目录（需要用 GitHub 登录）
3. **Copy JSON** —— 复制 JSON 表示形式，方便在应用里使用

## 接下来做什么？

- 逛一逛 [Catalogue](#/catalogue)，看看别人的本体都是怎么组织的
- 读一读[本体设计模式](#/learn/ontology-design-patterns)，了解命名约定和最佳实践
- 在首页试试 **Query Playground**，用自然语言向你的本体提问

## 要点回顾

- 设计器提供了一套可视化、免写代码的本体构建流程
- 每个实体都需要一个名称、至少一个属性，以及一个标识符
- 关系用名称和基数把实体连接起来
- 实时的图预览和 RDF 预览，让你边设计边看到反馈
- 导出 RDF 给 Fabric IQ 用，或者直接提交到社区目录

```quiz
Q: 为什么 Book 和 Member 之间的 borrowedBy 关系要设成多对多？
- 一本书只能被借一次
- 每位会员同一时间只能借一本书
- 一本书先后可以被很多会员借阅，而一位会员也能借很多本书 [correct]
- 多对多是所有关系的默认基数
> 同一本书在不同时间可以被不同会员借走，每位会员也可以同时借多本书——正是这种双向的“多”，让它成为多对多。
```
