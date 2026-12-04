import { FormEvent, useEffect, useState } from "react";

import { addFavorite, getAdmissionYears, getEducationInstitutions, getEstate, getSchoolNets, searchCandidates, searchInstitutionCandidates } from "./api/client";
import type { AdmissionYear, EducationInstitution, EducationStage, InstitutionCandidate, SchoolNet } from "./api/client";
import type { Candidate, CredibilityLevel, EstateDetail } from "./api/client";
import { InfoHint } from "./shared/InfoHint";
import { translateEstateName, useI18n } from "./i18n";

const credibilityLabels: Record<CredibilityLevel, string> = { HIGH: "高", MEDIUM: "中", LOW: "低" };
type SearchStage = EducationStage | "TERTIARY";

export function SearchPanel({ token, onOpenEstate }: { token?: string; onOpenEstate: (estate: EstateDetail, institution?: EducationInstitution, institutionDistanceM?: number) => void }) {
  const { locale, t } = useI18n();
  const [results, setResults] = useState<Candidate[]>([]);
  const [message, setMessage] = useState("");
  const [admissionYears, setAdmissionYears] = useState<AdmissionYear[]>([
    { admission_year: 2026, education_stages: ["PRIMARY"] },
    { admission_year: 2027, education_stages: ["PRIMARY", "SECONDARY"] },
  ]);
  const [schoolNets, setSchoolNets] = useState<SchoolNet[]>([
    { net_code: "12", name_zh: "小一校网 12", name_en: "Primary One Admission School Net 12", education_stage: "PRIMARY", admission_year: 2026, coverage_summary: "", source_name: "", source_url: null },
    { net_code: "34", name_zh: "小一校网 34", name_en: "Primary One Admission School Net 34", education_stage: "PRIMARY", admission_year: 2026, coverage_summary: "", source_name: "", source_url: null },
    { net_code: "91", name_zh: "小一校网 91", name_en: "Primary One Admission School Net 91", education_stage: "PRIMARY", admission_year: 2026, coverage_summary: "", source_name: "", source_url: null },
  ]);
  const [educationStage, setEducationStage] = useState<EducationStage>("PRIMARY");
  const [searchStage, setSearchStage] = useState<SearchStage>("PRIMARY");
  const [tertiaryInstitutions, setTertiaryInstitutions] = useState<EducationInstitution[]>([]);
  const [institutionId, setInstitutionId] = useState<number | null>(null);
  const [institutionDistance, setInstitutionDistance] = useState("5000");
  const [admissionYear, setAdmissionYear] = useState(2026);
  const [schoolNetCode, setSchoolNetCode] = useState("12");
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [favoritePending, setFavoritePending] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    void getAdmissionYears().then((years) => {
      if (cancelled || !Array.isArray(years) || years.length === 0) return;
      setAdmissionYears(years);
      const latestPrimary = years.find((year) => year.education_stages.includes("PRIMARY"));
      if (latestPrimary) setAdmissionYear(latestPrimary.admission_year);
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void getEducationInstitutions("TERTIARY").then((institutions) => {
      if (cancelled || !Array.isArray(institutions)) return;
      setTertiaryInstitutions(institutions);
      setInstitutionId((current) => current ?? institutions[0]?.id ?? null);
      if (institutions.length === 0) setMessage(t("暂时无法读取大专院校资料，请先完成数据库迁移。"));
    }).catch(() => setMessage(t("暂时无法读取大专院校资料，请先完成数据库迁移。")));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const availableYears = admissionYears.filter((year) => year.education_stages.includes(educationStage));
    if (availableYears.length > 0 && !availableYears.some((year) => year.admission_year === admissionYear)) {
      setAdmissionYear(availableYears[availableYears.length - 1].admission_year);
    }
  }, [admissionYears, educationStage, admissionYear]);

  useEffect(() => {
    let cancelled = false;
    void getSchoolNets(admissionYear, educationStage).then((nets) => {
      if (cancelled || !Array.isArray(nets) || nets.length === 0) return;
      setSchoolNets(nets);
      setSchoolNetCode((current) => nets.some((net) => net.net_code === current) ? current : nets[0].net_code);
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [admissionYear, educationStage]);

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const query = new URLSearchParams({ region_code: String(data.get("region")), listing_type: String(data.get("type")), max_budget: String(data.get("budget")) });
    if (searchStage === "TERTIARY") {
      if (!institutionId) { setMessage(t("请选择大专院校。")); return; }
      query.set("institution_id", String(institutionId));
      query.set("max_distance_m", institutionDistance);
    } else {
      query.set("school_net_code", String(data.get("net")));
      query.set("admission_year", String(data.get("admission_year")));
      query.set("education_stage", String(data.get("education_stage")));
      if (data.get("mtr_distance")) query.set("max_mtr_distance_m", String(data.get("mtr_distance")));
    }
    try { const found = searchStage === "TERTIARY" ? await searchInstitutionCandidates(query.toString()) : await searchCandidates(query.toString()); setResults(found); setMessage(found.length ? "" : t("没有符合条件的候选屋苑。请调整预算或距离筛选。")); }
    catch { setMessage(t("搜索暂时失败，请确认后端已启动。")); }
  }

  async function openEstate(id: number, item: Candidate) {
    try {
      const institutionCandidate = searchStage === "TERTIARY" ? item as InstitutionCandidate : null;
      const institution = institutionCandidate
        ? tertiaryInstitutions.find((candidate) => candidate.id === institutionCandidate.institution_id)
        : undefined;
      onOpenEstate(await getEstate(id), institution, institutionCandidate?.institution_distance_m);
    } catch { setMessage(t("暂时无法读取屋苑详情。")); }
  }

  async function favorite(id: number) {
    if (!token) { setMessage(t("登录后可收藏屋苑。")); return; }
    setFavoritePending(id);
    try {
      await addFavorite(token, id);
      setFavoriteIds((current) => current.includes(id) ? current : [...current, id]);
      window.dispatchEvent(new Event("favorites-updated"));
      setMessage(t("已加入收藏，可在“收藏与比较”查看。"));
    } catch (error) {
      const detail = error instanceof Error ? error.message : "";
      if (/401|authentication|token/i.test(detail)) setMessage(t("登录已过期，请重新登录。"));
      else if (/403|permission|role/i.test(detail)) setMessage(t("当前账号没有收藏权限。"));
      else setMessage(t("无法加入收藏。"));
    }
    finally { setFavoritePending(null); }
  }

  return <section className="panel">
    <h2>{t("查找候选屋苑")}</h2>
    <form className="search-form" onSubmit={search}><div className="reference-grid">
      <label>{t("地区")}<select name="region"><option value="HKI">{t("香港岛")}</option><option value="KLN">{t("九龙")}</option><option value="NT">{t("新界")}</option></select></label>
      <label>{t("教育阶段")}<select name="education_stage" value={searchStage} onChange={(event) => { const next = event.target.value as SearchStage; setSearchStage(next); if (next === "TERTIARY") { setSchoolNets([]); } else { setEducationStage(next); setSchoolNetCode(""); } }}><option value="PRIMARY">{t("小一")}</option><option value="SECONDARY">{t("中一")}</option><option value="TERTIARY">{t("大专院校")}</option></select></label>
      {searchStage === "TERTIARY" ? <><label>{t("大专院校")}<select name="institution_id" value={institutionId ?? ""} onChange={(event) => setInstitutionId(Number(event.target.value))}>{tertiaryInstitutions.map((institution) => <option key={institution.id} value={institution.id}>{locale === "en" ? institution.name_en || institution.name_zh : institution.name_zh}</option>)}</select></label><label><span className="field-title">{t("距院校直线距离")} <InfoHint>{t("按屋苑与大专院校的直线距离筛选，不建立校网对应关系。")}</InfoHint></span><select name="institution_distance" value={institutionDistance} onChange={(event) => setInstitutionDistance(event.target.value)}><option value="1000">{t("1 公里内")}</option><option value="3000">{t("3 公里内")}</option><option value="5000">{t("5 公里内")}</option><option value="10000">{t("10 公里内")}</option></select></label></> : <><label>{t("入学年度")}<select name="admission_year" value={admissionYear} onChange={(event) => { setAdmissionYear(Number(event.target.value)); setSchoolNets([]); setSchoolNetCode(""); }}>{admissionYears.filter((year) => year.education_stages.includes(educationStage)).map((year) => <option key={year.admission_year} value={year.admission_year}>{locale === "en" ? `${year.admission_year} admission` : `${year.admission_year} 年 9 月入学`}</option>)}</select></label><label><span className="field-title">{t("校网")} <InfoHint>{locale === "en" ? `${educationStage === "SECONDARY" ? "Education Bureau Secondary One allocation net number" : "Education Bureau Primary One allocation net number"} and its residential coverage.` : `教育局${educationStage === "SECONDARY" ? "中一" : "小一"}统一派位的校网编号，对应居住地址覆盖范围。`}</InfoHint></span><select name="net" value={schoolNetCode} onChange={(event) => setSchoolNetCode(event.target.value)}>{schoolNets.filter((net) => (net.education_stage || "PRIMARY") === educationStage && net.admission_year === admissionYear).map((net) => <option key={net.net_code} value={net.net_code}>{locale === "en" ? net.name_en || net.name_zh : net.name_zh}</option>)}</select></label></>}
      <label>{t("租／买")}<select name="type"><option value="RENT">{t("租")}</option><option value="SALE">{t("买")}</option></select></label>
      <label>{t("最高预算")}<input name="budget" type="number" defaultValue="30000" min="1" /></label>
      <label><span className="field-title">{t("距港铁直线距离")} <InfoHint>{locale === "en" ? "Straight-line distance from the estate to the nearest MTR station; not walking time." : "按屋苑到最近港铁站的直线距离筛选，不代表步行时间。"}</InfoHint></span><select name="mtr_distance"><option value="">{t("不限")}</option><option value="500">{t("500 米内")}</option><option value="1000">{t("1 公里内")}</option><option value="2000">{t("2 公里内")}</option><option value="5000">{t("5 公里内")}</option></select></label>
    </div><button type="submit">{t("搜索候选屋苑")}</button></form>
    {message ? <p className="notice">{message}</p> : null}
    <div className="candidate-list">{results.map((item) => {
      const level = item.credibility_level;
      const label = level ? t(credibilityLabels[level]) : t("未评估");
      const className = level ? level.toLowerCase() : "unrated";
      const institutionCandidate = searchStage === "TERTIARY" ? item as InstitutionCandidate : null;
      const lowestPrice = Number(item.lowest_matching_price);
      return <article className="candidate-row" key={`${item.id}-${institutionCandidate?.institution_id || "school"}`}>
        <div className="candidate-summary">
          <div className="candidate-title"><button className="candidate-name" onClick={() => openEstate(item.id, item)}>{locale === "en" ? item.name_en || translateEstateName(item.name_zh) : item.name_zh}</button><span className={`credibility-badge credibility-${className}`} title={item.credibility_reason || (locale === "en" ? "No administrator credibility reason has been published." : "管理员尚未发布可信度理由。")} aria-label={`${t("可信度")}：${label}`}>{label}</span></div>
          <div className="candidate-meta"><span>{t("最低价格")} {lowestPrice > 0 ? `$${lowestPrice.toLocaleString()}` : t("暂无价格资料")}</span>{institutionCandidate && <span>{t("距院校")} {institutionCandidate.institution_distance_m.toLocaleString()} {locale === "en" ? "m" : "米"}</span>}{item.nearest_mtr_distance_m !== null && item.nearest_mtr_distance_m !== undefined && <span>{t("港铁")} {item.nearest_mtr_distance_m.toLocaleString()} {locale === "en" ? "m" : "米"}</span>}</div>
        </div>
        {token && <button className="ghost candidate-favorite" disabled={favoritePending === item.id} aria-busy={favoritePending === item.id} onClick={() => favorite(item.id)}>{favoritePending === item.id ? t("收藏中…") : favoriteIds.includes(item.id) ? t("已收藏") : t("收藏")}</button>}
      </article>;
    })}</div>
  </section>;
}
