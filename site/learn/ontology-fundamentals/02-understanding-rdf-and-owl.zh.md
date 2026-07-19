---
title: 理解 RDF 与 OWL
slug: understanding-rdf-and-owl
description: 了解本体如何用 RDF/OWL 表示——这是语义网上描述类、属性和关系的标准语言。
order: 2
embed: official/ecommerce
---

## 什么是 RDF？

**RDF**（Resource Description Framework，资源描述框架）是 W3C 的一项标准，用来把信息描述成一张由资源互相连接而成的图。在 RDF 里，一切都表达为**三元组**：主语 → 谓语 → 宾语。

```
:Customer  rdf:type       owl:Class .
:name      rdf:type       owl:DatatypeProperty .
:name      rdfs:domain    :Customer .
:name      rdfs:range     xsd:string .
```

上面这几组三元组说的是：“有一个叫 Customer 的类，它有一个叫 name 的属性，类型是字符串。”

## OWL 建立在 RDF 之上

**OWL**（Web Ontology Language，网络本体语言）在 RDF 之上扩展出更丰富的建模能力——基数约束、类的层级结构，以及逻辑公理。对本体设计来说，最关键的 OWL 构件是这几个：

| OWL 概念 | 对应于 | 示例 |
|-------------|---------|---------|
| `owl:Class` | 实体类型 | `Customer`、`Product` |
| `owl:DatatypeProperty` | 取原始值的属性 | `name`（string）、`price`（decimal） |
| `owl:ObjectProperty` | 实体之间的关系 | `placedBy`（Order → Customer） |
| `rdfs:domain` / `rdfs:range` | 属性属于哪个实体 / 属性的类型 | `price` 属于 `Product`，类型为 `xsd:decimal` |

## 命名空间消除歧义

RDF 中的每个资源都有一个全局唯一的 **URI**。为了不用到处写又长又啰嗦的 URI，RDF/XML 使用**命名空间前缀**：

```xml
<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
         xmlns:owl="http://www.w3.org/2002/07/owl#"
         xmlns="https://mycompany.com/ontology/">
```

`xmlns=` 声明的默认命名空间意味着，`<owl:Class rdf:about="Customer">` 实际指的是 `https://mycompany.com/ontology/Customer`。

## 读懂一个 RDF/OWL 文件

下面是一个最小的本体，只有一个实体类型和一个属性：

```xml
<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
         xmlns:rdfs="http://www.w3.org/2000/01/rdf-schema#"
         xmlns:owl="http://www.w3.org/2002/07/owl#"
         xmlns:xsd="http://www.w3.org/2001/XMLSchema#"
         xmlns="https://example.com/shop/">

  <!-- Entity type: Product -->
  <owl:Class rdf:about="Product">
    <rdfs:label>Product</rdfs:label>
  </owl:Class>

  <!-- Property: productName (string, identifier) -->
  <owl:DatatypeProperty rdf:about="productName">
    <rdfs:domain rdf:resource="Product"/>
    <rdfs:range rdf:resource="http://www.w3.org/2001/XMLSchema#string"/>
    <rdfs:label>productName</rdfs:label>
  </owl:DatatypeProperty>
</rdf:RDF>
```

Ontology Playground 可以直接导入这样的文件——你也可以先在可视化界面里设计，再导出成 RDF。

<ontology-embed id="official/ecommerce" height="400px"></ontology-embed>

*这个 E-Commerce 本体是一个更丰富的例子：多个实体类型，以及把它们连接起来的对象属性。*

## JSON 与 RDF——什么时候用哪个

| | JSON | RDF/OWL |
|---|------|---------|
| **可读性** | 容易读、容易改 | 冗长但精确 |
| **工具支持** | 任意文本编辑器 | 语义网工具、SPARQL 端点 |
| **互操作性** | 取决于具体应用 | W3C 标准，业界通用 |
| **最适合** | 快速原型、应用配置 | 正式数据模型、跨系统集成 |

Ontology Playground 两种格式都支持：在可视化编辑器里设计，随手用就导出 JSON，正式发布就导出 RDF/OWL。

## 要点回顾

- RDF 把知识表示成**主语 → 谓语 → 宾语**的三元组
- OWL 在 RDF 之上加入了类、数据属性和对象属性
- 命名空间让 URI 既简短又没有歧义
- Playground 能导入和导出标准的 RDF/OWL——不需要手写代码

```quiz
Q: 在 RDF 中，信息是以什么形式表达的？
- 带行和列的表格
- JSON 键值对
- 主语 → 谓语 → 宾语 三元组 [correct]
- 二进制数据流
> RDF 使用三元组——由主语通过谓语连到宾语的三段式陈述——把信息描述成一张由资源互相连接而成的图。
```

```quiz
Q: owl:ObjectProperty 表示的是什么？
- 取字符串这类原始值的属性
- 两个实体类型之间的关系 [correct]
- 一个本体的命名空间
- 对数据类型的约束
> 在 OWL 中，ObjectProperty 定义的是两个类（也就是实体类型）之间的关系，比如把 Order 连到 Customer 的 placedBy。取原始值时用的是 DatatypeProperty。
```
