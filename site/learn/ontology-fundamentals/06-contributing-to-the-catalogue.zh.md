---
title: 向目录贡献本体
slug: contributing-to-the-catalogue
description: 如何把你的本体分享给社区——fork 仓库、加上 RDF 和元数据、提交 PR，然后看着它出现在目录里。
order: 6
embed: official/university
---

## 社区目录

Ontology Playground 内置了一个本体[目录](#/catalogue)——其中一部分由项目团队维护（标记为“official”），另一部分由社区贡献。任何人都可以通过提交 pull request 把自己的本体加进来。

## 两种贡献方式

### 方式 A：在设计器里一键提交 PR

最快的贡献路径：

1. 打开 [Designer](#/designer)，做出你的本体（或者载入一个已有的）
2. 点击工具栏里的 **Submit to Catalogue**
3. 填写元数据：名称、描述、分类和标签
4. 用 GitHub 登录（设备码流程——不会保存任何密码）
5. 工具会自动 fork 仓库、创建分支、提交你的 RDF 和元数据，并开出一个 pull request

就这么简单。CI 流水线会校验你的 RDF、检查元数据模式、跑一遍测试，之后由维护者评审并合并。

### 方式 B：手动提交 PR

如果你更习惯直接用 Git：

1. 在 GitHub 上 **Fork** 这个仓库
2. 在 `catalogue/community/<your-github-username>/<ontology-slug>/` 下建一个目录
3. 放进两个文件：
   - `ontology.rdf` —— 你的 RDF/OWL 文件
   - `metadata.json` —— 描述你的本体

## 元数据格式

```json
{
  "name": "Library System",
  "description": "A public library with books, authors, members, and loans.",
  "icon": "📚",
  "category": "education",
  "tags": ["library", "books", "lending"],
  "author": "your-github-username"
}
```

| 字段 | 是否必填 | 说明 |
|-------|----------|-------------|
| `name` | 是 | 在目录中显示的名称 |
| `description` | 是 | 一句话概述 |
| `category` | 是 | 取以下之一：`retail`、`healthcare`、`finance`、`manufacturing`、`education`、`technology`、`general` |
| `icon` | 否 | 卡片上用的单个 emoji |
| `tags` | 否 | 供搜索用的小写关键词数组 |
| `author` | 否 | GitHub 用户名（一键流程会自动填好） |

## 校验规则

你的 PR 会自动按以下规则校验：

- **合法的 RDF/OWL**——必须能无错解析
- **往返一致性**——`parse(serialize(ontology))` 的结果必须与原来等价
- **元数据模式**——所有必填字段齐全，分类取值合法
- **目录命名**——只能用小写字母和数字、连字符、下划线
- **不允许符号链接**——出于安全考虑，目录中的符号链接会被拒绝

## 合并之后会发生什么？

一旦合并，构建流水线就会：

1. 运行 `npm run catalogue:build`——把所有 RDF 文件编译进 `catalogue.json`
2. 部署更新后的站点——你的本体随即出现在 [Gallery](#/catalogue) 中
3. 它会立刻可供嵌入、深链接，也能在 playground 里直接载入

<ontology-embed id="official/university" height="400px"></ontology-embed>

*University System 本体是官方目录条目之一。社区贡献用的是同一套格式——你的本体在 Gallery 里看起来就是这个样子。*

## 让评审更顺利的几个建议

- **描述写好一点**——说清楚你的本体建的是哪个领域的模型、给谁用
- **加上有意义的标签**——方便别人在搜索里找到你的本体
- **先在本地测一遍**——推送前跑一下 `npm run validate -- catalogue/community/<you>/<slug>/ontology.rdf`
- **保持聚焦**——一个范围清晰、只有 3-8 个实体类型的本体，比一个铺开到 30 多个实体的更有用

## 要点回顾

- 任何人都可以通过一键 PR 流程，或者手动提交 pull request 来贡献本体
- 每次提交都需要一个 RDF 文件和一个 `metadata.json`
- CI 会自动校验你的 RDF——评审之前先把报错都修掉
- 合并后的本体会在部署完成后立刻出现在线上目录里

```quiz
Q: 每一份目录贡献都必须包含哪两个文件？
- ontology.json 和 README.md
- schema.rdf 和 config.yaml
- ontology.rdf 和 metadata.json [correct]
- index.html 和 style.css
> 每个目录条目都需要一个 ontology.rdf 文件（RDF/OWL 本体本身），以及一个 metadata.json 文件（供目录列表使用的名称、描述、分类和标签）。
```
