# 数据模型与关系设计

> **图类型：** 数据实体关系图（支持 C4 容器内的 PostgreSQL 设计）  
> **范围：** 账户、参考资料、模拟业务数据、可信度历史、任务与 Final 地理数据。  
> **读者：** 后端开发、数据库开发和测试人员。

## 概述

数据库将“参考资料”“模拟业务数据”“用户私有数据”和“审计历史”分开保存。可变的可信度和模拟数据生成结果不覆盖历史；搜索只读取当前发布可信度、活跃房源和已经验证的校网映射。

`GUEST` 不是共享数据库账户，而是无访问令牌时由 API 派生的只读身份。持久化角色只有 `PARENT` 与 `ADMIN`。

## 实体关系图

```mermaid
erDiagram
    USERS ||--o{ FAVORITES : saves
    USERS ||--o{ CREDIBILITY_FEEDBACKS : submits
    USERS ||--o{ CREDIBILITY_REVISIONS : publishes
    USERS ||--o{ CREDIBILITY_FEEDBACKS : reviews
    USERS ||--o{ SIMULATION_JOBS : starts

    REGIONS ||--o{ DISTRICTS : groups
    REGIONS ||--o{ ESTATES : contains
    DISTRICTS ||--o{ ESTATES : classifies

    SCHOOL_NETS ||--o{ SCHOOL_NET_VERSIONS : versions
    SCHOOL_NET_VERSIONS ||--o{ ESTATE_SCHOOL_NET_MAPPINGS : applies_to
    ESTATES ||--o{ ESTATE_SCHOOL_NET_MAPPINGS : has
    ESTATES ||--o{ PROPERTY_LISTINGS : has

    ESTATES ||--o{ FAVORITES : is_saved
    ESTATES ||--o{ CREDIBILITY_FEEDBACKS : receives
    ESTATES ||--o{ CREDIBILITY_REVISIONS : has_history
    CREDIBILITY_FEEDBACKS ||--o| CREDIBILITY_REVISIONS : may_support

    MTR_LINES ||--o{ MTR_STATION_LINES : includes
    MTR_STATIONS ||--o{ MTR_STATION_LINES : belongs_to
    ESTATES ||--o{ ESTATE_MTR_DISTANCES : measures
    MTR_STATIONS ||--o{ ESTATE_MTR_DISTANCES : measures

    SIMULATION_JOBS ||--o{ SIMULATION_JOB_ERRORS : records
```

## 图例

- `||--o{` 表示一对多关系；`||--o|` 表示零或一条可选关联。
- 粗体业务规则以数据库唯一约束、外键、检查约束或事务保证，而不是只依赖前端验证。
- Final 专属实体在 Demo 中可先建表但不填充业务数据，以降低后续迁移复杂度。

## 核心实体

| 实体 | 关键字段 | Demo 目标 | Final 目标 |
|---|---|---|---|
| `users` | `id`、`username`、`display_name`、`password_hash`、`role`、`is_active` | 家长注册、预置管理员、角色权限。 | 账户停用、管理员配置与局域网会话审计。 |
| `regions`、`districts` | 稳定代码、双语名称、排序、来源 | 支撑地区筛选与模拟数据生成范围。 | 保留参考资料版本与更新时间。 |
| `school_nets`、`school_net_versions` | 网号、入学年份、覆盖摘要、来源 | 按年份筛选；保留至少一个演示年度。 | 多年度版本与更新审计。 |
| `estates` | 名称、区域／行政区、地址文本、坐标、来源、是否模拟 | 由生成器创建的候选屋苑。 | 维护坐标以支持地图与距离。 |
| `property_listings` | 屋苑、租售类型、价格、面积、房间数、楼龄、状态 | 每屋苑生成多条活跃模拟租盘／售盘；支持全部筛选字段。 | 可保留历史状态和更完整展示属性。 |
| `estate_school_net_mappings` | 屋苑、校网版本、状态、范围、理由 | 仅 `VERIFIED` 映射进入搜索。 | 批量维护、变更审计与更细地址范围。 |
| `favorites` | 用户、屋苑、创建时间 | 保障每用户每屋苑唯一。 | 保持不变；比较在查询层限制为两项。 |
| `credibility_feedbacks` | 家长、屋苑、等级、理由、状态、当前版本、审核信息 | 家长私有反馈，更新后重新 `PENDING`。 | 反馈修订历史查询。 |
| `credibility_revisions` | 屋苑、等级、理由、发布人、当前标记、支持反馈 | 管理员发布单屋苑当前可信度且保留历史。 | 批量发布，每屋苑产生独立修订。 |
| `simulation_jobs`、`simulation_job_errors` | 参数快照、随机种子、状态、数量、错误 | 记录预览与同步生成的审计摘要。 | 持久化排队、进度、重试和逐行错误。 |
| `mtr_lines`、`mtr_stations`、`mtr_station_lines` | 线路／站点代码、名称、坐标 | 可预置字典，不进入首版地图界面。 | 地图展示与最近／指定车站关联。 |
| `estate_mtr_distances` | 屋苑、站点、距离米、计算方法、输入坐标版本、计算时间 | 预留表与字段。 | 保存 Haversine 直线距离与可解释元数据。 |

## 关键约束与索引

| 规则 | 约束／索引 |
|---|---|
| 同一用户不能重复收藏同一屋苑 | `UNIQUE(user_id, estate_id)`。 |
| 同一屋苑只能有一个当前全局可信度 | `UNIQUE(estate_id) WHERE is_current = true`。 |
| 同一家长对同一屋苑仅一条当前反馈 | `UNIQUE(parent_id, estate_id) WHERE is_current = true`。 |
| 同一校网同一入学年份仅一版本 | `UNIQUE(school_net_id, admission_year)`。 |
| 搜索不扫描无关记录 | 索引 `(listing_type, status, price_hkd, estate_id)`、`(school_net_version_id, mapping_status, estate_id)`。 |
| 可信度历史不可覆盖 | 发布时旧修订更新为非当前，再插入新修订；不执行原地改写。 |
| 生成替换可审计 | `simulation_jobs` 保存参数、种子、范围、执行者和结果；错误写入子表。 |

## 搜索读模型

候选搜索的最小连接路径为：

`property_listings` → `estates` → `estate_school_net_mappings` → `school_net_versions` → `school_nets`，并左连接当前 `credibility_revisions`。

必须同时满足：

1. 房源为 `ACTIVE`，租售类型与预算匹配；房间数、面积和楼龄在筛选范围内。
2. 屋苑属于请求地区。
3. 校网版本的 `admission_year` 与请求年份相同。
4. 屋苑—校网映射为 `VERIFIED`。

按屋苑聚合后显示最低匹配价格，排序规则为“当前全局可信度高→中→低、最低匹配价格低→高”。没有当前可信度时置于已发布等级之后；具体空值显示文案由前端决定。

## 关键决定

- 全局可信度是屋苑级，不与校网年份绑定；校网匹配正确性则由年度映射状态单独控制。
- 坐标和距离都是可变、可追溯数据；保存方法与时间，不把直线距离伪装为步行距离。
- 模拟数据也使用生产式约束，确保课程演示能验证真实的关系、索引和权限逻辑。

## 假设

- 行政区与商业搜索区可按需要分别建模；首版搜索至少使用区域，行政区可作为扩展筛选维度。
- Final 的坐标可能仍是模拟坐标；距离计算只保证算法一致，不保证现实路线准确。

## 链接

- ↑ [容器图](./02-container.md)
- ↑ [API 组件图](./03-component-api.md)
- See also: [生成流程](./05-dynamic-simulation-generation.md)、[审核流程](./06-dynamic-credibility-review.md)
