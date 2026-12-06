# Netwise: a School Net and Property Matcher / Netwise: 學校網與屋苑配對系統

## 1. Group Information / 小組資料

| Group member / 組員姓名 | Student No. / 學號 | Undergraduate major / 本科專業 |
|---|---|---|
| AU YEUNG Chun Ki / AU YEUNG Chun Ki | 60213119 | Internet of Things / 物聯網 |
| CHEUNG Chun man / CHEUNG Chun man | 60846734 | Data Science and Big Data Technology / 數據科學與大數據技術 |
| HU Qi / HU Qi | 60602703 | Management Science / 管理科學 |
| NING Ke / NING Ke | 61118010 | Architecture / 建築學 |

## 2. Contribution Statement / 貢獻聲明

We jointly defined the problem scope, user roles, permission model, data policy, and acceptance criteria. We designed a modular monolith consisting of a React web client, a FastAPI application API, and a PostgreSQL database.

我們共同確定了問題範圍、使用者角色、權限模型、資料政策及驗收標準。我們設計了由 React 網頁客戶端、FastAPI 應用程式 API 及 PostgreSQL 資料庫組成的模組化單體架構。

We designed the relational schema, migration strategy, indexes, role-based authorization, school-net matching rules, credibility review workflow, simulation-data generator, map presentation, MTR distance calculation, and operation records.

我們完成了關聯式資料庫結構、遷移策略、索引、角色授權、校網配對規則、可信度審核流程、模擬資料生成器、地圖展示、港鐵距離計算及操作記錄設計。

We implemented authentication and registration, guest access, parent collections and comparison, candidate-estate search, estate details, credibility feedback and review, administrator estate and user management, simulation-data preview and publication, bilingual presentation, map-based estate and MTR presentation, and administrator operation records. We also created automated tests, performed acceptance checks, refined the interaction design, and prepared this report.

我們實作了登入及註冊、訪客瀏覽、家長收藏與比較、候選屋苑搜尋、屋苑詳情、可信度回饋與審核、管理員屋苑及用戶管理、模擬資料預覽與發布、雙語介面、屋苑及港鐵地圖展示，以及管理員操作記錄。我們亦建立自動化測試、進行驗收、持續改善互動設計，並完成本報告。

| Work area / 工作範圍 | Contribution / 貢獻內容 | Member / 組員 |
|---|---|---|
| Product definition and requirements / 產品定義與需求 | Problem framing, target users, permissions, scope, and acceptance criteria / 問題定義、目標使用者、權限、範圍及驗收標準 | AU YEUNG Chun Ki |
| Architecture, backend, and database / 架構、後端及資料庫 | System architecture, API boundaries, FastAPI services, PostgreSQL migrations, matching queries, transactions, and audit records / 系統架構、API 邊界、FastAPI 服務、PostgreSQL 遷移、配對查詢、事務及審計記錄 | CHEUNG Chun man |
| Frontend and interaction / 前端及互動 | React interface, map workspace, drawers, bilingual UI, and administrator pages / React 介面、地圖工作區、抽屜、雙語介面及管理員頁面 | HU Qi |
| Testing and documentation / 測試及文件 | Automated tests, acceptance verification, diagrams, and written report / 自動化測試、驗收、圖表及書面報告 | NING Ke |

## 3. Project Overview / 專案概覽

#### Problem Statement / 問題定義

Parents often need to evaluate a property using several conditions at the same time: rent or purchase budget, region, admission year, education stage, school net, and listing attributes. These facts are usually distributed across different sources, which makes manual comparison slow and difficult to explain. A result may also be difficult to audit when the year of a school-net reference or the reason for a credibility rating is unclear.

家長往往需要同時考慮租賃或購買預算、地區、入學年度、教育階段、校網及房源條件。這些資料通常分散於不同來源，手動比較既耗時，也難以解釋某個結果的出現原因。如果校網所屬年度或可信度評分理由不清楚，結果亦難以追溯。

We developed School Net and Property Matcher to provide an explainable first-stage shortlist of candidate estates. The system keeps reference information such as regions and school nets separate from changeable estate, listing, credibility, and user data. We use reproducible synthetic estate and listing data for the application while retaining public reference sources for school-net, education-institution, and geographic catalog information.

我們開發「學校網與屋苑配對系統」，提供具備解釋性的第一階段候選屋苑清單。系統將地區、校網等參考資料，與可變動的屋苑、房源、可信度及使用者資料分開保存。我們在應用程式中使用可重複生成的模擬屋苑及房源資料，同時保留校網、教育機構及地理目錄的公開參考來源。

#### Application Goals / 應用目標

We aim to:

我們的目標是：

1. Let visitors search estates by budget, region, admission year, education stage, school net, listing type, and property conditions. / 讓訪客按預算、地區、入學年度、教育階段、校網、租／買及物業條件搜尋屋苑。
2. Return only active listings and verified estate-to-school-net mappings for the requested year. / 只返回指定年度中具有活躍房源及已驗證屋苑—校網映射的結果。
3. Let parents register, save estates, compare exactly two saved estates, and submit a credibility opinion with a level and reason. / 讓家長註冊、收藏屋苑、比較恰好兩間已收藏屋苑，並提交包含等級及理由的可信度意見。
4. Let administrators generate, preview, edit, publish, and maintain structured synthetic estate data. / 讓管理員生成、預覽、編輯、發布及維護結構化模擬屋苑資料。
5. Separate private parent feedback from administrator-published estate credibility and preserve the publication history. / 將家長私人回饋與管理員發布的屋苑可信度分開，並保留發布歷史。
6. Show estate locations, MTR stations, and straight-line distances in the map workspace. / 在地圖工作區展示屋苑位置、港鐵站點及直線距離。

#### Target Users / 目標使用者

| User / 使用者 | Main use / 主要用途 | Permission boundary / 權限界線 |
|---|---|---|
| Guest / 訪客 | Search, inspect estate details, and read published credibility / 搜尋、查看屋苑詳情及閱讀已發布可信度 | Read-only access / 只讀 |
| Parent / 家長 | Save estates, compare two saved estates, and submit personal feedback / 收藏屋苑、比較兩間屋苑及提交個人回饋 | Can modify only personal collections and feedback / 只能修改自己的收藏及回饋 |
| Administrator / 管理員 | Maintain data, generate estates, review feedback, publish credibility, and inspect operation records / 維護資料、生成屋苑、審核回饋、發布可信度及查看操作記錄 | Protected administrator endpoints and pages / 受管理員 API 及頁面保護 |

## 4. Technical Design / 技術設計

#### Architecture / 架構

We use a modular monolith rather than microservices. The React client handles interaction, page state, bilingual presentation, drawers, and map visualization. The FastAPI application is the only business write entry point: it authenticates users, applies authorization, validates requests, executes matching queries, and commits transactions. PostgreSQL stores reference data, synthetic business data, user-owned data, credibility history, simulation jobs, distances, and operation records.

我們採用模組化單體，而不是微服務。React 客戶端負責互動、頁面狀態、雙語展示、抽屜及地圖視覺化。FastAPI 應用程式是唯一的業務寫入入口，負責使用者認證、權限檢查、請求驗證、配對查詢及事務提交。PostgreSQL 保存參考資料、模擬業務資料、使用者私人資料、可信度歷史、模擬任務、距離資料及操作記錄。

```mermaid
flowchart LR
    Visitor[Guest] --> Web[React Web Client]
    Parent[Parent] --> Web
    Admin[Administrator] --> Web
    Web --> API[FastAPI Application API]
    API --> DB[(PostgreSQL)]
    Worker[Simulation Worker] --> DB
    Web -. Map tiles .-> Map[Public Map Tile Service]
    Admin -. Reference verification .-> Sources[Education and geographic sources]
```

#### Core Components / 核心元件

| Component / 元件 | Responsibility / 職責 |
|---|---|
| Application shell / 應用程式外殼 | Maintains the current session and exposes role-appropriate navigation / 維持目前會話並提供符合角色的導航 |
| Reference catalog / 參考資料目錄 | Provides regions, admission years, school nets, and tertiary institutions / 提供地區、入學年度、校網及大專院校資料 |
| Candidate search / 候選搜尋 | Joins listings, estates, school-net versions, verified mappings, MTR distance, and current credibility / 連接房源、屋苑、校網年度、已驗證映射、港鐵距離及目前可信度 |
| Estate details / 屋苑詳情 | Presents address, listings, school-net evidence, credibility, coordinates, and education matching / 顯示地址、房源、校網依據、可信度、座標及教育配對 |
| Parent collection / 家長收藏 | Stores favorites and enforces exactly two estates for comparison / 保存收藏，並限制比較為恰好兩間屋苑 |
| Credibility workflow / 可信度流程 | Stores parent feedback, administrator decisions, current publication, and historical revisions / 保存家長回饋、管理員決定、目前發布版本及歷史修訂 |
| Simulation generator / 模擬資料生成器 | Produces deterministic estate data from validated parameters and a random seed, then commits confirmed results / 按驗證後的參數及隨機種子生成可重複的屋苑資料，再提交確認結果 |
| Administration center / 管理中心 | Maintains estates and users, reviews feedback, publishes credibility, and displays operation records / 維護屋苑及用戶、審核回饋、發布可信度及顯示操作記錄 |
| Geographic presentation / 地理展示 | Shows estate and MTR markers, MTR lines, location context, and calculated straight-line distances / 顯示屋苑及港鐵標記、港鐵路線、位置資訊及直線距離 |

#### Technology Stack / 技術堆疊

| Layer / 層次 | Technology / 技術 |
|---|---|
| Web client / 網頁客戶端 | React 18、TypeScript、Vite |
| Client data and map / 客戶端資料及地圖 | TanStack Query、Leaflet、React Leaflet |
| API / API | Python、FastAPI、Pydantic、Uvicorn |
| Database access / 資料庫存取 | Psycopg 3 with parameterized SQL and PostgreSQL transactions / Psycopg 3、參數化 SQL 及 PostgreSQL 事務 |
| Authentication / 認證 | scrypt password hashing and HMAC-signed JWT / scrypt 密碼雜湊及 HMAC 簽署 JWT |
| Database / 資料庫 | PostgreSQL 16 |
| Quality assurance / 品質保證 | pytest、Ruff、Vitest、Testing Library、TypeScript compiler、Vite build / pytest、Ruff、Vitest、Testing Library、TypeScript 編譯器及 Vite 建置 |
| Controlled deployment / 受控部署 | Docker Compose and Nginx / Docker Compose 及 Nginx |

#### Security and Data Integrity / 安全及資料完整性

We enforce authorization at the API boundary, not only in the interface. Guests cannot write data; parents can access only their own feedback and collections; administrator endpoints require the administrator role. Foreign keys, unique constraints, check constraints, parameterized queries, transactions, and immutable credibility revisions protect consistency. Passwords are never stored as plaintext, and operation records exclude passwords and access tokens.

我們在 API 邊界執行權限檢查，而不只依賴介面隱藏。訪客不能寫入資料；家長只能存取自己的回饋及收藏；管理員 API 必須經管理員角色授權。外鍵、唯一約束、檢查約束、參數化查詢、事務及不可覆蓋的可信度修訂共同保護資料一致性。密碼不會以明文保存，操作記錄不包含密碼或存取令牌。

## 5. Database Design (Track 1) / 資料庫設計（Track 1）

#### Entity-Relationship Diagram / 實體關係圖

```mermaid
erDiagram
    USERS ||--o{ FAVORITES : saves
    USERS ||--o{ CREDIBILITY_FEEDBACKS : submits
    USERS ||--o{ CREDIBILITY_REVISIONS : publishes
    USERS ||--o{ SIMULATION_JOBS : starts
    USERS ||--o{ OPERATION_LOGS : performs
    REGIONS ||--o{ DISTRICTS : contains
    REGIONS ||--o{ ESTATES : contains
    ESTATES ||--o{ PROPERTY_LISTINGS : has
    ESTATES ||--o{ FAVORITES : is_saved
    ESTATES ||--o{ CREDIBILITY_FEEDBACKS : receives
    ESTATES ||--o{ CREDIBILITY_REVISIONS : has
    SCHOOL_NETS ||--o{ SCHOOL_NET_VERSIONS : versions
    SCHOOL_NET_VERSIONS ||--o{ ESTATE_SCHOOL_NET_MAPPINGS : applies_to
    ESTATES ||--o{ ESTATE_SCHOOL_NET_MAPPINGS : maps
    EDUCATION_INSTITUTIONS ||--o{ ESTATE_EDUCATION_INSTITUTIONS : references
    ESTATES ||--o{ ESTATE_EDUCATION_INSTITUTIONS : references
    MTR_STATIONS ||--o{ ESTATE_MTR_DISTANCES : measures
    ESTATES ||--o{ ESTATE_MTR_DISTANCES : measures
    SYSTEM_METADATA
    SCHEMA_MIGRATIONS
```

#### Entity-Attribute Diagrams and Table Structures / 實體—屬性圖及各表結構

The following diagrams and data dictionaries are aligned with the PostgreSQL migrations currently used by Netwise. They document the attributes, keys, constraints, and purpose of each persisted table.

以下圖表及資料字典均按照 Netwise 目前使用的 PostgreSQL 遷移結構整理，記錄每張持久化資料表的屬性、鍵、約束及用途。

The appendix covers the 19 persisted tables represented by the current schema, including business data, reference catalogs, audit records, system metadata, and migration tracking.

本附錄涵蓋目前資料庫結構中的 19 張持久化資料表，包括業務資料、參考目錄、審計記錄、系統元資料及遷移追蹤資料表。

### 1. `users`

![users](docs/database/er-diagrams/01-users.png)

| Field / 欄位 | Type / 型別 | Key and constraints / 鍵與約束 | Purpose / 作用 |
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate key / 代理主鍵 |
| `username` | VARCHAR(50) | NOT NULL UNIQUE | Login name, unique across the system / 登入名稱，全系統唯一 |
| `display_name` | VARCHAR(100) | NOT NULL | Name shown in the interface / 介面顯示名稱 |
| `password_hash` | TEXT | NOT NULL | Salted password hash; plaintext is never stored / 加鹽密碼雜湊，不存明文 |
| `role` | VARCHAR(10) | CHECK PARENT/ADMIN | Persisted role: PARENT or ADMIN / 持久化角色：家長或管理員 |
| `is_active` | BOOLEAN | NOT NULL DEFAULT true | Account can sign in only while true / 帳戶是否可登入 |
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time / 建立時間 |
| `updated_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Last update time / 最近更新時間 |

### 2. `regions`

![regions](docs/database/er-diagrams/02-regions.png)

| Field / 欄位 | Type / 型別 | Key and constraints / 鍵與約束 | Purpose / 作用 |
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key / 代理主鍵 |
| `code` | VARCHAR(20) | NOT NULL UNIQUE | Stable region code used across releases / 跨版本引用的穩定區碼 |
| `name_zh` | VARCHAR(100) | NOT NULL | Chinese display name / 中文名稱 |
| `name_en` | VARCHAR(100) | NOT NULL | English display name / 英文名稱 |
| `sort_order` | INTEGER | NOT NULL DEFAULT 0 | Ordering weight in the interface / 介面排序權重 |
| `source_name` | TEXT | NOT NULL | Provenance label of the reference data / 參考資料來源名稱 |
| `source_url` | TEXT | NULL | Link to the source / 來源連結 |
| `is_active` | BOOLEAN | NOT NULL DEFAULT true | Disabled regions are hidden from search / 停用後不出現在搜尋 |
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time / 建立時間 |

### 3. `districts`

![districts](docs/database/er-diagrams/03-districts.png)

| Field / 欄位 | Type / 型別 | Key and constraints / 鍵與約束 | Purpose / 作用 |
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key / 代理主鍵 |
| `region_id` | BIGINT | NOT NULL FK→regions | Region the district belongs to / 所屬區域 |
| `code` | VARCHAR(30) | NOT NULL UNIQUE | Stable district code / 穩定行政區代碼 |
| `name_zh` | VARCHAR(100) | NOT NULL | Chinese display name / 中文名稱 |
| `name_en` | VARCHAR(100) | NOT NULL | English display name / 英文名稱 |
| `sort_order` | INTEGER | NOT NULL DEFAULT 0 | Ordering weight in the interface / 介面排序權重 |
| `source_name` | TEXT | NOT NULL | Provenance label / 資料來源 |
| `source_url` | TEXT | NULL | Link to the source / 來源連結 |
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time / 建立時間 |

### 4. `school_nets`

![school_nets](docs/database/er-diagrams/04-school-nets.png)

| Field / 欄位 | Type / 型別 | Key and constraints / 鍵與約束 | Purpose / 作用 |
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key / 代理主鍵 |
| `net_code` | VARCHAR(20) | NOT NULL UNIQUE | Education Bureau school-net number / 教育局校網編號 |
| `education_stage` | VARCHAR(20) | CHECK PRIMARY/SECONDARY | PRIMARY or SECONDARY / 小學或中學 |
| `name_zh` | VARCHAR(100) | NOT NULL | Chinese name of the school net / 校網中文名稱 |
| `name_en` | VARCHAR(150) | NULL | English name of the school net / 校網英文名稱 |
| `source_name` | TEXT | NOT NULL | EDB or DATA.GOV.HK / 教育局或資料一線通 |
| `source_url` | TEXT | NULL | Link to the source / 來源連結 |
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time / 建立時間 |

### 5. `school_net_versions`

![school_net_versions](docs/database/er-diagrams/05-school-net-versions.png)

| Field / 欄位 | Type / 型別 | Key and constraints / 鍵與約束 | Purpose / 作用 |
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key / 代理主鍵 |
| `school_net_id` | BIGINT | NOT NULL FK→school_nets | Owning school net / 所屬校網 |
| `admission_year` | INTEGER | NOT NULL CHECK 2020–2100 | Admission year of this version / 此版本的入學年度 |
| `coverage_summary` | TEXT | NOT NULL | Streets and estates covered by the version / 版本涵蓋的街道及屋苑 |
| `source_name` | TEXT | NOT NULL | Source of this yearly version / 該年度版本來源 |
| `source_url` | TEXT | NULL | Link to the source / 來源連結 |
| `published_at` | DATE | NULL | Official publication date / 官方公布日期 |
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time / 建立時間 |

### 6. `estates`

![estates](docs/database/er-diagrams/06-estates.png)

| Field / 欄位 | Type / 型別 | Key and constraints / 鍵與約束 | Purpose / 作用 |
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key / 代理主鍵 |
| `region_id` | BIGINT | NOT NULL FK→regions | Region the estate belongs to (required) / 所屬區域（必填） |
| `district_id` | BIGINT | NULL FK→districts | Optional finer-grained district / 可選的更細行政區 |
| `name_zh` | VARCHAR(150) | NOT NULL; UNIQUE with `region_id` | Chinese estate name / 屋苑中文名 |
| `name_en` | VARCHAR(150) | NULL | English estate name / 屋苑英文名 |
| `address_text` | TEXT | NULL | Free-text address / 地址文字 |
| `latitude` | NUMERIC(9,6) | CHECK -90..90 | Latitude used for the map pin / 地圖定位用緯度 |
| `longitude` | NUMERIC(9,6) | CHECK -180..180 | Longitude used for the map pin / 地圖定位用經度 |
| `source_name` | TEXT | DEFAULT ADMIN_GENERATED | Origin of the record, e.g. ADMIN_GENERATED / 資料來源，例如管理員生成 |
| `is_simulated` | BOOLEAN | NOT NULL DEFAULT true | True when the simulator produced the row / 是否由模擬器產生 |
| `is_active` | BOOLEAN | NOT NULL DEFAULT true | Soft delete: saved estates are deactivated, not removed / 軟刪除：被收藏的屋苑只停用不刪除 |
| `coordinate_source_name` | TEXT | NULL | Provenance of the coordinate / 座標來源名稱 |
| `coordinate_source_url` | TEXT | NULL | Link to the coordinate source / 座標來源連結 |
| `coordinate_version` | INTEGER | NOT NULL DEFAULT 1 | Version of the coordinate, recorded for distance provenance / 座標版本，供距離計算追溯 |
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time / 建立時間 |
| `updated_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Last update time / 最近更新時間 |

The table also enforces `UNIQUE (region_id, name_zh)` so that an estate name can recur in different regions but not within the same region.

此表另外設定 `UNIQUE (region_id, name_zh)`，因此不同地區可以有相同屋苑名稱，但同一地區內不能重複。

### 7. `property_listings`

![property_listings](docs/database/er-diagrams/07-property-listings.png)

| Field / 欄位 | Type / 型別 | Key and constraints / 鍵與約束 | Purpose / 作用 |
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key / 代理主鍵 |
| `estate_id` | BIGINT | NOT NULL FK→estates CASCADE | Estate that owns the listing / 所屬屋苑 |
| `listing_type` | VARCHAR(10) | CHECK RENT/SALE | RENT or SALE / 租盤或售盤 |
| `price_hkd` | INTEGER | NOT NULL CHECK >0 | Monthly rent or sale price in HKD / 月租或售價（港元） |
| `saleable_area_sqft` | INTEGER | CHECK >0 | Saleable area in square feet / 實用面積（平方呎） |
| `bedrooms` | SMALLINT | CHECK 0–10 | Number of bedrooms / 房間數目 |
| `building_age` | INTEGER | CHECK 0–150 | Building age in years / 樓齡（年） |
| `status` | VARCHAR(12) | DEFAULT ACTIVE, CHECK ACTIVE/INACTIVE | Only ACTIVE listings are searchable / 只有活躍房源可被搜尋 |
| `is_simulated` | BOOLEAN | NOT NULL DEFAULT true | True when generated by the simulator / 是否由模擬器生成 |
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time / 建立時間 |
| `updated_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Last update time / 最近更新時間 |

### 8. `estate_school_net_mappings`

![estate_school_net_mappings](docs/database/er-diagrams/08-estate-school-net-mappings.png)

| Field / 欄位 | Type / 型別 | Key and constraints / 鍵與約束 | Purpose / 作用 |
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key / 代理主鍵 |
| `estate_id` | BIGINT | NOT NULL FK→estates CASCADE | Estate being mapped / 被映射的屋苑 |
| `school_net_version_id` | BIGINT | NOT NULL FK→school_net_versions CASCADE | Yearly school-net version the mapping refers to / 指向的校網年度版本 |
| `mapping_status` | VARCHAR(15) | CHECK VERIFIED/UNVERIFIED/REJECTED | Only VERIFIED mappings enter search / 只有已驗證映射進入搜尋 |
| `scope_note` | TEXT | NULL | Which blocks or streets the mapping covers / 映射涵蓋的座數或街道 |
| `verification_reason` | TEXT | NULL | Evidence recorded by the reviewer / 審核者記錄的判定依據 |
| `created_by_user_id` | BIGINT | NULL FK→users | Administrator who entered the mapping / 錄入映射的管理員 |
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time / 建立時間 |
| `updated_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Last update time / 最近更新時間 |

The table enforces `UNIQUE (estate_id, school_net_version_id)` to prevent duplicate mappings for the same estate and school-net year.

此表設定 `UNIQUE (estate_id, school_net_version_id)`，避免同一屋苑與同一校網年度出現重複映射。

### 9. `favorites`

![favorites](docs/database/er-diagrams/09-favorites.png)

| Field / 欄位 | Type / 型別 | Key and constraints / 鍵與約束 | Purpose / 作用 |
|---|---|---|---|
| `user_id` | BIGINT | PK FK→users CASCADE | Parent who saved the estate / 收藏的家長 |
| `estate_id` | BIGINT | PK FK→estates CASCADE | Estate that was saved / 被收藏的屋苑 |
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | When the favourite was added / 收藏時間 |

### 10. `credibility_feedbacks`

![credibility_feedbacks](docs/database/er-diagrams/10-credibility-feedbacks.png)

| Field / 欄位 | Type / 型別 | Key and constraints / 鍵與約束 | Purpose / 作用 |
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key / 代理主鍵 |
| `parent_id` | BIGINT | NOT NULL FK→users | Parent who submitted the feedback / 提交回饋的家長 |
| `estate_id` | BIGINT | NOT NULL FK→estates | Estate being rated / 被評價的屋苑 |
| `level` | VARCHAR(10) | CHECK HIGH/MEDIUM/LOW | HIGH, MEDIUM or LOW / 高、中、低 |
| `reason` | TEXT | NOT NULL CHECK 3–1000字 | Justification, 3-1000 characters / 理由，3 至 1000 字 |
| `status` | VARCHAR(12) | DEFAULT PENDING, CHECK four states / 四種狀態 | Review state; editing resets it to PENDING / 審核狀態，修改後回到待審 |
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time / 建立時間 |
| `updated_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Last update time / 最近更新時間 |

### 11. `credibility_revisions`

![credibility_revisions](docs/database/er-diagrams/11-credibility-revisions.png)

| Field / 欄位 | Type / 型別 | Key and constraints / 鍵與約束 | Purpose / 作用 |
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key / 代理主鍵 |
| `estate_id` | BIGINT | NOT NULL FK→estates | Estate whose credibility is published / 被發布可信度的屋苑 |
| `level` | VARCHAR(10) | CHECK HIGH/MEDIUM/LOW | Published credibility level / 發布的可信度等級 |
| `reason` | TEXT | NOT NULL | Published justification / 發布理由 |
| `published_by_user_id` | BIGINT | NOT NULL FK→users | Administrator who published it / 發布的管理員 |
| `is_current` | BOOLEAN | NOT NULL DEFAULT true | Exactly one revision per estate is current / 每屋苑僅一個目前版本 |
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time / 建立時間 |

### 12. `education_institutions`

![education_institutions](docs/database/er-diagrams/12-education-institutions.png)

| Field / 欄位 | Type / 型別 | Key and constraints / 鍵與約束 | Purpose / 作用 |
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key / 代理主鍵 |
| `name_zh` | VARCHAR(150) | NOT NULL UNIQUE | Chinese name of the institution / 院校中文名 |
| `education_stage` | VARCHAR(20) | CHECK PRIMARY/SECONDARY/TERTIARY | PRIMARY, SECONDARY or TERTIARY / 小學、中學或大專 |
| `is_simulated` | BOOLEAN | NOT NULL DEFAULT true | True when the row is simulated / 是否為模擬資料 |
| `name_en` | VARCHAR(150) | NULL | English name of the institution / 院校英文名 |
| `source_name` | TEXT | NULL | Provenance label / 資料來源 |
| `source_url` | TEXT | NULL | Link to the source / 來源連結 |
| `academic_year` | INTEGER | NULL | Academic year the record describes / 對應學年 |
| `latitude` | NUMERIC(9,6) | CHECK -90..90 | Latitude; used for tertiary distance search / 緯度，供大專院校距離查詢 |
| `longitude` | NUMERIC(9,6) | CHECK -180..180 | Longitude / 經度 |
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time / 建立時間 |

### 13. `estate_education_institutions`

![estate_education_institutions](docs/database/er-diagrams/13-estate-education-institutions.png)

| Field / 欄位 | Type / 型別 | Key and constraints / 鍵與約束 | Purpose / 作用 |
|---|---|---|---|
| `estate_id` | BIGINT | PK FK→estates CASCADE | Estate side of the pair / 配對中的屋苑 |
| `institution_id` | BIGINT | PK FK→education_institutions | Institution side of the pair / 配對中的院校 |

### 14. `mtr_stations`

![mtr_stations](docs/database/er-diagrams/14-mtr-stations.png)

| Field / 欄位 | Type / 型別 | Key and constraints / 鍵與約束 | Purpose / 作用 |
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key / 代理主鍵 |
| `code` | VARCHAR(30) | NOT NULL UNIQUE | Three-letter station code such as CEN / 三字車站碼，例如 CEN |
| `name_zh` | VARCHAR(100) | NOT NULL | Chinese station name / 車站中文名 |
| `name_en` | VARCHAR(100) | NOT NULL | English station name / 車站英文名 |
| `latitude` | NUMERIC(9,6) | NOT NULL CHECK -90..90 | Latitude of the station / 車站緯度 |
| `longitude` | NUMERIC(9,6) | NOT NULL CHECK -180..180 | Longitude of the station / 車站經度 |
| `coordinate_version` | INTEGER | NOT NULL DEFAULT 1 | Version of the coordinate used in distance rows / 距離計算所用的座標版本 |
| `line_name` | VARCHAR(200) | NOT NULL | Line names joined by a slash (denormalised) / 以斜線連接的路線名（反規範化） |
| `source_name` | TEXT | NOT NULL | Provenance label / 資料來源 |
| `source_url` | TEXT | NULL | Link to the source / 來源連結 |
| `is_active` | BOOLEAN | NOT NULL DEFAULT true | Disabled stations are ignored in search / 停用車站不參與搜尋 |
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time / 建立時間 |

### 15. `estate_mtr_distances`

![estate_mtr_distances](docs/database/er-diagrams/15-estate-mtr-distances.png)

| Field / 欄位 | Type / 型別 | Key and constraints / 鍵與約束 | Purpose / 作用 |
|---|---|---|---|
| `estate_id` | BIGINT | PK FK→estates CASCADE | Estate side of the pair / 配對中的屋苑 |
| `station_id` | BIGINT | PK FK→mtr_stations | Station side of the pair / 配對中的車站 |
| `distance_m` | INTEGER | NOT NULL CHECK >=0 | Straight-line distance in metres / 直線距離（米） |
| `method` | VARCHAR(40) | CHECK =HAVERSINE_STRAIGHT_LINE | Always HAVERSINE_STRAIGHT_LINE / 固定為 Haversine 直線法 |
| `estate_coordinate_version` | INTEGER | NOT NULL | Estate coordinate version at calculation time / 計算時的屋苑座標版本 |
| `station_coordinate_version` | INTEGER | NOT NULL | Station coordinate version at calculation time / 計算時的車站座標版本 |
| `calculated_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | When the distance was computed / 距離計算時間 |

### 16. `simulation_jobs`

![simulation_jobs](docs/database/er-diagrams/16-simulation-jobs.png)

| Field / 欄位 | Type / 型別 | Key and constraints / 鍵與約束 | Purpose / 作用 |
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key / 代理主鍵 |
| `requested_by_user_id` | BIGINT | NOT NULL FK→users | Administrator who started the job / 發起任務的管理員 |
| `region_id` | BIGINT | NOT NULL FK→regions | Region being regenerated / 重新生成的區域 |
| `school_net_version_id` | BIGINT | NOT NULL FK→school_net_versions | School-net version being regenerated / 重新生成的校網版本 |
| `parameters` | JSONB | NOT NULL | Parameter snapshot of the run / 本次執行的參數快照 |
| `random_seed` | BIGINT | NOT NULL | Seed that makes the run reproducible / 使結果可重現的隨機種子 |
| `replacement_scope` | VARCHAR(40) | CHECK two values / 兩種取值 | REGION_AND_SCHOOL_NET or MIXED_REGION_AND_SCHOOL_NET / 整區整網或混合範圍 |
| `status` | VARCHAR(12) | CHECK RUNNING/SUCCEEDED/FAILED | RUNNING, SUCCEEDED or FAILED / 執行中、成功或失敗 |
| `estate_count` | INTEGER | NOT NULL DEFAULT 0 | Estates produced or kept by the run / 生成或保留的屋苑數 |
| `listing_count` | INTEGER | NOT NULL DEFAULT 0 | Listings produced by the run / 生成的房源數 |
| `error_message` | TEXT | NULL | Failure summary when the job fails / 失敗原因摘要 |
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time / 建立時間 |
| `completed_at` | TIMESTAMPTZ | NULL | When the job finished / 任務結束時間 |

### 17. `operation_logs`

![operation_logs](docs/database/er-diagrams/17-operation-logs.png)

| Field / 欄位 | Type / 型別 | Key and constraints / 鍵與約束 | Purpose / 作用 |
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key / 代理主鍵 |
| `actor_user_id` | BIGINT | NOT NULL FK→users | Administrator who performed the action / 執行操作的管理員 |
| `action` | VARCHAR(80) | NOT NULL | Action code such as ESTATE_UPDATE / 動作代碼，例如 ESTATE_UPDATE |
| `resource_type` | VARCHAR(40) | NOT NULL | Polymorphic resource type, no foreign key / 多型資源類型，不設外鍵 |
| `resource_id` | BIGINT | NULL | Polymorphic resource id, no foreign key / 多型資源主鍵，不設外鍵 |
| `details` | JSONB | NOT NULL DEFAULT '{}' | Before-and-after snapshot of the change / 變更前後的明細快照 |
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time / 建立時間 |

### 18. `system_metadata`

![system_metadata](docs/database/er-diagrams/18-system-metadata.png)

| Field / 欄位 | Type / 型別 | Key and constraints / 鍵與約束 | Purpose / 作用 |
|---|---|---|---|
| `metadata_key` | VARCHAR(100) | PK | Configuration key / 設定鍵 |
| `metadata_value` | TEXT | NOT NULL | Configuration value / 設定值 |
| `updated_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Last update time / 最近更新時間 |

### 19. `schema_migrations`

![schema_migrations](docs/database/er-diagrams/19-schema-migrations.png)

| Field / 欄位 | Type / 型別 | Key and constraints / 鍵與約束 | Purpose / 作用 |
|---|---|---|---|
| `version` | VARCHAR(255) | PK | Migration script that has been applied / 已套用的遷移腳本 |
| `applied_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | When it was applied / 套用時間 |

#### Schema Design / 結構設計

We separate reference entities, synthetic business entities, user-owned entities, and historical entities. `school_nets` stores the stable identity of a school net, while `school_net_versions` stores admission-year-specific data. `estate_school_net_mappings` represents the many-to-many relationship between estates and yearly school-net versions and controls whether a mapping is verified. `property_listings` is separated from `estates` so that one estate can have multiple rental and sale listings.

我們將參考實體、模擬業務實體、使用者私有實體及歷史實體分開。`school_nets` 保存校網的穩定身份，`school_net_versions` 保存按入學年度區分的資料。`estate_school_net_mappings` 表達屋苑與年度校網版本的多對多關係，並控制映射是否已驗證。`property_listings` 與 `estates` 分開，使同一屋苑可以擁有多個租盤及售盤。

We separate `credibility_feedbacks` from `credibility_revisions`. A parent opinion is private and enters a review state; an administrator publication is the public estate-level value. `operation_logs` records who performed an action, the resource affected, structured details, and the event time.

我們將 `credibility_feedbacks` 與 `credibility_revisions` 分開。家長意見屬私人資料，提交後進入審核狀態；管理員發布的是面向所有使用者的屋苑級可信度。`operation_logs` 記錄執行者、操作、受影響資源、結構化詳情及時間。

#### Normalization / 正規化

The core business schema follows third normal form. Region names, school-net names, estate data, listing data, and user data are stored once and referenced by keys. Versioned school-net facts are separated from school-net identity. Many-to-many relationships use junction tables. Repeated public credibility values are represented by historical revisions rather than duplicated columns on the estate table. JSONB is used only for variable audit details; the actor, action, resource, and timestamp remain structured columns.

核心業務結構符合第三正規化。地區名稱、校網名稱、屋苑資料、房源資料及使用者資料只保存一次，再透過鍵值連接。按年度變化的校網資料與校網身份分離。多對多關係透過連接表表示。公共可信度以歷史修訂保存，而不是在屋苑表內重複覆寫。只有審計詳情使用 JSONB；執行者、操作、資源及時間仍是結構化欄位。

#### Constraints and Indexes / 約束及索引

| Requirement / 要求 | Design / 設計 |
|---|---|
| Unique favorite / 收藏唯一 | Composite primary key on `(user_id, estate_id)` / `(user_id, estate_id)` 複合主鍵 |
| Unique school-net year / 校網年度唯一 | Unique constraint on `(school_net_id, admission_year)` / `(school_net_id, admission_year)` 唯一約束 |
| One current credibility per estate / 每屋苑一個目前可信度 | Partial unique index on current revisions / 對目前版本建立部分唯一索引 |
| Candidate search / 候選搜尋 | Indexes on listing type/status/price, mapping status/version/estate, and active estates by region / 對房源類型／狀態／價格、映射狀態／版本／屋苑及地區活躍屋苑建立索引 |
| Nearest MTR station / 最近港鐵站 | Index on `(estate_id, distance_m)` / 對 `(estate_id, distance_m)` 建立索引 |
| Data validation / 資料驗證 | Checks for role, listing type, positive price, room and age ranges, credibility levels, and coordinate ranges / 角色、房源類型、正數價格、房間及樓齡範圍、可信度等級及座標範圍均有檢查 |
| Audit retrieval / 審計讀取 | Indexes on operation time and actor plus operation time / 對操作時間及執行者／操作時間建立索引 |

#### Sample Queries / 查詢示例

We use an aggregate query that filters active listings, budget, region, school-net year, education stage, and verified mappings before grouping results by estate. We also use a time-ordered query for administrator operation records.

我們使用聚合查詢，在按屋苑分組前先篩選活躍房源、預算、地區、校網年度、教育階段及已驗證映射；同時使用按時間排序的查詢，讓管理員閱讀操作記錄。

```sql
SELECT e.id, e.name_zh,
       MIN(pl.price_hkd) AS lowest_matching_price,
       COUNT(pl.id) AS matching_listing_count,
       cr.level AS credibility_level
FROM estates e
JOIN regions r ON r.id = e.region_id
JOIN property_listings pl ON pl.estate_id = e.id
JOIN estate_school_net_mappings m ON m.estate_id = e.id
JOIN school_net_versions snv ON snv.id = m.school_net_version_id
JOIN school_nets sn ON sn.id = snv.school_net_id
LEFT JOIN credibility_revisions cr
       ON cr.estate_id = e.id AND cr.is_current = true
WHERE e.is_active = true
  AND pl.status = 'ACTIVE'
  AND pl.listing_type = 'RENT'
  AND pl.price_hkd <= 30000
  AND r.code = 'HKI'
  AND sn.net_code = '12'
  AND snv.admission_year = 2026
  AND snv.education_stage = 'PRIMARY'
  AND m.mapping_status = 'VERIFIED'
GROUP BY e.id, cr.level
ORDER BY CASE cr.level WHEN 'HIGH' THEN 1 WHEN 'MEDIUM' THEN 2
                      WHEN 'LOW' THEN 3 ELSE 4 END,
         MIN(pl.price_hkd);
```

```sql
SELECT l.created_at, u.display_name, l.action,
       l.resource_type, l.resource_id, l.details
FROM operation_logs l
JOIN users u ON u.id = l.actor_user_id
ORDER BY l.created_at DESC, l.id DESC
LIMIT 100;
```

## 6. Evaluation and Results / 評估及結果

#### Evaluation Setup / 評估設定

We evaluated the system with reproducible synthetic estates and listings, reference catalog data, authenticated role flows, database migrations, and the complete search-to-review workflow. We used backend static analysis and tests, frontend component tests, TypeScript compilation, and a production build as repeatable verification gates.

我們使用可重複生成的模擬屋苑及房源、參考資料目錄、已認證角色流程、資料庫遷移，以及由搜尋至審核的完整流程進行評估。我們以後端靜態檢查及測試、前端元件測試、TypeScript 編譯及生產建置作為可重複的驗證門檻。

#### Automated Results / 自動化結果

| Check / 檢查項目 | Result / 結果 |
|---|---|
| Backend Ruff / 後端 Ruff | Passed / 通過 |
| Backend pytest / 後端 pytest | 17 tests passed / 17 項測試通過 |
| Frontend Vitest / 前端 Vitest | 6 tests passed / 6 項測試通過 |
| TypeScript and Vite production build / TypeScript 及 Vite 生產建置 | Passed / 通過 |
| Database migration asset checks / 資料庫遷移資產檢查 | Passed / 通過 |
| Role and permission checks / 角色及權限檢查 | Covered by backend tests and API design / 已由後端測試及 API 設計覆蓋 |

#### Query Efficiency / 查詢效率

We reduce candidate-query work by filtering active listings, budget, region, school-net year, and verified mappings before aggregating at estate level. Listing, mapping, regional estate, current credibility, MTR-distance, and operation-log indexes support the major read paths. The query design avoids loading all listings into the browser and avoids recalculating minimum prices in the client.

我們先按活躍房源、預算、地區、校網年度及已驗證映射縮小候選集合，再按屋苑聚合。房源、映射、地區屋苑、目前可信度、港鐵距離及操作記錄索引支援主要讀取路徑。這種查詢設計避免把所有房源載入瀏覽器，也避免由客戶端重新計算最低價格。

#### Scalability / 可擴展性

The normalized schema allows new admission years, school nets, listings, institutions, and operation events without duplicating estate records. Transactions make publication and confirmed generation atomic. The simulation task model records parameters and results in PostgreSQL, allowing the same data model to support a separate worker process. The permission model is enforced by API dependencies, so additional clients do not require a different security rule set.

正規化結構允許新增入學年度、校網、房源、院校及操作事件，而不需複製屋苑記錄。事務確保發布及確認生成具備原子性。模擬任務模型將參數及結果保存於 PostgreSQL，使相同資料模型可以支援獨立工作程序。權限由 API 依賴執行，因此新增客戶端不需要另一套安全規則。

#### Usability / 易用性

We use a map-first workspace with a primary work area, a content drawer, and an estate-detail drawer. Search results expose price, matching listings, MTR distance, and credibility in a compact form. The comparison view uses a two-estate matrix, consistent empty states, and aligned controls. Administrators receive separate entry points for estate management, user management, information review, simulation generation, and operation records. The interface supports bilingual labels.

我們採用以地圖為背景的工作區，包含主要工作區、內容抽屜及屋苑詳情抽屜。搜尋結果以簡潔形式展示價格、匹配房源、港鐵距離及可信度。比較頁使用兩間屋苑的矩陣、統一缺省值及對齊控制項。管理員可分別進入屋苑管理、用戶管理、資訊審核、模擬資料生成及操作記錄。介面支援中英文標籤。

## 7. Challenges and Lessons Learned / 挑戰及經驗

1. **Year-sensitive school-net matching.** We learned that a school-net number cannot be treated as a timeless label. We separated the school-net identity from admission-year versions and required the year, education stage, and verified mapping status in candidate queries.

   **按年度配對校網。** 我們了解到校網編號不能被視為永遠不變的標籤，因此將校網身份與入學年度版本分開，並在候選查詢中同時要求年度、教育階段及已驗證映射。

2. **Private feedback versus public credibility.** We separated parent feedback from administrator-published credibility so that an unreviewed opinion cannot change public ranking. The approval path writes the review decision and current credibility publication in one transaction.

   **私人回饋與公共可信度。** 我們將家長回饋與管理員發布的可信度分開，避免未審核意見改變公共排序。批准流程會在同一事務內寫入審核決定及目前可信度。

3. **Reproducible synthetic data.** We learned that synthetic data still needs realistic constraints, foreign keys, coordinate ranges, deterministic seeds, preview-before-publish behavior, and replacement boundaries to support a reliable demonstration.

   **可重複模擬資料。** 我們了解到模擬資料仍需要合理約束、外鍵、座標範圍、確定性種子、預覽後發布及替換邊界，才能支援可靠展示。

4. **Frontend state and backend truth.** We treated UI state as a presentation layer and kept authorization, validation, and business truth in the API. This approach made favorites, comparisons, credibility, and administrator controls more predictable.

   **前端狀態與後端真實狀態。** 我們將 UI 狀態視為展示層，把授權、驗證及業務真實狀態放在 API，令收藏、比較、可信度及管理員控制更穩定。

5. **Progressive delivery.** We kept the core business model stable while adding maps, MTR distance, bilingual labels, operation logs, and administration views. This reduced coupling between visual refinement and database correctness.

   **逐步交付。** 我們在保持核心業務模型穩定的前提下，逐步加入地圖、港鐵距離、雙語標籤、操作記錄及管理功能，減少視覺調整與資料庫正確性之間的耦合。

## 8. References / 參考資料

1. Hong Kong Education Bureau, [Primary One Admission School Net Information](https://www.edb.gov.hk/tc/edu-system/primary-secondary/spa-systems/primary-1-admission/school-lists/index.html) / 香港教育局，[小一入學學校網資料](https://www.edb.gov.hk/tc/edu-system/primary-secondary/spa-systems/primary-1-admission/school-lists/index.html)。
2. DATA.GOV.HK, [POA School Net Dataset](https://data.gov.hk/sc-data/dataset/hk-edb-itmospoa-poa-schoolnet-list) / DATA.GOV.HK，[POA 校網資料集](https://data.gov.hk/sc-data/dataset/hk-edb-itmospoa-poa-schoolnet-list)。
3. DATA.GOV.HK, [SSPA School Serving Net Dataset](https://data.gov.hk/sc-data/dataset/hk-edb-sspa-sspa-schservingnet) / DATA.GOV.HK，[SSPA 校網服務資料集](https://data.gov.hk/sc-data/dataset/hk-edb-sspa-sspa-schservingnet)。
4. Hong Kong Education Bureau, [Secondary School Places Allocation System](https://www.edb.gov.hk/sc/edu-system/primary-secondary/spa-systems/secondary-spa/general-info/) / 香港教育局，[中學學位分配辦法](https://www.edb.gov.hk/sc/edu-system/primary-secondary/spa-systems/secondary-spa/general-info/)。
5. University Grants Committee, [UGC-funded Universities](https://www.ugc.edu.hk/chs/ugc/faq/q105.html) / 大學教育資助委員會，[資助大學資料](https://www.ugc.edu.hk/chs/ugc/faq/q105.html)。
6. Leaflet, [Open-source JavaScript library for interactive maps](https://leafletjs.com/) / Leaflet，[互動地圖 JavaScript 函式庫](https://leafletjs.com/)。
7. School Net and Property Matcher project specifications and architecture decisions, prepared by the project team / 「學校網與屋苑配對系統」的專案規格及架構決策文件，由專案團隊整理。

## 9. Links to Deliverables / 交付物連結

- **Source code repository / 原始碼儲存庫:** [GitHub kiki05413/5003_gp_project](https://github.com/kiki05413/5003_gp_project)
- **Video demonstration / 示範影片:** [Working video](https://drive.google.com/file/d/1ffhszkyAChUHuIsWXFwYvi4XJvos6ZzB/view?usp=sharing)
