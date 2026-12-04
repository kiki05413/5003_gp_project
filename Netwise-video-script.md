# Netwise Video Demonstration Script / Netwise 示範影片腳本

## Recording target / 錄製目標

**Recommended duration:** approximately 6 minutes 45 seconds, within the required 5–8 minute range.

**建議時長：** 約 6 分 45 秒，符合 5–8 分鐘要求。

The screencast should demonstrate four assessment points in one continuous user journey: the user interface, query execution, data flow, and backend operations. The narration is written in English first and Traditional Chinese second so that the recording can be delivered bilingually or edited into two language tracks.

錄屏應在一條連貫的使用者流程中展示四項評核重點：使用者介面、查詢執行、資料流及後端操作。以下台詞以英文在前、繁體中文在後，方便錄製雙語版本或剪輯成兩條語音軌。

## Before recording / 錄製前準備

1. Start the API, database, and web client before recording. Confirm that the landing page, map, and candidate data are visible.
   
   錄影前啟動 API、資料庫及網頁客戶端，確認首頁、地圖及候選資料均可正常顯示。

2. Prepare one parent account and one administrator account. Keep passwords and private environment variables outside the recording.
   
   準備一個家長帳號及一個管理員帳號；密碼及私人環境變數不要在錄屏中展示。

3. Use a prepared dataset containing several estates, rental and sale listings, school-net mappings, education institutions, credibility values, and MTR stations.
   
   使用已準備的資料集，當中包含多個屋苑、租盤及售盤、校網映射、教育機構、可信度及港鐵站點。

4. Keep the browser at a readable zoom level and use the same language throughout each take.
   
   將瀏覽器保持在易讀的縮放比例，每一段錄製保持使用同一語言。

## Timed storyboard / 時間分鏡

| Time / 時間 | Segment / 段落 | Required evidence / 展示重點 |
|---|---|---|
| 0:00–0:25 | Opening / 開場 | Product purpose and target users / 產品目的及目標使用者 |
| 0:25–1:15 | Interface / 介面 | Map-first workspace, drawers, language control / 地圖工作區、抽屜及語言控制 |
| 1:15–2:20 | Query / 查詢 | Filters, query execution, candidate results / 篩選、查詢執行及候選結果 |
| 2:20–3:05 | Estate and map / 屋苑及地圖 | Details, credibility, MTR and education matching / 詳情、可信度、港鐵及教育配對 |
| 3:05–4:05 | Parent flow / 家長流程 | Login, favorite, comparison, feedback / 登入、收藏、比較及回饋 |
| 4:05–5:30 | Administrator flow / 管理員流程 | Generation, preview, editing, publication, review / 生成、預覽、編輯、發布及審核 |
| 5:30–6:20 | Data flow and backend / 資料流及後端 | API request, persistence, operation records / API 請求、資料保存及操作記錄 |
| 6:20–6:45 | Closing / 結尾 | Value summary and deliverable transition / 價值總結及交付收束 |

## Detailed script / 詳細腳本

### 0:00–0:25 — Opening / 開場

**On screen / 畫面：** Show the Netwise landing page with the map background and the primary work area. Keep the application name visible.

展示帶有地圖背景及主要工作區的 Netwise 首頁，保持專案名稱可見。

**English narration / 英文台詞**

“Hello. This is Netwise, a school-net and property matcher for families comparing residential estates in Hong Kong. We bring budget, location, admission year, school-net, education, listing, credibility, and transport information into one explainable workflow. In this demonstration, we will move from a guest search to a parent comparison, then to administrator publication and backend verification.”

**繁體中文台詞**

「大家好，這是 Netwise，一個協助家庭比較香港屋苑的校網與屋苑配對系統。我們將預算、地區、入學年度、校網、教育、房源、可信度及交通資料整合到一個具備解釋性的流程中。這次示範會由訪客搜尋開始，進入家長比較，最後展示管理員發布及後端驗證。」

### 0:25–1:15 — User interface / 使用者介面

**On screen / 畫面：** Move the pointer across the map, primary work area, search drawer, and top-right account entry. Open and close the content drawer once.

將滑鼠依次移過地圖、主要工作區、搜尋抽屜及右上角帳戶入口，並示範一次打開及收起內容抽屜。

**English narration / 英文台詞**

“The interface is organized around a map-first workspace. The map provides geographic context, while the left-side drawers keep search and details accessible without replacing the map. The primary work area is intentionally compact. A second drawer presents the current task, and an estate-detail drawer can slide in from the right when a result is selected. This layered structure lets users keep their location context while moving between search, details, and comparison.”

**繁體中文台詞**

「介面以地圖為核心工作區。地圖提供地理背景，左側抽屜則讓使用者在不離開地圖的情況下使用搜尋及查看詳情。主要工作區保持精簡；第二層抽屜顯示目前任務，選取結果後，屋苑詳情抽屜會從右側滑出。這種階梯式結構讓使用者在搜尋、詳情及比較之間切換時，仍能保留位置背景。」

“The interface also supports a language switch. The labels, feedback messages, and user-facing data descriptions follow the selected language.”

「介面亦支援語言切換；標籤、回饋訊息及面向使用者的資料描述會跟隨所選語言更新。」

### 1:15–2:20 — Query execution / 查詢執行

**On screen / 畫面：** Open the candidate search drawer. Set a budget, region, admission year, education stage, and school net. Select rental or sale if required, then click the search button. Pause on the returned cards.

打開候選搜尋抽屜，設定預算、地區、入學年度、教育階段及校網；如需要，再選擇租盤或售盤，然後點擊搜尋按鈕，停留在返回的屋苑卡片上。

**English narration / 英文台詞**

“I will now execute a candidate query. I select the family’s budget, region, admission year, education stage, and school net. The same search model also supports listing type and property conditions. When I submit, the browser sends a structured request to the versioned API. The server validates the filters, joins active listings with estates and the requested school-net version, and returns a ranked candidate response.”

**繁體中文台詞**

「現在我會執行一次候選屋苑查詢。我先選擇家庭的預算、地區、入學年度、教育階段及校網；同一套搜尋模型亦支援房源類型及物業條件。提交後，瀏覽器會向版本化 API 發送結構化請求。伺服器會驗證篩選條件，將活躍房源與屋苑及指定年度的校網版本連接，再返回排序後的候選結果。」

“Each result gives the user a compact decision summary: the estate name, matching listing count, lowest matching price, MTR distance, and current credibility. This prevents the user from comparing raw records manually.”

「每個結果都提供簡潔的決策摘要，包括屋苑名稱、匹配房源數量、最低匹配價格、港鐵距離及目前可信度，避免使用者需要手動比較原始記錄。」

### 2:20–3:05 — Estate detail and map / 屋苑詳情及地圖

**On screen / 畫面：** Click one candidate estate. Show the right-side detail drawer, address, credibility tag and reason, matching listings, education matches, estate marker, nearest MTR station, and distance. Toggle the MTR control and one line legend if visible.

點擊一個候選屋苑，展示右側詳情抽屜、地址、可信度標籤及理由、匹配房源、教育配對、屋苑標記、最近港鐵站及距離；如畫面提供相關控制，點擊港鐵控制及其中一個路線圖例。

**English narration / 英文台詞**

“Selecting an estate opens its detail drawer while the map remains visible behind it. The detail view brings together the address, listing information, school-net evidence, education matches, and the published credibility label with its reason. The map marks the estate, the nearest MTR station, and the selected transport context. For tertiary institutions, matching is based on geographic distance rather than a school-net relationship.”

**繁體中文台詞**

「選取屋苑後，詳情抽屜會打開，而地圖仍然保留在後方。詳情頁整合地址、房源資料、校網依據、教育配對，以及附帶理由的已發布可信度標籤。地圖會標記屋苑、最近港鐵站及所選交通背景。對於大專院校，配對是以地理距離為基礎，而不是校網關係。」

### 3:05–4:05 — Parent journey / 家長流程

**On screen / 畫面：** Open the login/register dialog from the top-right entry. Log in as the prepared parent. Return to the candidate list, favorite two estates, open the favorites/comparison view, select both, and click compare.

從右上角入口打開登入／註冊彈窗，使用已準備的家長帳號登入。返回候選列表，收藏兩個屋苑，打開收藏／比較頁，勾選兩個屋苑並點擊比較。

**English narration / 英文台詞**

“Next, I will demonstrate the parent workflow. After authentication, the interface exposes personal actions while the same public search remains available. I save two estates to my private collection. The comparison workspace limits the selection to two estates and presents their key fields side by side, including price, listings, school-net information, education matching, MTR distance, and credibility.”

**繁體中文台詞**

「接下來示範家長流程。完成認證後，介面會提供個人功能，同時保留公開搜尋。我將兩個屋苑加入私人收藏。比較工作區將選項限制為兩個屋苑，並以並列方式展示價格、房源、校網資料、教育配對、港鐵距離及可信度等關鍵欄位。」

**On screen / 畫面：** Open the credibility feedback control from the active estate detail. Select a level, enter a reason, and submit. Show the confirmation message, then return to the comparison view.

從目前屋苑詳情打開可信度回饋控制，選擇等級、輸入理由並提交；展示確認訊息，再返回比較頁。

**English narration / 英文台詞**

“A parent can also submit a credibility opinion with a level and a reason. This action is stored as the parent’s own feedback and enters the administrator review flow; it does not directly overwrite the public value.”

「家長亦可以提交包含等級及理由的可信度意見。這項操作會保存為家長自己的回饋，並進入管理員審核流程；它不會直接覆蓋公共可信度。」

### 4:05–5:30 — Administrator operations / 管理員操作

**On screen / 畫面：** Open the account dialog, sign in as administrator, and open the administration center. Show the estate-management, user-management, information-review, simulation-generation, and operation-log entries.

打開帳戶彈窗，以管理員身份登入並進入管理中心，展示屋苑管理、用戶管理、資訊審核、模擬資料生成及操作記錄入口。

**English narration / 英文台詞**

“The administrator sees the complete management workspace. Estate management covers published estate records and their listings. User management shows identity, status, and administrative actions. Information review collects parent credibility feedback for a controlled decision. The operation-log view provides an auditable record of administrative activity.”

**繁體中文台詞**

「管理員可以使用完整的管理工作區。屋苑管理涵蓋已發布屋苑及其房源；用戶管理展示身份、狀態及管理操作；資訊審核集中處理家長提交的可信度回饋；操作記錄頁則提供可追溯的管理活動紀錄。」

**On screen / 畫面：** Open the simulation generator. Set the estate count and rental/sale listing ranges, use random options where appropriate, generate a preview, inspect one estate, edit or remove one preview item, then publish the confirmed batch.

打開模擬資料生成器，設定屋苑數量及租盤／售盤數量範圍，按需要啟用隨機選項；生成預覽，查看一個屋苑，編輯或刪除一項預覽資料，最後發布確認後的批次。

**English narration / 英文台詞**

“The generator creates a structured batch from validated parameters. Preview is deliberately separate from publication: I can inspect the complete estate information, adjust an item, or remove it before anything becomes visible as published data. After confirmation, the API commits the batch and the published-estate list refreshes with the new records.”

**繁體中文台詞**

「生成器會根據已驗證的參數建立結構化批次。預覽與發布刻意分開：在資料成為已發布內容前，我可以查看完整屋苑資訊、修改項目或刪除項目。確認後，API 會提交整個批次，已發布屋苑列表亦會以新記錄更新。」

### 5:30–6:20 — Data flow and backend operations / 資料流及後端操作

**On screen / 畫面：** Open the API documentation in a second browser tab. Show the health endpoint, the candidate endpoint, the parent favorites endpoint, and the administrator simulation or operation-log endpoint. If desired, show the browser Network panel for one request, without exposing tokens.

在另一個瀏覽器分頁打開 API 文件，展示健康檢查端點、候選查詢端點、家長收藏端點，以及管理員模擬資料或操作記錄端點。如需要，可展示一次瀏覽器 Network 請求，但不要暴露令牌。

**English narration / 英文台詞**

“This view makes the application data flow explicit. The React client sends a typed request to the FastAPI API. The API authenticates the caller, validates the request, applies role permissions, runs parameterized PostgreSQL queries, and returns a structured response. A write operation such as a favorite, credibility review, or publication is committed in a transaction. Administrative actions are also recorded in the operation-log table, so the user interface and the database remain aligned.”

**繁體中文台詞**

「這個畫面清楚展示應用程式的資料流。React 客戶端向 FastAPI API 發送具型別的請求；API 會認證呼叫者、驗證請求、套用角色權限、執行參數化 PostgreSQL 查詢，再返回結構化回應。收藏、可信度審核或發布等寫入操作會在事務中提交。管理員操作亦會記錄到操作記錄表，確保使用者介面與資料庫保持一致。」

“The API documentation also provides a direct view of the service contract: the versioned route groups, request parameters, response models, and authorization boundaries. This makes the system easier to verify and extend.”

「API 文件亦直接展示服務契約，包括版本化路由、請求參數、回應模型及授權邊界，令系統更容易驗證及擴展。」

### 6:20–6:45 — Closing / 結尾

**On screen / 畫面：** Return to the main map with the published estate visible, then show the project title and repository page or final application screen.

返回主地圖並展示已發布屋苑，最後顯示專案名稱及儲存庫頁面或應用程式主畫面。

**English narration / 英文台詞**

“This completes the Netwise demonstration. We have shown the map-first interface, an explainable candidate query, estate and transport details, a parent’s collection and comparison workflow, administrator publication, and the API-to-database data flow. Together, these features provide a clear path from family requirements to reviewable property candidates.”

**繁體中文台詞**

「以上就是 Netwise 的示範。我們展示了以地圖為核心的介面、具備解釋性的候選查詢、屋苑及交通詳情、家長收藏與比較流程、管理員發布，以及由 API 到資料庫的資料流。這些功能共同建立了一條由家庭需求到可審核候選屋苑的清晰流程。」

## Recording checklist / 錄製檢查表

- Keep the total duration between five and eight minutes / 總時長保持在五至八分鐘。
- Show at least one completed search and its returned candidate data / 至少展示一次完成的搜尋及返回的候選資料。
- Show one estate detail with credibility, education matching, and MTR distance / 展示一個包含可信度、教育配對及港鐵距離的屋苑詳情。
- Show two saved estates in the comparison view / 在比較頁展示兩個已收藏屋苑。
- Show one parent feedback submission and one administrator review or publication / 展示一次家長回饋提交及一次管理員審核或發布。
- Show simulation preview before publication / 展示模擬資料發布前的預覽。
- Show one API request or API documentation screen and one operation-log result / 展示一次 API 請求或 API 文件，以及一項操作記錄結果。
- Do not reveal passwords, JWT tokens, private database URLs, or personal information / 不要透露密碼、JWT 令牌、私人資料庫網址或個人資料。
