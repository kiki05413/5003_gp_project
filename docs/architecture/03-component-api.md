# Level 3 — Component — Application API

> **图类型：** Component  
> **范围：** FastAPI 容器内部的业务模块、数据库访问职责与写入边界。  
> **读者：** 后端开发与测试人员。

## 概述

应用 API 是唯一能够修改业务数据的容器。每个写操作先识别当前身份，再由对应模块检查角色、业务条件和数据状态。前端隐藏按钮只改善体验，不能作为权限机制。

搜索将“房源符合条件”和“校网映射已验证”作为两个独立条件。可信度模块也分为家长个人反馈与管理员全局发布两个模块，确保个人意见不能绕过审核改变公共结果。

## 图

```mermaid
C4Component
    title Application API Component Diagram

    Container(web, "Web 前端", "React + TypeScript", "发起家长和管理员操作。")
    ContainerDb(db, "业务数据库", "PostgreSQL", "保存业务数据、历史修订和任务记录。")

    Container_Boundary(api_boundary, "应用 API — Python + FastAPI + SQLAlchemy") {
        Component(auth, "认证与授权模块", "FastAPI dependencies + password hashing + JWT", "识别 GUEST、PARENT、ADMIN，并在每个受限接口执行授权。")
        Component(search, "候选搜索模块", "FastAPI + SQLAlchemy query service", "按租售、预算、地区、年份、校网、房间数、面积和楼龄查询候选屋苑。")
        Component(catalog, "屋苑与映射管理模块", "FastAPI + SQLAlchemy service", "提供屋苑详情；供管理员维护屋苑、房源、校网年度版本及 VERIFIED 映射。")
        Component(collections, "收藏与比较模块", "FastAPI + SQLAlchemy service", "维护家长收藏，并确保比较请求恰好选择两间已收藏屋苑。")
        Component(feedback, "个人反馈模块", "FastAPI + SQLAlchemy service", "保存家长自己的高／中／低与理由；新修订进入 PENDING。")
        Component(moderation, "审核与可信度发布模块", "FastAPI + SQLAlchemy transaction service", "审核反馈，发布或批量发布屋苑全局可信度修订，并保留历史。")
        Component(generator, "模拟数据任务模块", "FastAPI + deterministic generator", "预览生成结果；Demo 同步生成，Final 创建持久化任务。")
        Component(geo, "坐标与距离模块", "Python Haversine calculation; Final only", "根据屋苑和港铁站坐标计算直线距离，并保存计算元数据。")
    }

    Rel(web, auth, "注册、登录并取得当前访问身份", "JSON/HTTPS")
    Rel(web, search, "提交筛选条件并取得候选屋苑", "JSON/HTTPS")
    Rel(web, catalog, "查看详情或执行管理员资料维护", "JSON/HTTPS")
    Rel(web, collections, "维护收藏并请求两屋苑比较", "JSON/HTTPS")
    Rel(web, feedback, "创建或更新自己的个人反馈", "JSON/HTTPS")
    Rel(web, moderation, "读取待审核反馈并提交审核或发布决定", "JSON/HTTPS")
    Rel(web, generator, "预览参数并确认模拟数据生成", "JSON/HTTPS")
    Rel(catalog, geo, "请求屋苑到港铁站的直线距离", "in-process Python call")

    Rel(auth, db, "读取账户、密码散列和角色状态", "SQLAlchemy / PostgreSQL")
    Rel(search, db, "读取活跃房源、地区、校网版本、VERIFIED 映射和当前可信度", "SQLAlchemy / PostgreSQL")
    Rel(catalog, db, "读写屋苑、房源和校网映射资料", "SQLAlchemy / PostgreSQL")
    Rel(collections, db, "读写当前家长的收藏记录", "SQLAlchemy / PostgreSQL")
    Rel(feedback, db, "写入个人反馈修订及审核状态", "SQLAlchemy / PostgreSQL")
    Rel(moderation, db, "写入审核决定和全局可信度修订", "SQLAlchemy / PostgreSQL")
    Rel(generator, db, "预览或写入模拟数据及生成任务审计", "SQLAlchemy / PostgreSQL")
    Rel(geo, db, "读取坐标并写入距离计算结果与方法", "SQLAlchemy / PostgreSQL")
```

## 图例

- **Component：** API 容器内按业务能力分组的模块，不独立部署。
- **JWT：** JSON Web Token；用于携带已登录身份，Demo 和 Final 都由 API 校验。
- **Haversine：** 使用两点经纬度计算直线距离的公式。

## 元素

| 元素 | 类型 | 技术 | 职责 |
|---|---|---|---|
| 认证与授权 | Component | FastAPI、密码散列、JWT | 认证用户并实施角色权限。 |
| 候选搜索 | Component | SQLAlchemy 查询服务 | 生成严格符合筛选条件的候选屋苑。 |
| 屋苑与映射管理 | Component | SQLAlchemy 服务 | 维护目录、房源及按年度的校网映射。 |
| 收藏与比较 | Component | SQLAlchemy 服务 | 管理家长收藏，限制两屋苑比较。 |
| 个人反馈 | Component | SQLAlchemy 服务 | 维护家长私有反馈版本。 |
| 审核与可信度发布 | Component | 事务服务 | 将审核与全局可信度修订作为一致写操作。 |
| 模拟数据任务 | Component | 确定性随机生成器 | 预览、确认和审计模拟数据生成。 |
| 坐标与距离 | Component | Python Haversine | Final 计算屋苑到港铁站直线距离。 |

## 关键关系

| From | To | 意图 | 协议／技术 |
|---|---|---|---|
| 候选搜索 | 数据库 | 组合房源、校网版本、映射和当前可信度 | SQLAlchemy/PostgreSQL |
| 个人反馈 | 数据库 | 新建当前反馈修订并标记待审核 | SQLAlchemy/PostgreSQL |
| 审核与可信度发布 | 数据库 | 原子保存审核决定及可信度修订 | SQLAlchemy/PostgreSQL transaction |
| 模拟数据任务 | 数据库 | 记录预览／任务并批量替换指定范围数据 | SQLAlchemy/PostgreSQL transaction |
| 坐标与距离 | 数据库 | 读取坐标并缓存可解释的距离结果 | SQLAlchemy/PostgreSQL |

## Demo／Final 边界

| 模块 | Demo | Final |
|---|---|---|
| 认证与授权 | 用户名、显示名称、密码；预置管理员；角色检查。 | 账户停用、管理员账户配置、Compose 局域网会话管理。 |
| 候选搜索 | 租售、预算、地区、年份、校网、房间数、面积、楼龄筛选。 | 增加地图范围、距离与港铁可达性筛选。 |
| 屋苑与映射管理 | 单条屋苑、房源和映射维护。 | 批量映射维护、有效期检查与变更审计。 |
| 收藏与比较 | 恰好两间已收藏屋苑并排比较。 | 加入坐标和港铁距离字段。 |
| 个人反馈 | 提交／更新自己的文字反馈；更新重新待审核。 | 查询自己的反馈历史。 |
| 审核与可信度发布 | 单条审核及单屋苑发布。 | 批量发布；每屋苑保留独立修订。 |
| 模拟数据任务 | API 同步预览与小规模生成。 | 创建任务并由工作进程领取；返回进度和错误。 |
| 坐标与距离 | 仅预留字段。 | 计算 Haversine 直线距离并保存元数据。 |

## 关键决定

- 每个模块都通过 API 的角色依赖执行授权，避免端点遗漏权限检查。
- 全局可信度修订与审核决定由同一数据库事务写入；失败时两者同时回滚。
- 距离模块只计算直线距离，不把模拟数据表示为真实步行时间。

## 假设

- 家长密码使用适当的慢哈希算法保存；不会保存明文密码。
- Demo 生成规模足够小，可在 HTTP 请求生命周期内完成。

## 链接

- ↑ [容器图](./02-container.md)
- ↔ [前端组件图](./03-component-frontend.md)
- See also: [数据模型](./04-data-model.md)、[生成流程](./05-dynamic-simulation-generation.md)、[审核流程](./06-dynamic-credibility-review.md)
