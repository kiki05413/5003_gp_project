# Level 1 — System Context — School Net and Property Matcher

> **图类型：** System Context  
> **范围：** 系统与人类角色、参考资料来源、地图瓦片服务之间的边界。  
> **读者：** 产品负责人、课程评审和开发团队。

## 概述

系统帮助家长按租售类型、预算、地区、入学年份和目标校网形成候选屋苑短名单。它不承诺模拟房源或价格反映真实市场；其可信性来自可解释的筛选规则、校网年度映射状态和管理员发布的可信度理由。

参考资料不是运行时强依赖。管理员在应用外下载和核验地区、校网、港铁资料后，再通过受控后台写入系统。Final 的地图底图是唯一面向最终用户的运行时外部服务。

## 图

```mermaid
C4Context
    title School Net and Property Matcher System Context

    Person(visitor, "访客", "未登录浏览、搜索候选屋苑，并查看详情和已发布可信度。")
    Person(parent, "家长", "登录后收藏、比较两间屋苑，并维护自己的可信度反馈。")
    Person(admin, "管理员", "生成模拟数据、维护屋苑与校网映射、审核反馈及发布全局可信度。")

    System(matcher, "School Net and Property Matcher", "局域网 Web 应用，按预算、地区、年份和已验证校网映射筛选候选屋苑。")

    System_Ext(reference_sources, "参考资料来源", "教育局、地区资料与港铁资料等，用于管理员核验和更新参考数据。")
    System_Ext(map_tiles, "公开地图瓦片服务", "为 Final 浏览器地图提供底图。")

    Rel(visitor, matcher, "按预算、地区、入学年份和校网浏览候选屋苑", "浏览器 HTTPS")
    Rel(parent, matcher, "管理收藏、比较和个人可信度反馈", "浏览器 HTTPS")
    Rel(admin, matcher, "生成数据、维护映射、审核反馈及发布可信度", "浏览器 HTTPS")
    Rel(admin, reference_sources, "下载并核验地区、校网和港铁参考资料", "HTTPS")
    Rel(matcher, map_tiles, "在详情和比较页呈现地图底图", "浏览器 HTTPS")
```

## 图例

- **Person：** 使用系统的角色。
- **System：** 本项目负责的完整应用。
- **External System：** 不由本项目部署或维护的服务／资料来源。

## 元素

| 元素 | 类型 | 技术 | 职责 |
|---|---|---|---|
| 访客 | Person | 浏览器 | 使用公开搜索和详情功能。 |
| 家长 | Person | 浏览器 + 账户 | 管理自己的收藏、比较和反馈。 |
| 管理员 | Person | 浏览器 + 管理员账户 | 管理受控数据与审核操作。 |
| School Net and Property Matcher | System | Web application | 承载搜索、权限、数据生成和可信度业务。 |
| 参考资料来源 | External System | HTTPS 网站／公开资料 | 为人工核验提供地区、校网和港铁参考。 |
| 公开地图瓦片服务 | External System | HTTPS | 提供 Final 地图底图。 |

## 关键关系

| From | To | 意图 | 协议／技术 |
|---|---|---|---|
| 访客 | 系统 | 执行公开候选搜索 | 浏览器 HTTPS |
| 家长 | 系统 | 操作个人数据 | 浏览器 HTTPS |
| 管理员 | 系统 | 执行后台写操作 | 浏览器 HTTPS |
| 管理员 | 参考资料来源 | 核验参考资料后再维护到系统 | HTTPS |
| 系统 | 地图瓦片服务 | 渲染地图底图 | 浏览器 HTTPS |

## Demo／Final 边界

| 模块 | Demo | Final |
|---|---|---|
| 核心系统 | 单机本地演示。 | 局域网浏览器访问，不开放公网。 |
| 参考资料来源 | 管理员可手工准备参考资料。 | 保持人工核验；可记录更完整来源与更新时间。 |
| 地图瓦片服务 | 不进入页面。 | 浏览器直接加载公开地图瓦片，需要互联网连接。 |

## 关键决定

- 真实世界数据不是项目目标，避免引入实时爬取、市场数据同步和真实性承诺。
- 地图瓦片不经 API 代理，减少服务器带宽、缓存和部署复杂度。

## 假设

- Final 的局域网客户端可访问公开地图瓦片服务。
- 参考资料更新由管理员负责，不需要系统自动抓取。

## 链接

- ↓ [容器图](./02-container.md)
- ↓ [部署图](./07-deployment.md)
