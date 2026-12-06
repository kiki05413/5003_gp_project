# Netwise: a School Net and Property Matcher

## 1. Group Information

| Group member| Student No.| Undergraduate major|
|---|---|---|
| AU YEUNG Chun Ki | 60213119 | Internet of Things |
| CHEUNG Chun man | 60846734 | Data Science and Big Data Technology |
| HU Qi | 60602703 | Management Science |
| NING Ke | 61118010 | Architecture |

## 2. Contribution Statement

We jointly defined the problem scope, user roles, permission model, data policy, and acceptance criteria. We designed a modular monolith consisting of a React web client, a FastAPI application API, and a PostgreSQL database.

We designed the relational schema, migration strategy, indexes, role-based authorization, school-net matching rules, credibility review workflow, simulation-data generator, map presentation, MTR distance calculation, and operation records.

We implemented authentication and registration, guest access, parent collections and comparison, candidate-estate search, estate details, credibility feedback and review, administrator estate and user management, simulation-data preview and publication, bilingual presentation, map-based estate and MTR presentation, and administrator operation records. We also created automated tests, performed acceptance checks, refined the interaction design, and prepared this report.

| Work area| Contribution| Member|
|---|---|---|
| Product definition and requirements| Problem framing, target users, permissions, scope, and acceptance criteria| AU YEUNG Chun Ki |
| Architecture, backend, and database| System architecture, API boundaries, FastAPI services, PostgreSQL migrations, matching queries, transactions, and audit records| CHEUNG Chun man |
| Frontend and interaction| React interface, map workspace, drawers, bilingual UI, and administrator pages| HU Qi |
| Testing and documentation| Automated tests, acceptance verification, diagrams, and written report| NING Ke |

## 3. Project Overview

#### Problem Statement

Parents often need to evaluate a property using several conditions at the same time: rent or purchase budget, region, admission year, education stage, school net, and listing attributes. These facts are usually distributed across different sources, which makes manual comparison slow and difficult to explain. A result may also be difficult to audit when the year of a school-net reference or the reason for a credibility rating is unclear.

We developed School Net and Property Matcher to provide an explainable first-stage shortlist of candidate estates. The system keeps reference information such as regions and school nets separate from changeable estate, listing, credibility, and user data. We use reproducible synthetic estate and listing data for the application while retaining public reference sources for school-net, education-institution, and geographic catalog information.

#### Application Goals

We aim to:

1. Let visitors search estates by budget, region, admission year, education stage, school net, listing type, and property conditions.
2. Return only active listings and verified estate-to-school-net mappings for the requested year.
3. Let parents register, save estates, compare exactly two saved estates, and submit a credibility opinion with a level and reason.
4. Let administrators generate, preview, edit, publish, and maintain structured synthetic estate data.
5. Separate private parent feedback from administrator-published estate credibility and preserve the publication history.
6. Show estate locations, MTR stations, and straight-line distances in the map workspace.

#### Target Users

| User| Main use| Permission boundary|
|---|---|---|
| Guest| Search, inspect estate details, and read published credibility| Read-only access|
| Parent| Save estates, compare two saved estates, and submit personal feedback| Can modify only personal collections and feedback|
| Administrator| Maintain data, generate estates, review feedback, publish credibility, and inspect operation records| Protected administrator endpoints and pages|

## 4. Technical Design

#### Architecture

We use a modular monolith rather than microservices. The React client handles interaction, page state, bilingual presentation, drawers, and map visualization. The FastAPI application is the only business write entry point: it authenticates users, applies authorization, validates requests, executes matching queries, and commits transactions. PostgreSQL stores reference data, synthetic business data, user-owned data, credibility history, simulation jobs, distances, and operation records.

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

#### Core Components

| Component| Responsibility|
|---|---|
| Application shell| Maintains the current session and exposes role-appropriate navigation|
| Reference catalog| Provides regions, admission years, school nets, and tertiary institutions|
| Candidate search| Joins listings, estates, school-net versions, verified mappings, MTR distance, and current credibility|
| Estate details| Presents address, listings, school-net evidence, credibility, coordinates, and education matching|
| Parent collection| Stores favorites and enforces exactly two estates for comparison|
| Credibility workflow| Stores parent feedback, administrator decisions, current publication, and historical revisions|
| Simulation generator| Produces deterministic estate data from validated parameters and a random seed, then commits confirmed results|
| Administration center| Maintains estates and users, reviews feedback, publishes credibility, and displays operation records|
| Geographic presentation| Shows estate and MTR markers, MTR lines, location context, and calculated straight-line distances|

#### Technology Stack

| Layer| Technology|
|---|---|
| Web client| React 18, TypeScript, Vite |
| Client data and map| TanStack Query, Leaflet, React Leaflet |
| API| Python, FastAPI, Pydantic, Uvicorn |
| Database access| Psycopg 3 with parameterized SQL and PostgreSQL transactions|
| Authentication| scrypt password hashing and HMAC-signed JWT|
| Database| PostgreSQL 16 |
| Quality assurance| pytest, Ruff, Vitest, Testing Library, TypeScript compiler, Vite build|
| Controlled deployment| Docker Compose and Nginx|

#### Security and Data Integrity

We enforce authorization at the API boundary, not only in the interface. Guests cannot write data; parents can access only their own feedback and collections; administrator endpoints require the administrator role. Foreign keys, unique constraints, check constraints, parameterized queries, transactions, and immutable credibility revisions protect consistency. Passwords are never stored as plaintext, and operation records exclude passwords and access tokens.

## 5. Database Design (Track 1)

#### Entity-Relationship Diagram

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

#### Entity-Attribute Diagrams and Table Structures

The following diagrams and data dictionaries are aligned with the PostgreSQL migrations currently used by Netwise. They document the attributes, keys, constraints, and purpose of each persisted table.

The appendix covers the 19 persisted tables represented by the current schema, including business data, reference catalogs, audit records, system metadata, and migration tracking.

### 1. `users`

![users](docs/database/er-diagrams/01-users.png)

| Field| Type| Key and constraints| Purpose|
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate key|
| `username` | VARCHAR(50) | NOT NULL UNIQUE | Login name, unique across the system|
| `display_name` | VARCHAR(100) | NOT NULL | Name shown in the interface|
| `password_hash` | TEXT | NOT NULL | Salted password hash; plaintext is never stored|
| `role` | VARCHAR(10) | CHECK PARENT/ADMIN | Persisted role: PARENT or ADMIN|
| `is_active` | BOOLEAN | NOT NULL DEFAULT true | Account can sign in only while true|
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time|
| `updated_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Last update time|

### 2. `regions`

![regions](docs/database/er-diagrams/02-regions.png)

| Field| Type| Key and constraints| Purpose|
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key|
| `code` | VARCHAR(20) | NOT NULL UNIQUE | Stable region code used across releases|
| `name_zh` | VARCHAR(100) | NOT NULL | Chinese display name|
| `name_en` | VARCHAR(100) | NOT NULL | English display name|
| `sort_order` | INTEGER | NOT NULL DEFAULT 0 | Ordering weight in the interface|
| `source_name` | TEXT | NOT NULL | Provenance label of the reference data|
| `source_url` | TEXT | NULL | Link to the source|
| `is_active` | BOOLEAN | NOT NULL DEFAULT true | Disabled regions are hidden from search|
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time|

### 3. `districts`

![districts](docs/database/er-diagrams/03-districts.png)

| Field| Type| Key and constraints| Purpose|
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key|
| `region_id` | BIGINT | NOT NULL FK→regions | Region the district belongs to|
| `code` | VARCHAR(30) | NOT NULL UNIQUE | Stable district code|
| `name_zh` | VARCHAR(100) | NOT NULL | Chinese display name|
| `name_en` | VARCHAR(100) | NOT NULL | English display name|
| `sort_order` | INTEGER | NOT NULL DEFAULT 0 | Ordering weight in the interface|
| `source_name` | TEXT | NOT NULL | Provenance label|
| `source_url` | TEXT | NULL | Link to the source|
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time|

### 4. `school_nets`

![school_nets](docs/database/er-diagrams/04-school-nets.png)

| Field| Type| Key and constraints| Purpose|
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key|
| `net_code` | VARCHAR(20) | NOT NULL UNIQUE | Education Bureau school-net number|
| `education_stage` | VARCHAR(20) | CHECK PRIMARY/SECONDARY | PRIMARY or SECONDARY|
| `name_zh` | VARCHAR(100) | NOT NULL | Chinese name of the school net|
| `name_en` | VARCHAR(150) | NULL | English name of the school net|
| `source_name` | TEXT | NOT NULL | EDB or DATA.GOV.HK|
| `source_url` | TEXT | NULL | Link to the source|
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time|

### 5. `school_net_versions`

![school_net_versions](docs/database/er-diagrams/05-school-net-versions.png)

| Field| Type| Key and constraints| Purpose|
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key|
| `school_net_id` | BIGINT | NOT NULL FK→school_nets | Owning school net|
| `admission_year` | INTEGER | NOT NULL CHECK 2020–2100 | Admission year of this version|
| `coverage_summary` | TEXT | NOT NULL | Streets and estates covered by the version|
| `source_name` | TEXT | NOT NULL | Source of this yearly version|
| `source_url` | TEXT | NULL | Link to the source|
| `published_at` | DATE | NULL | Official publication date|
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time|

### 6. `estates`

![estates](docs/database/er-diagrams/06-estates.png)

| Field| Type| Key and constraints| Purpose|
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key|
| `region_id` | BIGINT | NOT NULL FK→regions | Region the estate belongs to (required)|
| `district_id` | BIGINT | NULL FK→districts | Optional finer-grained district|
| `name_zh` | VARCHAR(150) | NOT NULL; UNIQUE with `region_id` | Chinese estate name|
| `name_en` | VARCHAR(150) | NULL | English estate name|
| `address_text` | TEXT | NULL | Free-text address|
| `latitude` | NUMERIC(9,6) | CHECK -90..90 | Latitude used for the map pin|
| `longitude` | NUMERIC(9,6) | CHECK -180..180 | Longitude used for the map pin|
| `source_name` | TEXT | DEFAULT ADMIN_GENERATED | Origin of the record, e.g. ADMIN_GENERATED|
| `is_simulated` | BOOLEAN | NOT NULL DEFAULT true | True when the simulator produced the row|
| `is_active` | BOOLEAN | NOT NULL DEFAULT true | Soft delete: saved estates are deactivated, not removed|
| `coordinate_source_name` | TEXT | NULL | Provenance of the coordinate|
| `coordinate_source_url` | TEXT | NULL | Link to the coordinate source|
| `coordinate_version` | INTEGER | NOT NULL DEFAULT 1 | Version of the coordinate, recorded for distance provenance|
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time|
| `updated_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Last update time|

The table also enforces `UNIQUE (region_id, name_zh)` so that an estate name can recur in different regions but not within the same region.

### 7. `property_listings`

![property_listings](docs/database/er-diagrams/07-property-listings.png)

| Field| Type| Key and constraints| Purpose|
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key|
| `estate_id` | BIGINT | NOT NULL FK→estates CASCADE | Estate that owns the listing|
| `listing_type` | VARCHAR(10) | CHECK RENT/SALE | RENT or SALE|
| `price_hkd` | INTEGER | NOT NULL CHECK >0 | Monthly rent or sale price in HKD|
| `saleable_area_sqft` | INTEGER | CHECK >0 | Saleable area in square feet|
| `bedrooms` | SMALLINT | CHECK 0–10 | Number of bedrooms|
| `building_age` | INTEGER | CHECK 0–150 | Building age in years|
| `status` | VARCHAR(12) | DEFAULT ACTIVE, CHECK ACTIVE/INACTIVE | Only ACTIVE listings are searchable|
| `is_simulated` | BOOLEAN | NOT NULL DEFAULT true | True when generated by the simulator|
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time|
| `updated_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Last update time|

### 8. `estate_school_net_mappings`

![estate_school_net_mappings](docs/database/er-diagrams/08-estate-school-net-mappings.png)

| Field| Type| Key and constraints| Purpose|
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key|
| `estate_id` | BIGINT | NOT NULL FK→estates CASCADE | Estate being mapped|
| `school_net_version_id` | BIGINT | NOT NULL FK→school_net_versions CASCADE | Yearly school-net version the mapping refers to|
| `mapping_status` | VARCHAR(15) | CHECK VERIFIED/UNVERIFIED/REJECTED | Only VERIFIED mappings enter search|
| `scope_note` | TEXT | NULL | Which blocks or streets the mapping covers|
| `verification_reason` | TEXT | NULL | Evidence recorded by the reviewer|
| `created_by_user_id` | BIGINT | NULL FK→users | Administrator who entered the mapping|
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time|
| `updated_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Last update time|

The table enforces `UNIQUE (estate_id, school_net_version_id)` to prevent duplicate mappings for the same estate and school-net year.

### 9. `favorites`

![favorites](docs/database/er-diagrams/09-favorites.png)

| Field| Type| Key and constraints| Purpose|
|---|---|---|---|
| `user_id` | BIGINT | PK FK→users CASCADE | Parent who saved the estate|
| `estate_id` | BIGINT | PK FK→estates CASCADE | Estate that was saved|
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | When the favourite was added|

### 10. `credibility_feedbacks`

![credibility_feedbacks](docs/database/er-diagrams/10-credibility-feedbacks.png)

| Field| Type| Key and constraints| Purpose|
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key|
| `parent_id` | BIGINT | NOT NULL FK→users | Parent who submitted the feedback|
| `estate_id` | BIGINT | NOT NULL FK→estates | Estate being rated|
| `level` | VARCHAR(10) | CHECK HIGH/MEDIUM/LOW | HIGH, MEDIUM or LOW|
| `reason` | TEXT | NOT NULL CHECK 3–1000 characters | Justification, 3-1000 characters |
| `status` | VARCHAR(12) | DEFAULT PENDING, CHECK four states| Review state; editing resets it to PENDING|
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time|
| `updated_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Last update time|

### 11. `credibility_revisions`

![credibility_revisions](docs/database/er-diagrams/11-credibility-revisions.png)

| Field| Type| Key and constraints| Purpose|
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key|
| `estate_id` | BIGINT | NOT NULL FK→estates | Estate whose credibility is published|
| `level` | VARCHAR(10) | CHECK HIGH/MEDIUM/LOW | Published credibility level|
| `reason` | TEXT | NOT NULL | Published justification|
| `published_by_user_id` | BIGINT | NOT NULL FK→users | Administrator who published it|
| `is_current` | BOOLEAN | NOT NULL DEFAULT true | Exactly one revision per estate is current|
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time|

### 12. `education_institutions`

![education_institutions](docs/database/er-diagrams/12-education-institutions.png)

| Field| Type| Key and constraints| Purpose|
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key|
| `name_zh` | VARCHAR(150) | NOT NULL UNIQUE | Chinese name of the institution|
| `education_stage` | VARCHAR(20) | CHECK PRIMARY/SECONDARY/TERTIARY | PRIMARY, SECONDARY or TERTIARY|
| `is_simulated` | BOOLEAN | NOT NULL DEFAULT true | True when the row is simulated|
| `name_en` | VARCHAR(150) | NULL | English name of the institution|
| `source_name` | TEXT | NULL | Provenance label|
| `source_url` | TEXT | NULL | Link to the source|
| `academic_year` | INTEGER | NULL | Academic year the record describes|
| `latitude` | NUMERIC(9,6) | CHECK -90..90 | Latitude; used for tertiary distance search|
| `longitude` | NUMERIC(9,6) | CHECK -180..180 | Longitude|
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time|

### 13. `estate_education_institutions`

![estate_education_institutions](docs/database/er-diagrams/13-estate-education-institutions.png)

| Field| Type| Key and constraints| Purpose|
|---|---|---|---|
| `estate_id` | BIGINT | PK FK→estates CASCADE | Estate side of the pair|
| `institution_id` | BIGINT | PK FK→education_institutions | Institution side of the pair|

### 14. `mtr_stations`

![mtr_stations](docs/database/er-diagrams/14-mtr-stations.png)

| Field| Type| Key and constraints| Purpose|
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key|
| `code` | VARCHAR(30) | NOT NULL UNIQUE | Three-letter station code such as CEN|
| `name_zh` | VARCHAR(100) | NOT NULL | Chinese station name|
| `name_en` | VARCHAR(100) | NOT NULL | English station name|
| `latitude` | NUMERIC(9,6) | NOT NULL CHECK -90..90 | Latitude of the station|
| `longitude` | NUMERIC(9,6) | NOT NULL CHECK -180..180 | Longitude of the station|
| `coordinate_version` | INTEGER | NOT NULL DEFAULT 1 | Version of the coordinate used in distance rows|
| `line_name` | VARCHAR(200) | NOT NULL | Line names joined by a slash (denormalised)|
| `source_name` | TEXT | NOT NULL | Provenance label|
| `source_url` | TEXT | NULL | Link to the source|
| `is_active` | BOOLEAN | NOT NULL DEFAULT true | Disabled stations are ignored in search|
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time|

### 15. `estate_mtr_distances`

![estate_mtr_distances](docs/database/er-diagrams/15-estate-mtr-distances.png)

| Field| Type| Key and constraints| Purpose|
|---|---|---|---|
| `estate_id` | BIGINT | PK FK→estates CASCADE | Estate side of the pair|
| `station_id` | BIGINT | PK FK→mtr_stations | Station side of the pair|
| `distance_m` | INTEGER | NOT NULL CHECK >=0 | Straight-line distance in metres|
| `method` | VARCHAR(40) | CHECK =HAVERSINE_STRAIGHT_LINE | Always HAVERSINE_STRAIGHT_LINE|
| `estate_coordinate_version` | INTEGER | NOT NULL | Estate coordinate version at calculation time|
| `station_coordinate_version` | INTEGER | NOT NULL | Station coordinate version at calculation time|
| `calculated_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | When the distance was computed|

### 16. `simulation_jobs`

![simulation_jobs](docs/database/er-diagrams/16-simulation-jobs.png)

| Field| Type| Key and constraints| Purpose|
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key|
| `requested_by_user_id` | BIGINT | NOT NULL FK→users | Administrator who started the job|
| `region_id` | BIGINT | NOT NULL FK→regions | Region being regenerated|
| `school_net_version_id` | BIGINT | NOT NULL FK→school_net_versions | School-net version being regenerated|
| `parameters` | JSONB | NOT NULL | Parameter snapshot of the run|
| `random_seed` | BIGINT | NOT NULL | Seed that makes the run reproducible|
| `replacement_scope` | VARCHAR(40) | CHECK two values| REGION_AND_SCHOOL_NET or MIXED_REGION_AND_SCHOOL_NET|
| `status` | VARCHAR(12) | CHECK RUNNING/SUCCEEDED/FAILED | RUNNING, SUCCEEDED or FAILED|
| `estate_count` | INTEGER | NOT NULL DEFAULT 0 | Estates produced or kept by the run|
| `listing_count` | INTEGER | NOT NULL DEFAULT 0 | Listings produced by the run|
| `error_message` | TEXT | NULL | Failure summary when the job fails|
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time|
| `completed_at` | TIMESTAMPTZ | NULL | When the job finished|

### 17. `operation_logs`

![operation_logs](docs/database/er-diagrams/17-operation-logs.png)

| Field| Type| Key and constraints| Purpose|
|---|---|---|---|
| `id` | BIGSERIAL | PK | Surrogate primary key|
| `actor_user_id` | BIGINT | NOT NULL FK→users | Administrator who performed the action|
| `action` | VARCHAR(80) | NOT NULL | Action code such as ESTATE_UPDATE|
| `resource_type` | VARCHAR(40) | NOT NULL | Polymorphic resource type, no foreign key|
| `resource_id` | BIGINT | NULL | Polymorphic resource id, no foreign key|
| `details` | JSONB | NOT NULL DEFAULT '{}' | Before-and-after snapshot of the change|
| `created_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Row creation time|

### 18. `system_metadata`

![system_metadata](docs/database/er-diagrams/18-system-metadata.png)

| Field| Type| Key and constraints| Purpose|
|---|---|---|---|
| `metadata_key` | VARCHAR(100) | PK | Configuration key|
| `metadata_value` | TEXT | NOT NULL | Configuration value|
| `updated_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | Last update time|

### 19. `schema_migrations`

![schema_migrations](docs/database/er-diagrams/19-schema-migrations.png)

| Field| Type| Key and constraints| Purpose|
|---|---|---|---|
| `version` | VARCHAR(255) | PK | Migration script that has been applied|
| `applied_at` | TIMESTAMPTZ | NOT NULL DEFAULT now() | When it was applied|

#### Schema Design

We separate reference entities, synthetic business entities, user-owned entities, and historical entities. `school_nets` stores the stable identity of a school net, while `school_net_versions` stores admission-year-specific data. `estate_school_net_mappings` represents the many-to-many relationship between estates and yearly school-net versions and controls whether a mapping is verified. `property_listings` is separated from `estates` so that one estate can have multiple rental and sale listings.

We separate `credibility_feedbacks` from `credibility_revisions`. A parent opinion is private and enters a review state; an administrator publication is the public estate-level value. `operation_logs` records who performed an action, the resource affected, structured details, and the event time.

#### Normalization

The core business schema follows third normal form. Region names, school-net names, estate data, listing data, and user data are stored once and referenced by keys. Versioned school-net facts are separated from school-net identity. Many-to-many relationships use junction tables. Repeated public credibility values are represented by historical revisions rather than duplicated columns on the estate table. JSONB is used only for variable audit details; the actor, action, resource, and timestamp remain structured columns.

#### Constraints and Indexes

| Requirement| Design|
|---|---|
| Unique favorite| Composite primary key on `(user_id, estate_id)`|
| Unique school-net year| Unique constraint on `(school_net_id, admission_year)`|
| One current credibility per estate| Partial unique index on current revisions|
| Candidate search| Indexes on listing type|
| Nearest MTR station| Index on `(estate_id, distance_m)`|
| Data validation| Checks for role, listing type, positive price, room and age ranges, credibility levels, and coordinate ranges|
| Audit retrieval| Indexes on operation time and actor plus operation time|

#### Sample Queries

We use an aggregate query that filters active listings, budget, region, school-net year, education stage, and verified mappings before grouping results by estate. We also use a time-ordered query for administrator operation records.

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

## 6. Evaluation and Results

#### Evaluation Setup

We evaluated the system with reproducible synthetic estates and listings, reference catalog data, authenticated role flows, database migrations, and the complete search-to-review workflow. We used backend static analysis and tests, frontend component tests, TypeScript compilation, and a production build as repeatable verification gates.

#### Automated Results

| Check| Result|
|---|---|
| Backend Ruff| Passed|
| Backend pytest| 17 tests passed|
| Frontend Vitest| 6 tests passed|
| TypeScript and Vite production build| Passed|
| Database migration asset checks| Passed|
| Role and permission checks| Covered by backend tests and API design|

#### Query Efficiency

We reduce candidate-query work by filtering active listings, budget, region, school-net year, and verified mappings before aggregating at estate level. Listing, mapping, regional estate, current credibility, MTR-distance, and operation-log indexes support the major read paths. The query design avoids loading all listings into the browser and avoids recalculating minimum prices in the client.

#### Scalability

The normalized schema allows new admission years, school nets, listings, institutions, and operation events without duplicating estate records. Transactions make publication and confirmed generation atomic. The simulation task model records parameters and results in PostgreSQL, allowing the same data model to support a separate worker process. The permission model is enforced by API dependencies, so additional clients do not require a different security rule set.

#### Usability

We use a map-first workspace with a primary work area, a content drawer, and an estate-detail drawer. Search results expose price, matching listings, MTR distance, and credibility in a compact form. The comparison view uses a two-estate matrix, consistent empty states, and aligned controls. Administrators receive separate entry points for estate management, user management, information review, simulation generation, and operation records. The interface supports bilingual labels.

## 7. Challenges and Lessons Learned

1. **Year-sensitive school-net matching.** We learned that a school-net number cannot be treated as a timeless label. We separated the school-net identity from admission-year versions and required the year, education stage, and verified mapping status in candidate queries.


2. **Private feedback versus public credibility.** We separated parent feedback from administrator-published credibility so that an unreviewed opinion cannot change public ranking. The approval path writes the review decision and current credibility publication in one transaction.


3. **Reproducible synthetic data.** We learned that synthetic data still needs realistic constraints, foreign keys, coordinate ranges, deterministic seeds, preview-before-publish behavior, and replacement boundaries to support a reliable demonstration.


4. **Frontend state and backend truth.** We treated UI state as a presentation layer and kept authorization, validation, and business truth in the API. This approach made favorites, comparisons, credibility, and administrator controls more predictable.


5. **Progressive delivery.** We kept the core business model stable while adding maps, MTR distance, bilingual labels, operation logs, and administration views. This reduced coupling between visual refinement and database correctness.


## 8. References

1. Hong Kong Education Bureau, [Primary One Admission School Net Information](https://www.edb.gov.hk/tc/edu-system/primary-secondary/spa-systems/primary-1-admission/school-lists/index.html)
2. DATA.GOV.HK, [POA School Net Dataset](https://data.gov.hk/sc-data/dataset/hk-edb-itmospoa-poa-schoolnet-list)
3. DATA.GOV.HK, [SSPA School Serving Net Dataset](https://data.gov.hk/sc-data/dataset/hk-edb-sspa-sspa-schservingnet)
4. Hong Kong Education Bureau, [Secondary School Places Allocation System](https://www.edb.gov.hk/sc/edu-system/primary-secondary/spa-systems/secondary-spa/general-info/)
5. University Grants Committee, [UGC-funded Universities](https://www.ugc.edu.hk/chs/ugc/faq/q105.html)
6. Leaflet, [Open-source JavaScript library for interactive maps](https://leafletjs.com/)
7. School Net and Property Matcher project specifications and architecture decisions, prepared by the project team.

## 9. Links to Deliverables

- **Source code repository:** [GitHub repository](https://github.com/kiki05413/5003_gp_project) (https://github.com/kiki05413/5003_gp_project)
- **Video demonstration:** [Working video](https://drive.google.com/file/d/1Ehz9pbungd5znh2YQncmL-X_5nAO74g9/view?usp=sharing) (https://drive.google.com/file/d/1Ehz9pbungd5znh2YQncmL-X_5nAO74g9/view?usp=sharing)

