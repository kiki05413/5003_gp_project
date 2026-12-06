import { useEffect, useState } from "react";

import {
  EstateListing,
  EstateUpdate,
  ManagedEstate,
  AdmissionYear,
  EducationStage,
  SchoolNet,
  SimulationPreviewEstate,
  SimulationRequest,
  SimulationResult,
  confirmSimulation,
  deleteManagedEstate,
  getAdmissionYears,
  getManagedEstates,
  getSchoolNets,
  previewSimulation,
  updateManagedEstate,
} from "./api/client";
import { translateAddress, translateEstateName, useI18n } from "./i18n";

const defaultRequest: SimulationRequest = {
  region_code: "HKI", school_net_code: "12", admission_year: 2026, education_stage: "PRIMARY",
  education_institution_ids: [],
  estate_count: 5, rentals_per_estate: 2, sales_per_estate: 2,
  rent_min: 12000, rent_max: 30000, sale_min: 4000000, sale_max: 12000000, seed: 20261123, randomize: [],
};
const allRandomFields = ["region_code", "school_net_code", "admission_year", "estate_count", "rentals_per_estate", "sales_per_estate", "rent_min", "rent_max", "sale_min", "sale_max"];

function generateRandomSeed() {
  return Math.floor(Date.now() % 2_000_000_000);
}

function toDraft(estate: ManagedEstate): EstateUpdate {
  return {
    name_zh: estate.name_zh, name_en: estate.name_en, address_text: estate.address_text,
    is_active: estate.is_active, region_code: estate.region_code,
    school_net_code: estate.school_net_code || "12", admission_year: estate.admission_year,
    education_stage: estate.education_stage || "PRIMARY",
    listings: estate.listings.length ? estate.listings : [{ listing_type: "RENT", price_hkd: 12000, saleable_area_sqft: 450, bedrooms: 2, building_age: 10 }],
  };
}

export function EstateManagementPanel({ token }: { token: string }) {
  const { locale, t } = useI18n();
  const [request, setRequest] = useState(defaultRequest);
  const [preview, setPreview] = useState<SimulationResult | null>(null);
  const [estates, setEstates] = useState<ManagedEstate[]>([]);
  const [editing, setEditing] = useState<ManagedEstate | null>(null);
  const [draft, setDraft] = useState<EstateUpdate | null>(null);
  const [message, setMessage] = useState("");
  const [working, setWorking] = useState(false);
  const [previewEditingIndex, setPreviewEditingIndex] = useState<number | null>(null);
  const [admissionYears, setAdmissionYears] = useState<AdmissionYear[]>([
    { admission_year: 2026, education_stages: ["PRIMARY"] },
    { admission_year: 2027, education_stages: ["PRIMARY", "SECONDARY"] },
  ]);
  const [schoolNets, setSchoolNets] = useState<SchoolNet[]>([
    { net_code: "12", name_zh: "小一校网 12", name_en: "Primary One Admission School Net 12", education_stage: "PRIMARY", admission_year: 2026, coverage_summary: "", source_name: "", source_url: null },
    { net_code: "34", name_zh: "小一校网 34", name_en: "Primary One Admission School Net 34", education_stage: "PRIMARY", admission_year: 2026, coverage_summary: "", source_name: "", source_url: null },
    { net_code: "91", name_zh: "小一校网 91", name_en: "Primary One Admission School Net 91", education_stage: "PRIMARY", admission_year: 2026, coverage_summary: "", source_name: "", source_url: null },
  ]);

  const refresh = async () => {
    try { setEstates(await getManagedEstates(token)); } catch (error) { setMessage(error instanceof Error ? error.message : t("无法读取屋苑资料。")); }
  };

  useEffect(() => { void refresh(); }, [token]);

  useEffect(() => {
    let cancelled = false;
    void getAdmissionYears().then((years) => {
      if (cancelled || !Array.isArray(years) || years.length === 0) return;
      setAdmissionYears(years);
      const latestPrimary = years.find((year) => year.education_stages.includes("PRIMARY"));
      if (latestPrimary) setRequest((current) => ({ ...current, admission_year: current.admission_year === 2026 ? latestPrimary.admission_year : current.admission_year }));
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      getSchoolNets(request.admission_year, "PRIMARY"),
      getSchoolNets(request.admission_year, "SECONDARY"),
    ]).then(([primaryNets, secondaryNets]) => {
      const nets = [...primaryNets, ...secondaryNets];
      if (cancelled || !Array.isArray(nets) || nets.length === 0) return;
      setSchoolNets(nets);
      const stageNets = nets.filter((net) => net.education_stage === request.education_stage);
      setRequest((current) => ({ ...current, school_net_code: current.school_net_code === "RANDOM" || stageNets.some((net) => net.net_code === current.school_net_code) ? current.school_net_code : stageNets[0]?.net_code || current.school_net_code }));
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [request.admission_year, request.education_stage]);

  function updateNumber(field: keyof SimulationRequest, value: string) {
    setRequest((current) => ({ ...current, [field]: Number(value) }));
  }

  function isRandom(field: string) { return request.randomize.includes(field); }

  function toggleRandom(field: string) {
    setRequest((current) => ({
      ...current,
      seed: current.randomize.includes(field) ? current.seed : generateRandomSeed(),
      randomize: current.randomize.includes(field)
        ? current.randomize.filter((item) => item !== field)
        : [...current.randomize, field],
    }));
  }

  async function runPreview() {
    setWorking(true);
    try {
      const response = await previewSimulation(token, request);
      setPreview(response);
      setPreviewEditingIndex(null);
      setMessage(`${t("预览已准备好：")}${response.estate_count}${t(" 个屋苑，")}${response.listing_count}${t(" 条房源。")}`);
    } catch (error) { setMessage(error instanceof Error ? error.message : t("无法生成预览。")); }
    finally { setWorking(false); }
  }

  async function publish() {
    setWorking(true);
    try {
      const payload: SimulationRequest = preview?.parameters
        ? { ...request, ...preview.parameters, randomize: [], preview_estates: preview.samples }
        : request;
      const response = await confirmSimulation(token, payload);
      setPreview(null);
      setPreviewEditingIndex(null);
      setMessage(`${t("已发布 ")}${response.estate_count} ${t("个模拟屋苑和")} ${response.listing_count} ${t("条房源。")}`);
      await refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : t("模拟数据发布失败。")); }
    finally { setWorking(false); }
  }

  function updatePreviewItem(index: number, patch: Partial<SimulationPreviewEstate>) {
    setPreview((current) => {
      if (!current) return current;
      const samples = current.samples.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item);
      return { ...current, samples, estate_count: samples.length, listing_count: samples.reduce((sum, item) => sum + item.rent_prices.length + item.sale_prices.length, 0) };
    });
  }

  function updatePreviewPrice(index: number, field: "rent_prices" | "sale_prices", value: string) {
    const prices = value.split(",").map((item) => Number(item.trim())).filter((item) => Number.isFinite(item) && item > 0);
    updatePreviewItem(index, { [field]: prices });
  }

  function removePreviewItem(index: number) {
    setPreview((current) => current ? { ...current, samples: current.samples.filter((_, itemIndex) => itemIndex !== index), estate_count: Math.max(0, current.estate_count - 1), listing_count: current.samples.filter((_, itemIndex) => itemIndex !== index).reduce((sum, item) => sum + item.rent_prices.length + item.sale_prices.length, 0) } : current);
    setPreviewEditingIndex(null);
  }

  function openEditor(estate: ManagedEstate) { setEditing(estate); setDraft(toDraft(estate)); setMessage(""); }

  function changeListing(index: number, field: keyof EstateListing, value: string) {
    if (!draft) return;
    setDraft({ ...draft, listings: draft.listings.map((listing, itemIndex) => itemIndex === index ? { ...listing, [field]: field === "listing_type" ? value : Number(value) } as EstateListing : listing) });
  }

  async function saveEstate() {
    if (!editing || !draft) return;
    setWorking(true);
    try {
      await updateManagedEstate(token, editing.id, draft);
      await refresh(); setEditing(null); setDraft(null); setMessage(t("屋苑资料已保存。"));
    } catch (error) { setMessage(error instanceof Error ? error.message : t("无法保存屋苑资料。")); }
    finally { setWorking(false); }
  }

  async function removeEstate(estate: ManagedEstate) {
    const estateName = locale === "en" ? estate.name_en || translateEstateName(estate.name_zh) : estate.name_zh;
    if (!window.confirm(`${t("删除“")}${estateName}${t("”及其房源资料？此操作不可撤销。")}`)) return;
    setWorking(true);
    try { await deleteManagedEstate(token, estate.id); await refresh(); setMessage(`${t("已删除“")}${estateName}${t("”。")}`); }
    catch (error) { setMessage(error instanceof Error ? error.message : t("无法删除屋苑资料。")); }
    finally { setWorking(false); }
  }

  return <section className="management-page">
    <section className="management-block generator-block">
      <div className="section-heading"><div><h2>{t("生成模拟数据")}</h2><p>{t("发布前先查看结果；确认后会替换相同地区和校网的旧模拟数据。")}</p><p className="field-help">{t("生成后会为每个屋苑保存坐标；查询大专院校时按坐标计算每所院校的直线距离。")}</p></div></div>
      <label className="random-all"><input type="checkbox" checked={request.randomize.length === allRandomFields.length} onChange={(event) => setRequest((current) => ({ ...current, seed: event.target.checked ? generateRandomSeed() : current.seed, randomize: event.target.checked ? allRandomFields : [] }))} /> {t("所有生成参数随机（使用当前随机种子，可重复预览）")}</label>
      <div className="reference-grid compact-fields">
        <label>{t("地区")}<select value={request.region_code} onChange={(event) => setRequest((current) => ({ ...current, region_code: event.target.value }))}><option value="HKI">{t("香港岛")}</option><option value="KLN">{t("九龙")}</option><option value="NT">{t("新界")}</option><option value="RANDOM">{t("随机地区")}</option></select></label>
        <label>{t("教育阶段")}<select value={request.education_stage} onChange={(event) => setRequest((current) => { const educationStage = event.target.value as EducationStage; const firstYear = admissionYears.find((year) => year.education_stages.includes(educationStage))?.admission_year; return { ...current, education_stage: educationStage, admission_year: firstYear || current.admission_year, school_net_code: "RANDOM" }; })}><option value="PRIMARY">{t("小一")}</option><option value="SECONDARY">{t("中一")}</option></select></label>
        <label>{t("入学年度")}<select value={request.admission_year} onChange={(event) => setRequest((current) => ({ ...current, admission_year: Number(event.target.value), school_net_code: "RANDOM" }))}>{admissionYears.filter((year) => year.education_stages.includes(request.education_stage)).map((year) => <option key={year.admission_year} value={year.admission_year}>{locale === "en" ? `${year.admission_year} admission` : `${year.admission_year} 年 9 月入学`}</option>)}</select></label>
        <label>{t("校网")}<select value={request.school_net_code} onChange={(event) => setRequest((current) => ({ ...current, school_net_code: event.target.value }))}>{schoolNets.filter((net) => net.education_stage === request.education_stage).map((net) => <option key={net.net_code} value={net.net_code}>{locale === "en" ? net.name_en || net.name_zh : net.name_zh}</option>)}<option value="RANDOM">{t("随机校网")}</option></select></label>
        <div className="generator-field"><label htmlFor="estate-count">{t("屋苑数量")}</label><div className="generator-input-row"><input id="estate-count" type="number" min="1" disabled={isRandom("estate_count")} value={request.estate_count} onChange={(event) => updateNumber("estate_count", event.target.value)} /><label className="random-option"><input type="checkbox" checked={isRandom("estate_count")} onChange={() => toggleRandom("estate_count")} />{t("随机")}</label></div></div>
        <div className="generator-field"><label htmlFor="rentals-per-estate">{t("每屋苑租盘")}</label><div className="generator-input-row"><input id="rentals-per-estate" type="number" min="0" disabled={isRandom("rentals_per_estate")} value={request.rentals_per_estate} onChange={(event) => updateNumber("rentals_per_estate", event.target.value)} /><label className="random-option"><input type="checkbox" checked={isRandom("rentals_per_estate")} onChange={() => toggleRandom("rentals_per_estate")} />{t("随机")}</label></div></div>
        <div className="generator-field"><label htmlFor="sales-per-estate">{t("每屋苑售盘")}</label><div className="generator-input-row"><input id="sales-per-estate" type="number" min="0" disabled={isRandom("sales_per_estate")} value={request.sales_per_estate} onChange={(event) => updateNumber("sales_per_estate", event.target.value)} /><label className="random-option"><input type="checkbox" checked={isRandom("sales_per_estate")} onChange={() => toggleRandom("sales_per_estate")} />{t("随机")}</label></div></div>
        <label>{t("随机种子")}<input type="number" value={request.seed} onChange={(event) => updateNumber("seed", event.target.value)} /></label>
        <label>{t("租金下限")}<input type="number" min="1000" value={request.rent_min} onChange={(event) => updateNumber("rent_min", event.target.value)} /></label>
        <label>{t("租金上限")}<input type="number" min="1000" value={request.rent_max} onChange={(event) => updateNumber("rent_max", event.target.value)} /></label>
        <label>{t("售价下限")}<input type="number" min="100000" value={request.sale_min} onChange={(event) => updateNumber("sale_min", event.target.value)} /></label>
        <label>{t("售价上限")}<input type="number" min="100000" value={request.sale_max} onChange={(event) => updateNumber("sale_max", event.target.value)} /></label>
      </div>
      <div className="action-bar"><button className="ghost" disabled={working} onClick={runPreview}>{t(preview ? "重新生成" : "查看预览")}</button><button disabled={working || (preview !== null && preview.samples.length === 0)} onClick={publish}>{t("确认发布")}</button></div>
      {preview && <section className="preview-results" aria-label={t("预览结果")}>
        <div className="section-heading preview-heading"><div><h3>{t("预览结果")}</h3><p>{preview.estate_count} {t("个屋苑")} · {preview.listing_count} {t("条房源")}</p></div><span className="preview-scope">{t("仅预览，确认发布后才会写入数据库")}</span></div>
        <div className="preview-list">
          {preview.samples.map((sample, index) => <article className="preview-card" key={`${sample.name_zh}-${index}`}>
            <div className="preview-card-header"><div><strong>{locale === "en" ? translateEstateName(sample.name_zh) : sample.name_zh}</strong><p>{locale === "en" ? translateAddress(sample.address_text) : sample.address_text}</p></div><div className="row-actions"><button className="ghost" onClick={() => setPreviewEditingIndex(previewEditingIndex === index ? null : index)}>{previewEditingIndex === index ? t("完成编辑") : t("编辑")}</button><button className="danger" onClick={() => removePreviewItem(index)}>{t("删除")}</button></div></div>
            {previewEditingIndex === index ? <div className="preview-editor reference-grid compact-fields">
              <label>{t("中文名称")}<input value={sample.name_zh} onChange={(event) => updatePreviewItem(index, { name_zh: event.target.value })} /></label>
              <label>{t("地址")}<input value={sample.address_text} onChange={(event) => updatePreviewItem(index, { address_text: event.target.value })} /></label>
              <label>{t("房间")}<input type="number" min="0" value={sample.bedrooms} onChange={(event) => updatePreviewItem(index, { bedrooms: Number(event.target.value) })} /></label>
              <label>{t("实用面积")}<input type="number" min="1" value={sample.area} onChange={(event) => updatePreviewItem(index, { area: Number(event.target.value) })} /></label>
              <label>{t("楼龄")}<input type="number" min="0" value={sample.age} onChange={(event) => updatePreviewItem(index, { age: Number(event.target.value) })} /></label>
              <label>{t("租盘价格")}<input value={sample.rent_prices.join(", ")} onChange={(event) => updatePreviewPrice(index, "rent_prices", event.target.value)} /></label>
              <label>{t("售盘价格")}<input value={sample.sale_prices.join(", ")} onChange={(event) => updatePreviewPrice(index, "sale_prices", event.target.value)} /></label>
            </div> : <div className="preview-facts"><span>{t("房间")} {sample.bedrooms}</span><span>{t("实用面积")} {sample.area} ft²</span><span>{t("楼龄")} {sample.age} {t("年")}</span><span>{t("租盘价格")} {sample.rent_prices.map((price) => `$${price.toLocaleString()}`).join(" / ") || t("无")}</span><span>{t("售盘价格")} {sample.sale_prices.map((price) => `$${price.toLocaleString()}`).join(" / ") || t("无")}</span><span>{t("教育院校")} {sample.education_names.join(locale === "en" ? ", " : "、")}</span><span>{sample.latitude.toFixed(6)}, {sample.longitude.toFixed(6)}</span></div>}
          </article>)}
        </div>
      </section>}
    </section>

    <section className="management-block">
      <div className="section-heading"><div><h2>{t("已发布屋苑")}</h2><p>{estates.length ? `${estates.length} ${t("个屋苑，可逐项维护资料和房源。")}` : t("尚无可管理的屋苑。")}</p></div><button className="ghost" onClick={refresh}>{t("刷新列表")}</button></div>
      <div className="estate-list">
        {estates.map((estate) => <article className="estate-row" key={estate.id}>
          <div className="estate-row-header"><div className="estate-summary"><strong>{locale === "en" ? estate.name_en || translateEstateName(estate.name_zh) : estate.name_zh}</strong><p>{locale === "en" ? estate.region_name_en || estate.region_name : estate.region_name} · {estate.education_stage === "SECONDARY" ? t("中一校网") : t("小一校网")} {estate.school_net_code} · {estate.admission_year} · {estate.listings.length} {t("条房源")}</p><p>{locale === "en" ? estate.address_text_en || translateAddress(estate.address_text) : estate.address_text || t("地址资料待补充")}</p><div className="estate-listing-summary">{estate.listings.map((listing, index) => <span key={`${estate.id}-${index}`}>{listing.listing_type === "RENT" ? t("租") : t("买")} ${listing.price_hkd.toLocaleString()} · {listing.saleable_area_sqft ?? "—"} ft² · {listing.bedrooms ?? "—"} {t("房间")} · {listing.building_age ?? "—"} {t("楼龄")}</span>)}</div></div><div className="row-status">{estate.is_active ? t("展示中") : t("已隐藏")}</div><div className="row-actions"><button className="ghost" onClick={() => openEditor(estate)}>{editing?.id === estate.id ? t("关闭编辑") : t("编辑")}</button><button className="danger" disabled={working} onClick={() => removeEstate(estate)}>{t("删除")}</button></div></div>
          {editing?.id === estate.id && draft && <section className="inline-editor" aria-label={t("编辑屋苑资料")}>
            <div className="section-heading"><div><h3>{t("编辑屋苑资料")}</h3><p>{t("保存后会同步更新地区、校网和房源资料。")}</p></div><button className="ghost" onClick={() => { setEditing(null); setDraft(null); }}>{t("取消")}</button></div>
            <div className="reference-grid compact-fields">
              <label>{t("中文名称")}<input value={draft.name_zh} onChange={(event) => setDraft({ ...draft, name_zh: event.target.value })} /></label>
              <label>{t("英文名称")}<input value={draft.name_en || ""} onChange={(event) => setDraft({ ...draft, name_en: event.target.value || null })} /></label>
              <label>{t("地区")}<select value={draft.region_code} onChange={(event) => setDraft({ ...draft, region_code: event.target.value })}><option value="HKI">{t("香港岛")}</option><option value="KLN">{t("九龙")}</option><option value="NT">{t("新界")}</option></select></label>
              <label>{t("教育阶段")}<select value={draft.education_stage || "PRIMARY"} onChange={(event) => { const educationStage = event.target.value as EducationStage; const firstYear = admissionYears.find((year) => year.education_stages.includes(educationStage))?.admission_year; setDraft({ ...draft, education_stage: educationStage, admission_year: firstYear || draft.admission_year, school_net_code: "" }); }}><option value="PRIMARY">{t("小一")}</option><option value="SECONDARY">{t("中一")}</option></select></label>
              <label>{t("入学年度")}<select value={draft.admission_year} onChange={(event) => setDraft({ ...draft, admission_year: Number(event.target.value), school_net_code: "" })}>{admissionYears.filter((year) => year.education_stages.includes(draft.education_stage || "PRIMARY")).map((year) => <option key={year.admission_year} value={year.admission_year}>{locale === "en" ? `${year.admission_year} admission` : `${year.admission_year} 年 9 月入学`}</option>)}</select></label>
              <label>{t("校网")}<select value={draft.school_net_code} onChange={(event) => setDraft({ ...draft, school_net_code: event.target.value })}>{schoolNets.filter((net) => net.education_stage === (draft.education_stage || "PRIMARY") && net.admission_year === draft.admission_year).map((net) => <option key={net.net_code} value={net.net_code}>{locale === "en" ? net.name_en || net.name_zh : net.name_zh}</option>)}</select></label>
              <label>{t("地址")}<input value={draft.address_text || ""} onChange={(event) => setDraft({ ...draft, address_text: event.target.value || null })} /></label>
              <label>{t("显示状态")}<select value={String(draft.is_active)} onChange={(event) => setDraft({ ...draft, is_active: event.target.value === "true" })}><option value="true">{t("展示中")}</option><option value="false">{t("已隐藏")}</option></select></label>
            </div>
            <div className="listing-editor"><div className="section-heading"><h3>{t("房源资料")}</h3><button className="ghost" onClick={() => setDraft({ ...draft, listings: [...draft.listings, { listing_type: "RENT", price_hkd: 12000, saleable_area_sqft: 450, bedrooms: 2, building_age: 10 }] })}>{t("添加房源")}</button></div>
              {draft.listings.map((listing, index) => <div className="listing-row" key={index}>
                <label>{t("类型")}<select value={listing.listing_type} onChange={(event) => changeListing(index, "listing_type", event.target.value)}><option value="RENT">{t("租")}</option><option value="SALE">{t("买")}</option></select></label>
                <label>{t("价格")}<input type="number" min="1" value={listing.price_hkd} onChange={(event) => changeListing(index, "price_hkd", event.target.value)} /></label>
                <label>{t("实用面积")}<input type="number" min="1" value={listing.saleable_area_sqft || ""} onChange={(event) => changeListing(index, "saleable_area_sqft", event.target.value)} /></label>
                <label>{t("房间")}<input type="number" min="0" value={listing.bedrooms ?? ""} onChange={(event) => changeListing(index, "bedrooms", event.target.value)} /></label>
                <label>{t("楼龄")}<input type="number" min="0" value={listing.building_age ?? ""} onChange={(event) => changeListing(index, "building_age", event.target.value)} /></label>
                <button className="ghost listing-remove" disabled={draft.listings.length === 1} onClick={() => setDraft({ ...draft, listings: draft.listings.filter((_, itemIndex) => itemIndex !== index) })}>{t("移除")}</button>
              </div>)}</div>
            <div className="action-bar"><button disabled={working} onClick={saveEstate}>{t("保存修改")}</button></div>
          </section>}
        </article>)}
      </div>
    </section>
    {message && <p className="toast">{message}</p>}
  </section>;
}
