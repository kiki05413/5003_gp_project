# 架构设计索引

**版本：** 0.1 草案  
**状态：** 已汇总当前确认内容；可随实施调整  
**最后更新：** 2026-11-21

本目录采用 C4 逐层描述 School Net and Property Matcher。Demo 是 macOS 本机原生单机演示目标，Final 是以 Docker Compose 运行且不开放公网的局域网目标。

| 文档 | 内容 |
|---|---|
| [01-context.md](./01-context.md) | 人、系统边界与外部依赖。 |
| [02-container.md](./02-container.md) | 前端、API、数据库、Final 工作进程及通信方式。 |
| [03-component-api.md](./03-component-api.md) | FastAPI 内部业务模块与授权边界。 |
| [03-component-frontend.md](./03-component-frontend.md) | React 业务模块、路由与 API 调用边界。 |
| [04-data-model.md](./04-data-model.md) | 关系数据库实体、约束、索引和 Demo／Final 演进。 |
| [05-dynamic-simulation-generation.md](./05-dynamic-simulation-generation.md) | 模拟数据预览、确认替换和 Final 异步任务流程。 |
| [06-dynamic-credibility-review.md](./06-dynamic-credibility-review.md) | 家长反馈、管理员审核与全局可信度发布流程。 |
| [07-deployment.md](./07-deployment.md) | Demo 单机与 Final 局域网部署视图。 |
| [08-admission-year-data.md](./08-admission-year-data.md) | 入学年度、POA/SSPA 校网及大学参考资料来源。 |

## 阅读顺序

先读上下文和容器图，再根据职责阅读 API、前端与数据模型。动态流程解释生成和审核两个高风险写操作；部署图解释 Demo 到 Final 的运行环境变化。

## 全局约束

- 屋苑、房源、价格和可信度可以是模拟数据；地区、校网、港铁参考资料应保留来源和版本信息。
- 只有指定入学年份且状态为 `VERIFIED` 的屋苑—校网映射可进入候选搜索。
- 家长个人反馈不直接改变面向所有人的全局可信度；管理员发布新版本时必须保留历史。
- 访客只能读；前端路由守卫改善体验，但权限必须由 API 执行。
- Final 使用局域网部署；地图底图直接由浏览器访问公开瓦片服务，因而仍需要互联网连接。
