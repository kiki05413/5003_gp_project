# Supporting Diagram — Deployment — Demo and Final

> **图类型：** C4 Deployment  
> **范围：** Demo 单机运行与 Final 单台局域网服务器运行。  
> **读者：** 负责本地运行、演示和局域网部署的开发人员。

## 概述

Demo 以开发便利为优先：在开发者的 macOS 计算机上原生运行 Vite、FastAPI 和 PostgreSQL，且仅接受本机浏览器访问，不使用 Docker。Final 以局域网可访问和低运维为优先：一台局域网服务器通过 Docker Compose 运行 Nginx、API、PostgreSQL 和工作进程；浏览器不需要安装客户端软件。

Final 没有公网入口。地图底图由局域网设备浏览器直接加载公开瓦片服务，因此网络访问控制只保护本项目服务，不会代理第三方地图流量。

## Demo 部署图

```mermaid
C4Deployment
    title Demo deployment for School Net and Property Matcher

    Deployment_Node(developer_machine, "开发者计算机", "macOS") {
        Deployment_Node(browser, "浏览器", "Chrome, Edge or Firefox") {
            Container(web, "Web 前端", "React + Vite development server")
        }
        Deployment_Node(api_runtime, "Python runtime", "Python + Uvicorn") {
            Container(api, "应用 API", "FastAPI + SQLAlchemy")
        }
        Deployment_Node(db_runtime, "Local database", "PostgreSQL") {
            ContainerDb(db, "业务数据库", "PostgreSQL")
        }
    }

    Rel(web, api, "请求业务数据和执行操作", "JSON/HTTPS or local HTTP")
    Rel(api, db, "读写业务和审计数据", "SQLAlchemy / PostgreSQL")
```

## Final 部署图

```mermaid
C4Deployment
    title Final LAN deployment for School Net and Property Matcher

    Deployment_Node(lan_client, "局域网客户端", "Desktop or mobile browser") {
        Container(browser, "浏览器", "Chrome, Edge, Firefox or Safari")
    }

    Deployment_Node(lan_server, "局域网应用服务器", "Docker Compose on Linux") {
        Deployment_Node(nginx_node, "frontend container", "Nginx") {
            Container(web, "Web 前端", "React static build")
        }
        Deployment_Node(api_node, "api container", "Python + Uvicorn") {
            Container(api, "应用 API", "FastAPI + SQLAlchemy")
        }
        Deployment_Node(worker_node, "worker container", "Python") {
            Container(worker, "模拟数据工作进程", "Python + SQLAlchemy")
        }
        Deployment_Node(db_node, "database container or managed host", "PostgreSQL") {
            ContainerDb(db, "业务数据库", "PostgreSQL")
        }
    }

    System_Ext(map_tiles, "公开地图瓦片服务", "Final 地图底图")

    Rel(browser, web, "加载静态页面并提交页面操作", "HTTPS")
    Rel(web, api, "请求应用数据和受权操作", "JSON/HTTPS")
    Rel(api, db, "读写业务、任务与审计记录", "SQLAlchemy / PostgreSQL")
    Rel(worker, db, "领取生成任务并写入执行结果", "SQLAlchemy / PostgreSQL")
    Rel(browser, map_tiles, "加载地图底图", "HTTPS")
```

## 图例

- **Deployment Node：** 部署容器的机器、运行时或 Docker 容器。
- **Container：** 对应容器图中的同名运行部件；没有新增的“幽灵”应用。
- **LAN：** 局域网；本项目没有公网入口。

## 部署元素

| 元素 | 类型 | Demo | Final |
|---|---|---|---|
| 浏览器 | Client | 开发者 macOS 本机浏览器。 | 局域网中的授权设备浏览器。 |
| Web 前端 | Container | 绑定 `127.0.0.1` 的 Vite 开发服务器。 | Nginx 静态文件容器。 |
| 应用 API | Container | 绑定 `127.0.0.1` 的本地 Uvicorn 进程。 | Docker 容器中的 Uvicorn。 |
| 模拟数据工作进程 | Container | 不运行。 | Docker 容器中的单独 Python 进程。 |
| PostgreSQL | ContainerDb | 本机数据库。 | 持久化卷或受控数据库主机。 |
| 地图瓦片服务 | External System | 不访问。 | 浏览器直接通过 HTTPS 访问。 |

## Demo／Final 边界

| 项目 | Demo | Final |
|---|---|---|
| 前端托管 | Vite 开发服务器。 | Nginx 静态托管。 |
| API 运行 | Uvicorn 本地进程。 | Docker 容器中的 Uvicorn。 |
| 数据库 | 开发者机器上的 PostgreSQL。 | 局域网服务器容器或受控数据库主机。 |
| 生成执行 | API 同步执行。 | 独立工作进程读取持久化任务。 |
| 用户访问 | 仅开发者 macOS 本机浏览器。 | 同一局域网内授权设备的浏览器。 |
| 地图 | 不展示。 | 客户端浏览器直连公开瓦片服务。 |

## 关键决定

- Final 用 Docker Compose 而非 Kubernetes，匹配单台局域网服务器和课程项目规模。
- Demo 不使用 Docker，降低本机演示的启动复杂度；Dockerfile 和 Compose 配置属于 Final 交付物。
- PostgreSQL 数据卷必须独立持久化；重新创建 API 或前端容器不能删除业务数据。
- 地图瓦片直接由客户端浏览器加载，减少服务器反向代理和缓存责任。

## 假设

- 局域网服务器具备固定或可发现的主机名／IP，并由管理员控制访问范围。
- TLS 证书和局域网 HTTPS 的配置方式将在实施阶段确定；Demo 使用本机 HTTP。

## 链接

- ↑ [上下文图](./01-context.md)
- ↑ [容器图](./02-container.md)
- See also: [模拟数据生成流程](./05-dynamic-simulation-generation.md)
