export type ApiHealth = { status: string; environment: string; timestamp: string };
export type User = { id: number; username: string; display_name: string; role: "PARENT" | "ADMIN" };
export type AuthResult = { access_token: string; token_type: "bearer"; user: User };
export type Region = { code: string; name_zh: string; name_en: string; source_name: string; source_url: string | null };
export type AdmissionYear = { admission_year: number; education_stages: string[] };
export type SchoolNet = { net_code: string; name_zh: string; name_en?: string; education_stage?: "PRIMARY" | "SECONDARY"; admission_year: number; coverage_summary: string; source_name: string; source_url: string | null };
export type EducationInstitution = { id: number; name_zh: string; name_en: string | null; education_stage: "PRIMARY" | "SECONDARY" | "TERTIARY"; is_simulated: boolean; source_name: string | null; source_url: string | null; academic_year: number | null; latitude?: number | null; longitude?: number | null };
export type EducationStage = "PRIMARY" | "SECONDARY";
export type SimulationPreviewEstate = { name_zh: string; address_text: string; bedrooms: number; area: number; age: number; rent_prices: number[]; sale_prices: number[]; education_names: string[]; latitude: number; longitude: number; region_code: string; school_net_code: string; admission_year: number; education_stage: EducationStage };
export type SimulationRequest = { region_code: string; school_net_code: string; admission_year: number; education_stage: EducationStage; education_institution_ids: number[]; estate_count: number; rentals_per_estate: number; sales_per_estate: number; rent_min: number; rent_max: number; sale_min: number; sale_max: number; seed: number; randomize: string[]; preview_estates?: SimulationPreviewEstate[] | null };
export type SimulationResult = { job_id?: number; estate_count: number; listing_count: number; replacement_scope?: string; parameters?: Omit<SimulationRequest, "randomize" | "preview_estates"> & { _region_codes?: string[]; _school_nets?: { net_code: string; admission_year: number; education_stage: EducationStage }[]; _institution_names?: string[] }; samples: SimulationPreviewEstate[] };
export type CredibilityLevel = "HIGH" | "MEDIUM" | "LOW";
export type Candidate = { id: number; name_zh: string; name_en?: string | null; region_code: string; region_name?: string; region_name_en?: string; credibility_level?: CredibilityLevel | null; credibility_reason?: string | null; lowest_matching_price: number; matching_listing_count: number; nearest_mtr_distance_m?: number | null };
export type InstitutionCandidate = Candidate & { institution_id: number; institution_name_zh: string; institution_name_en?: string | null; institution_distance_m: number };
export type EstateDetail = Candidate & { region_name: string; region_name_en?: string; address_text: string | null; address_text_en?: string | null; latitude: number | null; longitude: number | null; credibility_level: CredibilityLevel | null; credibility_reason: string | null; listings: { listing_type: string; price_hkd: number; bedrooms: number; saleable_area_sqft: number; building_age: number }[]; school_nets?: EstateSchoolNet[] };
export type EstateSchoolNet = { net_code: string; name_zh: string; name_en?: string | null; education_stage: "PRIMARY" | "SECONDARY"; admission_year: number };
export type MtrDistance = { code: string; name_zh: string; name_en: string; line_name: string; line_name_en?: string; latitude: number; longitude: number; distance_m: number; method: "HAVERSINE_STRAIGHT_LINE"; calculated_at: string };
export type MtrStation = { code: string; name_zh: string; name_en: string; line_name: string; line_name_en?: string; latitude: number; longitude: number };
export type MtrDistances = { estate_id: number; status: "AVAILABLE" | "UNAVAILABLE"; distances: MtrDistance[] };
export type EstateListing = { listing_type: "RENT" | "SALE"; price_hkd: number; saleable_area_sqft: number | null; bedrooms: number | null; building_age: number | null };
export type ManagedEstate = { id: number; name_zh: string; name_en: string | null; address_text: string | null; address_text_en?: string | null; is_active: boolean; is_simulated: boolean; region_code: string; region_name: string; region_name_en?: string; school_net_code: string; admission_year: number; education_stage?: EducationStage; listings: EstateListing[] };
export type EstateUpdate = Omit<ManagedEstate, "id" | "region_name" | "is_simulated">;
export type ManagedUser = { id: number; username: string; display_name: string; role: "PARENT" | "ADMIN"; is_active: boolean; created_at: string; favorite_count: number; feedback_count: number; simulation_count: number };
export type OperationLog = { id: number; action: string; resource_type: string; resource_id: number | null; details: Record<string, unknown>; created_at: string; actor_user_id: number; actor_username: string; actor_display_name: string };

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "");
const apiBaseUrl = configuredBaseUrl || "/api/v1";

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const locale = typeof window !== "undefined" && window.localStorage.getItem("school-net-property-matcher.locale") === "en" ? "en-US" : "zh-CN";
  const response = await fetch(`${apiBaseUrl}${path}`, { ...init, headers: { "Content-Type": "application/json", "Accept-Language": locale, ...init.headers } });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { detail?: string } | null;
    throw new Error(body?.detail || `Request failed with ${response.status}`);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function getHealth(signal?: AbortSignal): Promise<ApiHealth> { return request<ApiHealth>("/health", { signal }); }
export function register(payload: { username: string; display_name: string; password: string }): Promise<AuthResult> { return request<AuthResult>("/auth/register", { method: "POST", body: JSON.stringify(payload) }); }
export function login(payload: { username: string; password: string }): Promise<AuthResult> { return request<AuthResult>("/auth/login", { method: "POST", body: JSON.stringify(payload) }); }
export function getMe(token: string): Promise<User> { return request<User>("/auth/me", { headers: { Authorization: `Bearer ${token}` } }); }
export function getRegions(): Promise<Region[]> { return request<Region[]>("/regions"); }
export function getAdmissionYears(): Promise<AdmissionYear[]> { return request<AdmissionYear[]>("/admission-years"); }
export function getSchoolNets(year = 2026, educationStage: "PRIMARY" | "SECONDARY" = "PRIMARY"): Promise<SchoolNet[]> { return request<SchoolNet[]>(`/school-nets?admission_year=${year}&education_stage=${educationStage}`); }
export function getEducationInstitutions(educationStage?: EducationInstitution["education_stage"], academicYear?: number): Promise<EducationInstitution[]> {
  const query = new URLSearchParams();
  if (educationStage) query.set("education_stage", educationStage);
  if (academicYear) query.set("academic_year", String(academicYear));
  return request<EducationInstitution[]>(`/education-institutions${query.toString() ? `?${query}` : ""}`);
}
export function getAdminBootstrap(token: string): Promise<{ message: string }> { return request<{ message: string }>("/admin/bootstrap", { headers: { Authorization: `Bearer ${token}` } }); }
export function previewSimulation(token: string, payload: SimulationRequest): Promise<SimulationResult> { return request<SimulationResult>("/admin/simulation/preview", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) }); }
export function confirmSimulation(token: string, payload: SimulationRequest): Promise<SimulationResult> { return request<SimulationResult>("/admin/simulation/confirm", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) }); }
export function searchCandidates(query: string): Promise<Candidate[]> { return request<Candidate[]>(`/candidates?${query}`); }
export function searchInstitutionCandidates(query: string): Promise<InstitutionCandidate[]> { return request<InstitutionCandidate[]>(`/institution-candidates?${query}`); }
export function getEstate(id: number): Promise<EstateDetail> { return request<EstateDetail>(`/estates/${id}`); }
export function getMtrDistances(id: number): Promise<MtrDistances> { return request<MtrDistances>(`/estates/${id}/mtr-distances`); }
export function getMtrStations(): Promise<MtrStation[]> { return request<MtrStation[]>("/mtr-stations"); }
export function getFavorites(token: string): Promise<Candidate[]> { return request<Candidate[]>("/me/favorites", { headers: { Authorization: `Bearer ${token}` } }); }
export function addFavorite(token: string, id: number): Promise<{ estate_id: number }> { return request(`/me/favorites/${id}`, { method: "POST", headers: { Authorization: `Bearer ${token}` } }); }
export function removeFavorite(token: string, id: number): Promise<void> { return request<void>(`/me/favorites/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } }); }
export function getComparison(token: string, ids: number[]): Promise<Candidate[]> { return request(`/me/compare?estate_ids=${ids.join(",")}`, { headers: { Authorization: `Bearer ${token}` } }); }
export function saveFeedback(token: string, id: number, level: string, reason: string): Promise<{ status: string }> { return request(`/me/estates/${id}/credibility-feedback`, { method: "PUT", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify({ level, reason }) }); }
export type Feedback = { id: number; level: string; reason: string; status: string; name_zh: string; name_en?: string | null; display_name: string };
export function getFeedbacks(token: string): Promise<Feedback[]> { return request("/admin/credibility-feedbacks", { headers: { Authorization: `Bearer ${token}` } }); }
export function reviewFeedback(token: string, id: number, decision: "APPROVED" | "REJECTED"): Promise<{ status: string; published?: boolean }> { return request(`/admin/credibility-feedbacks/${id}/review?decision=${decision}`, { method: "POST", headers: { Authorization: `Bearer ${token}` } }); }
export function publishCredibility(token: string, estateId: number, level: string, reason: string): Promise<unknown> { return request(`/admin/estates/${estateId}/credibility-revisions`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify({ level, reason }) }); }
export function getManagedEstates(token: string): Promise<ManagedEstate[]> { return request("/admin/estates", { headers: { Authorization: `Bearer ${token}` } }); }
export function updateManagedEstate(token: string, id: number, payload: EstateUpdate): Promise<{ id: number; status: string }> { return request(`/admin/estates/${id}`, { method: "PUT", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) }); }
export function deleteManagedEstate(token: string, id: number): Promise<void> { return request<void>(`/admin/estates/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } }); }
export function getManagedUsers(token: string): Promise<ManagedUser[]> { return request("/admin/users", { headers: { Authorization: `Bearer ${token}` } }); }
export function updateManagedUserStatus(token: string, id: number, is_active: boolean): Promise<{ id: number; is_active: boolean }> { return request(`/admin/users/${id}`, { method: "PATCH", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify({ is_active }) }); }
export function getOperationLogs(token: string, limit = 100): Promise<OperationLog[]> { return request(`/admin/operation-logs?limit=${limit}`, { headers: { Authorization: `Bearer ${token}` } }); }
