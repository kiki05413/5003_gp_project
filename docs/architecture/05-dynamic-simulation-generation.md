# 动态流程 — 模拟数据生成

> **图类型：** C4 Dynamic  
> **范围：** 管理员从参数预览到确认替换，以及 Demo／Final 的不同执行方式。  
> **读者：** 后端开发、管理员后台开发和测试人员。

## 概述

生成器不是任意 SQL 执行入口。管理员只能提交已定义的参数：地区、校网、屋苑数、每屋苑租盘／售盘数、价格区间和随机种子。系统先根据相同参数构造确定性预览；只有管理员确认后才改变业务数据。

替换范围必须显式指定。系统只删除或停用由该范围内旧生成任务创建的模拟数据，不能影响人工维护或参考资料数据。

## 图例与参与者

- C4 Dynamic 按关系出现顺序自动编号；编号表示成功路径的执行顺序。
- **管理员**确认范围和参数；**Web 前端**只收集和展示状态；**API／工作进程**执行规则；**数据库**保存唯一可信的任务与结果状态。
- Demo 图没有工作进程；Final 图中的工作进程是单独运行的容器。

## Demo：同步预览与确认生成

```mermaid
C4Dynamic
    title Dynamic diagram — Demo simulated data generation

    Person(admin, "管理员", "配置生成参数并确认替换范围。")
    Container(web, "Web 前端", "React + TypeScript")
    Container(api, "应用 API", "FastAPI + deterministic generator")
    ContainerDb(db, "业务数据库", "PostgreSQL")

    Rel(admin, web, "1. 输入地区、校网、数量、价格区间和随机种子", "浏览器 HTTPS")
    Rel(web, api, "2. 请求无副作用的生成预览", "JSON/HTTPS")
    Rel(api, db, "3. 读取允许的地区、校网版本和现有生成范围", "SQLAlchemy / PostgreSQL")
    Rel(api, web, "4. 返回数量、命名样例、价格分布和将替换的范围", "JSON/HTTPS")
    Rel(admin, web, "5. 确认预览及明确替换范围", "浏览器 HTTPS")
    Rel(web, api, "6. 提交确认后的生成请求", "JSON/HTTPS")
    Rel(api, db, "7. 在单一事务中记录任务、替换范围内旧模拟数据并插入新数据", "SQLAlchemy / PostgreSQL transaction")
    Rel(api, web, "8. 返回生成数量、任务编号和结果摘要", "JSON/HTTPS")
```

## Final：持久化任务与工作进程

```mermaid
C4Dynamic
    title Dynamic diagram — Final queued simulated data generation

    Person(admin, "管理员", "确认大规模生成请求。")
    Container(web, "Web 前端", "React + TypeScript")
    Container(api, "应用 API", "FastAPI")
    Container(worker, "模拟数据工作进程", "Python + SQLAlchemy")
    ContainerDb(db, "业务数据库", "PostgreSQL")

    Rel(admin, web, "1. 确认已预览的生成参数和替换范围", "浏览器 HTTPS")
    Rel(web, api, "2. 创建生成任务", "JSON/HTTPS")
    Rel(api, db, "3. 写入 PENDING 任务及不可变参数快照", "SQLAlchemy / PostgreSQL")
    Rel(api, web, "4. 返回任务编号和初始状态", "JSON/HTTPS")
    Rel(worker, db, "5. 以锁定方式领取一个 PENDING 任务并标记 RUNNING", "SQLAlchemy / PostgreSQL")
    Rel(worker, db, "6. 分批生成或替换数据，记录进度和错误", "SQLAlchemy / PostgreSQL transaction")
    Rel(worker, db, "7. 标记 SUCCEEDED 或 FAILED 并保存结果摘要", "SQLAlchemy / PostgreSQL")
    Rel(web, api, "8. 轮询任务状态与错误摘要", "JSON/HTTPS")
    Rel(api, db, "9. 读取任务进度和错误明细", "SQLAlchemy / PostgreSQL")
```

## 状态与失败处理

| 项目 | Demo | Final |
|---|---|---|
| 任务状态 | 预览、确认、成功／失败摘要。 | `PENDING`、`RUNNING`、`SUCCEEDED`、`FAILED`，可显示进度。 |
| 替换 | 单次数据库事务；失败则回滚。 | 工作进程处理；范围切换应在最终事务中原子化，防止半完成数据进入搜索。 |
| 错误 | API 返回可读错误，不改变旧数据。 | `simulation_job_errors` 保存任务、批次／行号和错误文本。 |
| 可重复性 | 同一参数和种子得到同一预览与数据。 | 同样成立；任务保存参数快照与随机种子。 |

## 关键决定

- 预览不写入业务数据，因此可以安全重复执行。
- 生成器只能处理受定义参数约束的模拟数据，不能接受网页提交的任意 SQL。
- Final 不引入消息中间件；数据库任务表既是队列也是审计记录。

## 假设

- 初始生成器使用确定性伪随机算法，并固定命名和价格分布版本。
- Final 工作进程可使用 PostgreSQL 行锁领取任务，避免两个进程重复执行同一任务。

## 链接

- ↑ [API 组件图](./03-component-api.md)
- ↑ [数据模型](./04-data-model.md)
- See also: [部署图](./07-deployment.md)
