# Netwise Video Demonstration Script

**Target duration:** approximately 5 minutes

**Format:** screen actions followed by the exact narration to read

## 0:00–0:25 — Opening

**Screen:** Show the Netwise landing page with the map background and the main work area.

**Narration:**

“Hello. This is Netwise, a school-net and property matcher for families comparing residential estates in Hong Kong. The application combines budget, location, admission year, school-net, education, listing, credibility, and transport information in one workflow. I will demonstrate the interface, a candidate query, the parent journey, administrator operations, and the API-to-database data flow.”

## 0:25–0:55 — User interface

**Screen:** Move across the map, primary work area, search drawer, account entry, and the estate-detail drawer. Open and close the content drawer once.

**Narration:**

“Netwise uses a map-first workspace. The map keeps geographic context visible while the drawers provide search, details, and account functions. The primary work area is compact, the content drawer presents the current task, and an estate-detail drawer slides in from the right when a result is selected. This layered layout allows users to move between search and details without losing their location context. The interface also supports bilingual labels and role-specific navigation.”

## 0:55–1:45 — Candidate query

**Screen:** Open candidate search. Select budget, region, admission year, education stage, school net, and listing type. Submit the search and pause on the results.

**Narration:**

“I will now run a candidate query. I select the family’s budget, region, admission year, education stage, and school net. The search also supports rental or sale listings and additional property conditions. When I submit the form, the client sends a structured request to the versioned API. The server validates the filters, joins active listings with estates and the selected school-net version, applies the verified mapping rule, and returns ranked results. Each result shows the estate name, matching listing count, lowest matching price, MTR distance, and current credibility.”

## 1:45–2:25 — Estate details and map

**Screen:** Select one estate. Show its address, listings, credibility tag and reason, education matching, estate marker, nearest MTR station, distance, and the MTR line control.

**Narration:**

“Selecting an estate opens the detail drawer while the map remains visible. The drawer combines the address, available listings, school-net evidence, education matching, and the published credibility level with its reason. The map marks the estate and its nearest MTR station, and displays the calculated straight-line distance. I can also enable the MTR overlay and inspect station names and line colours. For tertiary institutions, matching is based on geographic distance rather than a school-net relationship.”

## 2:25–3:20 — Parent journey

**Screen:** Open the account dialog, log in as a parent, favorite two estates, open the favorites/comparison workspace, select both estates, and compare them.

**Narration:**

“Next, I will demonstrate the parent workflow. After authentication, personal actions become available while public search remains accessible. I save two estates to my private collection. The comparison workspace limits the selection to two estates and presents the key fields side by side: price, matching listings, school-net information, education matching, MTR distance, and credibility. This gives the parent a compact decision view instead of requiring separate pages for every estate.”

**Screen:** Open credibility feedback from the active estate, select a level, enter a reason, and submit.

**Narration:**

“A parent can submit a credibility opinion with a level and a reason. The feedback is stored under the authenticated parent account and enters the administrator review process. It does not directly overwrite the public credibility value.”

## 3:20–4:25 — Administrator operations

**Screen:** Log in as administrator and open the administration center. Briefly show estate management, user management, information review, simulation generation, and operation logs.

**Narration:**

“The administrator has access to the complete management workspace. Estate management covers published estate records and their listings. User management shows identity, role, status, and administrative actions. Information review collects parent credibility feedback for a controlled decision. Operation logs provide an auditable record of administrative activity.”

**Screen:** Open the simulation generator. Set the estate and listing parameters, generate a preview, inspect one estate, edit or remove one preview item, and publish the confirmed batch.

**Narration:**

“The simulation generator creates a structured batch from validated parameters. Preview is separate from publication, so the administrator can inspect the complete estate information, edit an item, or remove it before publication. After confirmation, the API commits the batch, creates the estate-to-school-net mappings and listings, calculates geographic distances, and refreshes the published-estate list.”

## 4:25–4:50 — Data flow and backend operations

**Screen:** Open the API documentation in a second browser tab. Show the health endpoint, candidate endpoint, parent favorites endpoint, and an administrator endpoint. Do not expose tokens.

**Narration:**

“The API documentation makes the data flow visible. The React client sends a typed request to FastAPI. FastAPI authenticates the caller, validates the request, applies role permissions, runs parameterized PostgreSQL queries, and returns a structured response. Write operations are committed in transactions, and administrator actions are recorded in the operation-log table.”

## 4:50–5:00 — Closing

**Screen:** Return to the main map with a published estate visible, then show the project title.

**Narration:**

“This completes the Netwise demonstration. We have shown the user interface, explainable search, estate and transport details, parent comparison, administrator publication, and the API-to-database workflow.”
