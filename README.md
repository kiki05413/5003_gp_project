# Netwise: a School Net and Property Matcher / Netwise: 學校網與屋苑配對系統

Netwise is a role-aware web application that helps families explore candidate residential estates against budget, location, admission year, school-net, education-stage, listing, and transport criteria. We combine a React client, a FastAPI service, and PostgreSQL persistence in a modular monolith suitable for local and private-network use.

Netwise 是一個具備角色權限的網頁應用程式，協助家庭按預算、地區、入學年度、校網、教育階段、房源及交通條件搜尋候選屋苑。我們以 React 客戶端、FastAPI 服務及 PostgreSQL 資料庫組成模組化單體架構，支援本地及私人網絡使用。

## Contents / 內容

- [Project capabilities / 專案能力](#project-capabilities--專案能力)
- [Architecture / 架構](#architecture--架構)
- [Repository structure / 專案結構](#repository-structure--專案結構)
- [Dependencies / 依賴](#dependencies--依賴)
- [Configuration / 設定](#configuration--設定)
- [Run locally / 本地執行](#run-locally--本地執行)
- [Quality checks / 品質檢查](#quality-checks--品質檢查)
- [API and documentation / API 及文件](#api-and-documentation--api-及文件)
- [Data and privacy / 資料及私隱](#data-and-privacy--資料及私隱)

## Project capabilities / 專案能力

- Search candidate estates by budget, region, admission year, education stage, school net, listing type, and property conditions / 按預算、地區、入學年度、教育階段、校網、租買類型及物業條件搜尋候選屋苑。
- Display estate details, listings, school-net mappings, education matching, credibility, MTR stations, and straight-line distances / 顯示屋苑詳情、房源、校網映射、教育配對、可信度、港鐵站點及直線距離。
- Support guest browsing, parent registration, favorites, two-estate comparison, and parent credibility feedback / 支援訪客瀏覽、家長註冊、收藏、兩間屋苑比較及可信度回饋。
- Provide administrator estate management, user management, credibility review, simulation-data generation, publication, and operation logs / 提供管理員屋苑管理、用戶管理、可信度審核、模擬資料生成、發布及操作記錄。
- Provide bilingual interface labels and reference catalogs for regions, school nets, admission years, education institutions, and MTR stations / 提供雙語介面，以及地區、校網、入學年度、教育機構及港鐵站參考目錄。

## Architecture / 架構

The browser client communicates with the FastAPI application through `/api/v1`. The API owns authentication, authorization, validation, matching queries, transaction boundaries, and audit records. PostgreSQL stores reference catalogs, estate and listing records, school-net versions, favorites, feedback, credibility revisions, simulation jobs, MTR distances, and operation logs.

瀏覽器客戶端透過 `/api/v1` 與 FastAPI 應用程式通訊。API 負責認證、授權、驗證、配對查詢、事務邊界及審計記錄。PostgreSQL 保存參考目錄、屋苑及房源、校網版本、收藏、回饋、可信度修訂、模擬任務、港鐵距離及操作記錄。

```mermaid
flowchart LR
    User[Guest / Parent / Administrator]
    Client[React + TypeScript + Vite]
    API[FastAPI + Pydantic]
    DB[(PostgreSQL)]
    Maps[Leaflet map tiles]
    User --> Client
    Client --> API
    Client -.-> Maps
    API --> DB
```

## Repository structure / 專案結構

```text
school-net-property-matcher/
├── backend/
│   ├── app/
│   │   ├── api/                 # Versioned HTTP routes and dependencies
│   │   ├── audit.py             # Administrator operation records
│   │   ├── bootstrap.py         # Initial administrator bootstrap
│   │   ├── config.py            # Environment-backed settings
│   │   ├── db.py                # PostgreSQL connection helpers
│   │   ├── geo.py               # Geographic and distance utilities
│   │   ├── localization.py      # API language messages
│   │   ├── security.py          # Password and token handling
│   │   └── simulation.py        # Simulation generation logic
│   ├── migrations/              # Ordered PostgreSQL schema migrations
│   ├── seeds/                   # Reference catalog seed data
│   ├── scripts/migrate.py       # Migration and seed runner
│   ├── tests/                   # Backend unit and integration tests
│   ├── pyproject.toml           # Python package and tool configuration
│   └── .env.example             # Backend configuration template
├── frontend/
│   ├── src/
│   │   ├── App.tsx              # Application shell and routing state
│   │   ├── SearchPanel.tsx      # Candidate search interface
│   │   ├── EstateDrawer.tsx     # Estate detail and map context
│   │   ├── AdminPanel.tsx       # Administrator workspace
│   │   ├── ParentPanel.tsx      # Parent favorites and comparison
│   │   ├── GeoMap.tsx           # Map and MTR visualization
│   │   ├── api/client.ts        # Typed API client
│   │   ├── shared/              # Reusable controls and status components
│   │   └── *.css                # Design system and feature styles
│   ├── package.json             # Node scripts and dependencies
│   ├── pnpm-lock.yaml           # Reproducible frontend dependency lockfile
│   └── .env.example             # Frontend configuration template
├── docs/                        # Architecture, decisions, planning, and database diagrams
│   └── database/er-diagrams/    # Per-table entity-attribute diagrams used by the report
├── tools/demo-db.sh             # Manual Homebrew PostgreSQL control on macOS
├── Netwise-report.md            # Formal English written report
├── Netwise-report-bilingual.md  # Bilingual written report
└── README.md                    # Project documentation
```

## Dependencies / 依賴

| Layer / 層次 | Requirement / 要求 |
|---|---|
| Runtime / 執行環境 | Python 3.11 or later / Python 3.11 或以上 |
| Database / 資料庫 | PostgreSQL 16 or compatible PostgreSQL server / PostgreSQL 16 或相容伺服器 |
| Frontend runtime / 前端執行環境 | Node.js 20 or later / Node.js 20 或以上 |
| Frontend package manager / 前端套件管理器 | pnpm 9 or a compatible Corepack-managed pnpm version / pnpm 9 或相容的 Corepack pnpm 版本 |
| Backend framework / 後端框架 | FastAPI, Pydantic Settings, Psycopg 3, Uvicorn |
| Frontend framework / 前端框架 | React 18, TypeScript, Vite, TanStack Query, Leaflet, React Leaflet |
| Test tooling / 測試工具 | pytest, pytest-cov, Ruff, Vitest, Testing Library, TypeScript compiler |

The backend dependencies and development tools are declared in `backend/pyproject.toml`. The frontend dependencies and scripts are declared in `frontend/package.json`; `frontend/pnpm-lock.yaml` records the resolved versions.

後端依賴及開發工具定義於 `backend/pyproject.toml`。前端依賴及腳本定義於 `frontend/package.json`，`frontend/pnpm-lock.yaml` 保存已解析的版本。

## Configuration / 設定

### Backend environment / 後端環境

Create `backend/.env` from `backend/.env.example` and set values appropriate for the target machine. At minimum, configure a reachable PostgreSQL database, a non-placeholder JWT secret, and an administrator password.

由 `backend/.env.example` 建立 `backend/.env`，再按目標電腦設定值。至少需要設定可連接的 PostgreSQL 資料庫、非佔位符的 JWT 密鑰及管理員密碼。

```dotenv
DATABASE_URL=postgresql://postgres:password@127.0.0.1:5432/school_net_matcher
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRE_MINUTES=480
ADMIN_USERNAME=admin
ADMIN_DISPLAY_NAME=Netwise Administrator
ADMIN_PASSWORD=replace-before-sharing
CORS_ORIGINS=http://127.0.0.1:5173
APP_ENV=development
```

For a local PostgreSQL installation that uses the current operating-system user and a Unix socket, `DATABASE_URL=postgresql:///school_net_matcher` is also supported. Do not commit `backend/.env` or share its secrets.

如果本地 PostgreSQL 使用目前作業系統使用者及 Unix socket，也可使用 `DATABASE_URL=postgresql:///school_net_matcher`。請勿提交 `backend/.env` 或分享其中的密鑰。

### Frontend environment / 前端環境

Create `frontend/.env` from `frontend/.env.example`. The URL must point to the API origin and include the `/api/v1` prefix.

由 `frontend/.env.example` 建立 `frontend/.env`。網址必須指向 API 來源，並包含 `/api/v1` 前綴。

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

## Run locally / 本地執行

### 1. Prepare PostgreSQL / 準備 PostgreSQL

Create a database named `school_net_matcher`, then ensure the PostgreSQL server is running before applying migrations. On macOS with Homebrew PostgreSQL 16, the repository includes a manual controller:

建立名為 `school_net_matcher` 的資料庫，並在執行遷移前確保 PostgreSQL 伺服器已啟動。在 macOS 使用 Homebrew PostgreSQL 16 時，專案提供手動控制腳本：

```bash
./tools/demo-db.sh start
createdb school_net_matcher
```

The controller does not register PostgreSQL as an automatic background service. On other operating systems, start PostgreSQL with the platform’s own service or server command.

此控制腳本不會將 PostgreSQL 註冊為自動背景服務。其他作業系統請使用該平台的服務或伺服器指令啟動 PostgreSQL。

### 2. Install and migrate the backend / 安裝並遷移後端

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -e ".[dev]"
cp .env.example .env
python -m scripts.migrate
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

On Windows PowerShell, replace activation and copy commands with:

在 Windows PowerShell，請將啟用及複製指令替換為：

```powershell
\.venv\Scripts\Activate.ps1
Copy-Item .env.example .env
```

The migration runner applies ordered files in `backend/migrations/`, loads SQL seeds in `backend/seeds/`, and creates the configured administrator account. It is safe to run after the database has already been migrated; previously applied migration versions are skipped.

遷移程式會按順序套用 `backend/migrations/` 的檔案、載入 `backend/seeds/` 的 SQL 種子，並建立已設定的管理員帳號。資料庫已完成遷移後可以再次執行；已套用的遷移版本會被跳過。

### 3. Install and start the frontend / 安裝並啟動前端

Open a second terminal:

開啟另一個終端機：

```bash
cd frontend
corepack enable
pnpm install
cp .env.example .env
pnpm dev --host 0.0.0.0
```

The frontend development server normally listens on `http://127.0.0.1:5173`. The API listens on `http://127.0.0.1:8000`; its interactive documentation is available at `/docs`.

前端開發伺服器通常監聽 `http://127.0.0.1:5173`。API 監聽 `http://127.0.0.1:8000`，互動式文件位於 `/docs`。

### 4. Stop local processes / 停止本地程序

Stop each foreground process with `Ctrl+C`. If the manual macOS database controller was used, stop PostgreSQL after the application processes have exited:

使用 `Ctrl+C` 停止各個前景程序。如果使用了 macOS 手動資料庫控制腳本，請在應用程式程序停止後停止 PostgreSQL：

```bash
./tools/demo-db.sh stop
```

## Quality checks / 品質檢查

Run backend checks from `backend/`:

在 `backend/` 執行後端檢查：

```bash
source .venv/bin/activate
ruff check app tests
pytest
```

Run frontend checks from `frontend/`:

在 `frontend/` 執行前端檢查：

```bash
pnpm test
pnpm build
```

The build command runs TypeScript compilation before producing the Vite production bundle.

建置指令會先執行 TypeScript 編譯，再產生 Vite 生產套件。

## API and documentation / API 及文件

The API is versioned under `/api/v1` and is grouped by responsibility:

API 以 `/api/v1` 作為版本前綴，並按職責分組：

| Area / 範圍 | Representative endpoints / 代表端點 |
|---|---|
| System / 系統 | `GET /health` |
| Authentication / 認證 | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Catalog and search / 目錄及搜尋 | `GET /candidates`, `GET /estates/{estate_id}`, `GET /regions`, `GET /school-nets` |
| Geographic data / 地理資料 | `GET /mtr-stations`, `GET /estates/{estate_id}/mtr-distances` |
| Parent workspace / 家長工作區 | `GET /me/favorites`, `POST /me/favorites/{estate_id}`, `GET /me/compare`, `PUT /me/estates/{estate_id}/credibility-feedback` |
| Administration / 管理 | `/admin/estates`, `/admin/users`, `/admin/credibility-feedbacks`, `/admin/simulation/*`, `/admin/operation-logs` |

When the backend is running, FastAPI exposes an OpenAPI document and interactive Swagger UI at `http://127.0.0.1:8000/docs`.

後端啟動後，FastAPI 會在 `http://127.0.0.1:8000/docs` 提供 OpenAPI 文件及互動式 Swagger UI。

## Data and privacy / 資料及私隱

Estate and listing records are application data generated for the project. School-net, education-institution, and geographic catalogs are maintained as reference data. Access to parent collections and feedback is restricted by the authenticated user identity; administrator actions are protected by role checks and recorded in operation logs.

屋苑及房源記錄是專案應用資料。校網、教育機構及地理目錄作為參考資料維護。家長收藏及回饋按已認證使用者身份限制存取；管理員操作受角色檢查保護，並記錄於操作記錄。

Do not commit credentials, tokens, private database URLs, or populated `.env` files. Replace all example secrets before sharing a running instance with another person.

請勿提交認證資料、令牌、私人資料庫網址或已填入內容的 `.env` 檔案。與他人分享執行中的系統前，請替換所有示例密鑰。

## Related document / 相關文件

The formal written report is available at [Netwise-report.md](Netwise-report.md).

正式書面報告位於 [Netwise-report.md](Netwise-report.md)。

The bilingual report is available at [Netwise-report-bilingual.md](Netwise-report-bilingual.md).

雙語報告位於 [Netwise-report-bilingual.md](Netwise-report-bilingual.md)。

The screencast script is available at [Netwise-video-script.md](Netwise-video-script.md).

錄屏腳本位於 [Netwise-video-script.md](Netwise-video-script.md)。

Per-table entity-attribute diagrams are stored in `docs/database/er-diagrams/` and are incorporated into the report’s database-design section.

各資料表的實體—屬性圖存放於 `docs/database/er-diagrams/`，並已納入報告的資料庫設計部分。
