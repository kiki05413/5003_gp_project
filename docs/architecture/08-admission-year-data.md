# 入学年度与校网资料

## 数据范围

- 小一（POA）：以教育局在 DATA.GOV.HK 发布的 `POA_SchoolNet_TC.csv` 为来源，写入 2027 入学年度的 36 个校网及其覆盖地区；原有 12、34、91 的 2026 demo 版本保留，避免把新年度资料冒充历史资料。
- 中一（SSPA）：以教育局 `SSPA_SchServingNet_sc.csv` 为来源，写入 HK1–HK4、KL1–KL5、NT1–NT9 共 18 个 2027 校网，并记录官方资料中的学校数量、服务校网数量和地区代码。
- 大专／大学：香港没有与 POA/SSPA 等价的单一地理校网，因此不虚构校网；把大学教育资助委员会列出的八所资助大学作为带有入学年度、来源和中英文名称的院校参考数据。

## API

- `GET /api/v1/admission-years`：返回数据库实际存在的年度及可用教育阶段。
- `GET /api/v1/school-nets?admission_year=2027&education_stage=PRIMARY`：返回指定年度、阶段的校网、覆盖摘要及来源链接。
- `GET /api/v1/education-institutions?education_stage=TERTIARY&academic_year=2027`：返回大学／大专参考院校。

前端探索页和管理员模拟数据生成器均通过 `admission-years` 动态生成入学年度选项，并按年度加载小一校网；离线或后端未启动时保留 2026 与 12/34/91 的最小 fallback，保证 demo 可操作。

## 官方来源

- [教育局小一入学学校网资料](https://www.edb.gov.hk/tc/edu-system/primary-secondary/spa-systems/primary-1-admission/school-lists/index.html)
- [DATA.GOV.HK POA 校网数据集](https://data.gov.hk/sc-data/dataset/hk-edb-itmospoa-poa-schoolnet-list)
- [DATA.GOV.HK SSPA 校网服务数据集](https://data.gov.hk/sc-data/dataset/hk-edb-sspa-sspa-schservingnet)
- [教育局中学学位分配办法](https://www.edb.gov.hk/sc/edu-system/primary-secondary/spa-systems/secondary-spa/general-info/)
- [大学教育资助委员会资助院校名单](https://www.ugc.edu.hk/chs/ugc/faq/q105.html)

数据会随官方年度更新而变化；DATA.GOV.HK 的数据按“现状提供”，系统保留抓取年度、来源名称和来源 URL，供管理员复核。
