# Level 3 — Component — Web Frontend

> **图类型：** Component  
> **范围：** React 单页应用内部的页面能力、会话状态和 API 边界。  
> **读者：** 前端开发与交互测试人员。

## 概述

前端按业务功能而不是按页面文件零散组织。应用外壳读取会话状态并决定公开、家长和管理员路由；API 客户端统一负责令牌、查询缓存、加载和错误状态。前端不能信任自身权限状态，所有写请求仍由后端再次授权。

Demo 的重点是完整完成搜索、比较、反馈和管理操作。Final 在相同边界中增加地图和距离显示，不改变核心数据写入路径。

## 图

```mermaid
C4Component
    title Web Frontend Component Diagram

    Person(visitor, "访客", "浏览、搜索和查看详情。")
    Person(parent, "家长", "管理收藏、比较和个人反馈。")
    Person(admin, "管理员", "操作后台管理功能。")

    Container(api, "应用 API", "FastAPI", "提供认证、业务规则和数据接口。")

    Container_Boundary(web_boundary, "Web 前端 — React + TypeScript") {
        Component(shell, "应用外壳与路由守卫", "React Router + session store", "维护 GUEST／PARENT／ADMIN 身份，控制页面导航和受限操作入口。")
        Component(api_client, "API 客户端与查询缓存", "fetch/axios + TanStack Query", "附加访问令牌、处理错误、缓存与刷新服务端数据。")
        Component(search_ui, "候选搜索模块", "React feature module", "提供租售、预算、地区、年份、校网、房间数、面积、楼龄筛选及结果排序展示。")
        Component(detail_ui, "屋苑详情模块", "React feature module", "显示屋苑资料、匹配房源、校网依据和全局可信度理由。")
        Component(collection_ui, "收藏与双屋苑比较模块", "React feature module", "管理收藏状态，并以并排布局比较恰好两间屋苑。")
        Component(feedback_ui, "个人反馈模块", "React feature module", "为登录家长提交或更新高／中／低与文字理由。")
        Component(admin_ui, "管理员后台模块", "React feature module", "维护目录和映射、审核反馈、发布可信度、配置生成器及查看任务记录。")
        Component(map_ui, "地图与距离展示模块", "React Leaflet; Final only", "在详情和比较页展示坐标、地图底图及港铁直线距离。")
    }

    Rel(visitor, shell, "通过公开页面进入搜索和详情", "浏览器")
    Rel(parent, shell, "登录后进入收藏、比较和反馈页面", "浏览器")
    Rel(admin, shell, "登录后进入管理员后台", "浏览器")
    Rel(shell, api_client, "读取当前会话并处理受限操作跳转", "in-browser TypeScript call")
    Rel(search_ui, api_client, "提交筛选条件并读取候选结果", "in-browser TypeScript call")
    Rel(detail_ui, api_client, "读取屋苑详情、房源和可信度", "in-browser TypeScript call")
    Rel(collection_ui, api_client, "读写收藏并读取两屋苑比较资料", "in-browser TypeScript call")
    Rel(feedback_ui, api_client, "提交或读取当前用户的个人反馈", "in-browser TypeScript call")
    Rel(admin_ui, api_client, "维护资料、审核反馈、发布可信度和管理生成任务", "in-browser TypeScript call")
    Rel(detail_ui, map_ui, "传入屋苑、港铁站和距离展示数据", "React props")
    Rel(collection_ui, map_ui, "传入两屋苑的位置与距离展示数据", "React props")
    Rel(api_client, api, "请求所有受权限控制的业务接口", "JSON/HTTPS")
```

## 图例

- **Component：** React 内按业务能力组织的 feature 模块。
- **Route Guard：** 前端导航保护；不会替代 API 授权。
- **TanStack Query：** 用于请求、缓存和失效刷新的客户端数据层。

## 元素

| 元素 | 类型 | 技术 | 职责 |
|---|---|---|---|
| 应用外壳与路由守卫 | Component | React Router、session store | 管理会话和页面入口。 |
| API 客户端与查询缓存 | Component | fetch/axios、TanStack Query | 统一请求、令牌和服务端状态。 |
| 候选搜索 | Component | React feature module | 收集筛选项并展示候选列表。 |
| 屋苑详情 | Component | React feature module | 呈现候选理由、房源和可信度。 |
| 收藏与双屋苑比较 | Component | React feature module | 管理收藏与两项比较。 |
| 个人反馈 | Component | React feature module | 维护当前家长的私有反馈。 |
| 管理员后台 | Component | React feature module | 管理资料、审核、发布与生成任务。 |
| 地图与距离 | Component | React Leaflet | Final 显示地图和 API 返回的距离。 |

## Demo／Final 边界

| 模块 | Demo | Final |
|---|---|---|
| 应用外壳与路由守卫 | 访客默认访问，受限操作跳转登录。 | 处理 Compose 局域网会话过期、账户停用与权限提示。 |
| API 客户端与查询缓存 | 统一加载、错误、令牌和刷新状态。 | 增加短暂断线重试与数据刷新提示。 |
| 候选搜索 | 已确认的全部字段和默认排序。 | 加入地图范围、距离、港铁筛选。 |
| 屋苑详情 | 基础资料、模拟房源、校网依据、全局可信度。 | 加入地图、坐标、站点和距离口径。 |
| 收藏与比较 | 两间已收藏屋苑的并排比较。 | 比较位置和距离字段。 |
| 个人反馈 | 当前反馈与审核状态。 | 历史反馈浏览。 |
| 管理员后台 | 单项维护、审核、单个发布与同步生成器。 | 批量发布、任务进度、错误和批量映射。 |
| 地图与距离 | 不加载该模块。 | Leaflet 地图和直线距离展示。 |

## 关键决定

- 搜索、详情、家长功能和管理员后台独立为 feature 模块，避免按通用组件堆积业务逻辑。
- 客户端仅展示 API 的已发布可信度；不尝试在浏览器端合成或修改全局可信度。

## 假设

- Final 的局域网客户端可以经浏览器访问公开地图瓦片。
- 选择的地图组件支持在需要时替换瓦片提供者。

## 链接

- ↑ [容器图](./02-container.md)
- ↔ [API 组件图](./03-component-api.md)
- See also: [数据模型](./04-data-model.md)、[部署图](./07-deployment.md)
