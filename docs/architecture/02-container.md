# Level 2 — Container — School Net and Property Matcher

> **图类型：** Container  
> **范围：** 独立运行的前端、API、数据库与 Final 后台工作进程。  
> **读者：** 开发、部署和测试人员。

## 概述

系统是模块化单体，而非微服务架构。业务 API 集中处理权限、搜索、审核和写入规则；PostgreSQL 保存所有业务状态和历史。Demo 为减少运行部件，在 API 内同步完成小规模模拟数据生成；Final 仅把耗时生成工作拆到独立工作进程。

Final 不使用 Redis。工作进程从 PostgreSQL 的任务表领取任务，使任务状态、错误和结果留在同一可审计数据存储中。

## 图

```mermaid
C4Container
    title School Net and Property Matcher Container Diagram

    Person(visitor, "访客", "浏览和搜索候选屋苑。")
    Person(parent, "家长", "收藏、比较并维护自己的可信度反馈。")
    Person(admin, "管理员", "生成数据、维护资料、审核与发布可信度。")

    System_Ext(map_tiles, "公开地图瓦片服务", "Final 为浏览器地图提供底图。")
    System_Ext(reference_sources, "参考资料来源", "管理员下载和核验地区、校网及港铁参考资料。")

    System_Boundary(matcher, "School Net and Property Matcher") {
        Container(web, "Web 前端", "React + TypeScript；Demo 使用 Vite，Final 使用 Nginx 静态托管", "呈现搜索、详情、收藏比较、反馈和管理员后台；直接请求地图底图。")
        Container(api, "应用 API", "Python + FastAPI + SQLAlchemy", "执行认证授权、筛选、可信度审核、后台管理、生成任务提交及距离计算。")
        ContainerDb(db, "业务数据库", "PostgreSQL", "保存账户、参考资料、模拟屋苑与房源、校网映射、可信度修订、反馈和任务审计。")
        Container(worker, "模拟数据工作进程", "Python + SQLAlchemy；Final only", "领取已持久化的生成任务，生成或替换模拟数据，并记录结果与错误。")
    }

    Rel(visitor, web, "浏览、筛选并查看候选屋苑", "浏览器 HTTPS")
    Rel(parent, web, "管理收藏、比较和个人反馈", "浏览器 HTTPS")
    Rel(admin, web, "提交生成任务、维护资料及审核发布", "浏览器 HTTPS")
    Rel(web, api, "提交页面操作并获取业务数据", "JSON/HTTPS")
    Rel(web, map_tiles, "加载屋苑和港铁位置的地图底图", "浏览器 HTTPS")
    Rel(api, db, "查询候选资料并写入受权限控制的业务记录", "SQLAlchemy / PostgreSQL")
    Rel(worker, db, "领取任务、写入生成结果和失败明细", "SQLAlchemy / PostgreSQL")
    Rel(admin, reference_sources, "下载并核验参考资料", "HTTPS")
```

## 图例

- **Container：** 独立部署或独立运行的进程。
- **ContainerDb：** 持久化数据库。
- **Final only：** Demo 不启动该容器。

## 元素

| 元素 | 类型 | 技术 | 职责 |
|---|---|---|---|
| Web 前端 | Container | React、TypeScript、Vite／Nginx | 交互、路由守卫、页面状态及 API 调用。 |
| 应用 API | Container | Python、FastAPI、SQLAlchemy | 唯一的业务规则、权限和数据写入入口。 |
| 业务数据库 | ContainerDb | PostgreSQL | 保存当前状态、历史修订和任务审计。 |
| 模拟数据工作进程 | Container | Python、SQLAlchemy | Final 异步执行可审计的生成任务。 |

## 关键关系

| From | To | 意图 | 协议／技术 |
|---|---|---|---|
| Web 前端 | 应用 API | 发起公开与受权业务请求 | JSON/HTTPS |
| 应用 API | PostgreSQL | 读取候选资料并进行事务写入 | SQLAlchemy/PostgreSQL |
| 工作进程 | PostgreSQL | 领取并完成生成任务 | SQLAlchemy/PostgreSQL |
| Web 前端 | 地图瓦片服务 | Final 加载地图底图 | 浏览器 HTTPS |

## Demo／Final 边界

| 容器 | Demo 目标 | Final 目标 |
|---|---|---|
| Web 前端 | Vite 开发服务器和完整业务界面，仅供 macOS 本机浏览器访问。 | Nginx 托管构建产物，供局域网访问；启用地图。 |
| 应用 API | 同步执行小规模生成；完整角色权限和核心 API，仅绑定本机回环接口。 | 提交生成任务、计算直线距离、提供固化的 Compose 局域网运行配置。 |
| PostgreSQL | 单机数据库。 | 局域网服务器持久化业务、任务、坐标和距离元数据。 |
| 工作进程 | 不启用。 | 轮询任务表、执行生成、记录进度与失败信息。 |

## 关键决定

- API 与数据库保持单一事务边界，避免为课程项目过早拆分服务。
- Final 工作进程以数据库任务表排队，不增加 Redis、消息代理或独立缓存运维。

## 假设

- Final 的生成任务数量适合单工作进程顺序执行；若未来并发量增加再扩展工作进程数量。
- API、工作进程与数据库位于同一受控局域网服务器。

## 链接

- ↑ [上下文图](./01-context.md)
- ↓ [API 组件图](./03-component-api.md)
- ↓ [前端组件图](./03-component-frontend.md)
- See also: [部署图](./07-deployment.md)
