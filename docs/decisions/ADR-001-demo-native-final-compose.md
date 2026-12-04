# ADR-001：Demo 原生运行，Final 使用 Docker Compose

**状态：** 已接受  
**日期：** 2026-11-21

## 决策

- Demo 仅在开发者的 macOS 本机运行，不使用 Docker，不要求第二台局域网设备验收。
- Demo 的前端和 API 绑定 `127.0.0.1`；数据库为本机原生 PostgreSQL。
- Final 以 Docker Compose 运行前端、API、PostgreSQL 和工作进程，并面向受控局域网提供访问；不开放公网。

## 原因

Demo 优先降低本机演示的启动复杂度；Final 再以 Compose 固化跨机器的一致部署、服务编排、持久化和局域网访问。

## 影响

- Demo 验收使用同一台 macOS 的浏览器、API 和 PostgreSQL，不再验证局域网 IP、CORS 跨主机或第二台设备。
- Dockerfile、`compose.yaml`、Nginx 和 Final 网络访问控制均延后到 Final 阶段实现。
- Demo 仍须提供可重复的数据库迁移和种子；本机 PostgreSQL 的安装／运行方式须在运行手册中明确。
