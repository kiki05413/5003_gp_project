import { FormEvent, useEffect, useState } from "react";

import { saveFeedback } from "./api/client";
import type { CredibilityLevel, EducationInstitution, EstateDetail } from "./api/client";
import { translateAddress, translateEstateName, useI18n } from "./i18n";

const credibilityLabels: Record<CredibilityLevel, string> = { HIGH: "高", MEDIUM: "中", LOW: "低" };

type EstateDrawerProps = {
  estate: EstateDetail | null;
  institution?: EducationInstitution | null;
  institutionDistanceM?: number | null;
  token?: string;
  collapsed: boolean;
  onClose: () => void;
  onToggle: () => void;
};

export function EstateDrawer({ estate, institution, institutionDistanceM, token, collapsed, onClose, onToggle }: EstateDrawerProps) {
  const { locale, t } = useI18n();
  const [level, setLevel] = useState("HIGH");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => { setLevel("HIGH"); setReason(""); setMessage(""); }, [estate?.id]);

  if (!estate) return null;
  const currentEstate = estate;

  async function submitFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    try {
      const result = await saveFeedback(token, currentEstate.id, level, reason);
      setMessage(`${t("反馈已提交，等待审核（")}${result.status}${t("）。")}`);
      setReason("");
    } catch (error) { setMessage(error instanceof Error ? error.message : t("反馈提交失败。")); }
  }

  const name = locale === "en" ? estate.name_en || translateEstateName(estate.name_zh) : estate.name_zh;
  const region = locale === "en" ? estate.region_name_en || estate.region_name : estate.region_name;
  const address = locale === "en" ? estate.address_text_en || translateAddress(estate.address_text) : estate.address_text;
  const institutionName = institution ? (locale === "en" ? institution.name_en || institution.name_zh : institution.name_zh) : null;

  return <section className={`estate-drawer ${collapsed ? "closed" : ""}`}>
    <button className="drawer-handle drawer-toggle" onClick={onToggle} aria-label={t("收起或展开屋苑详情")}>{collapsed ? "‹" : "›"}</button>
    <div className="estate-drawer-body">
      <div className="section-heading">
        <div><h2>{name}</h2><p>{region} · {estate.listings.length} {t("条匹配房源")}</p></div>
        <button className="ghost" onClick={onClose}>{t("关闭")}</button>
      </div>

      <section className="estate-location"><span>{t("地址")}</span><p>{address || t("地址资料待补充")}</p></section>

      <section className="credibility-summary" aria-label={t("可信度")}>
        <div className="credibility-summary-head">
          <h3>{t("可信度")}</h3>
          {estate.credibility_level
            ? <span className={`credibility-badge credibility-${estate.credibility_level.toLowerCase()}`}>{t(credibilityLabels[estate.credibility_level])}</span>
            : <span className="credibility-badge credibility-unrated">{t("未评估")}</span>}
        </div>
        {estate.credibility_reason ? <p>{estate.credibility_reason}</p> : <p className="credibility-empty">{t("管理员审核发布后，会在这里显示等级与理由。")}</p>}
      </section>

      <section className="detail-list"><h3>{t("匹配房源")}</h3>{estate.listings.length ? estate.listings.map((listing, index) => <p key={index}>
        {listing.listing_type === "RENT" ? t("租") : t("买")} · ${listing.price_hkd.toLocaleString()} · {listing.bedrooms ?? "–"} {locale === "en" ? "beds" : "房"} · {listing.saleable_area_sqft ?? "–"} {locale === "en" ? "sq ft" : "呎"}
      </p>) : <p className="empty-detail">{t("暂无房源")}</p>}</section>

      {(estate.school_nets?.length || institution) ? <section className="detail-list">
        <h3>{t("教育匹配")}</h3>
        {institution ? <p>{institutionName}{institutionDistanceM != null ? <> · {t("距院校直线距离")} {institutionDistanceM.toLocaleString()} {locale === "en" ? "m" : "米"}</> : null}</p> : null}
        {estate.school_nets?.map((schoolNet) => <p key={`${schoolNet.education_stage}-${schoolNet.net_code}-${schoolNet.admission_year}`}>
          {schoolNet.education_stage === "SECONDARY" ? t("中一校网") : t("小一校网")} {schoolNet.net_code} · {schoolNet.admission_year}
        </p>)}
      </section> : null}

      {token ? <form className="feedback-form estate-feedback" onSubmit={submitFeedback}>
        <h2>{t("提交可信度反馈")}</h2><p className="feedback-target">{t("当前屋苑：")}{name}</p>
        <label>{t("等级")}<select value={level} onChange={(event) => setLevel(event.target.value)}><option value="HIGH">{t("高")}</option><option value="MEDIUM">{t("中")}</option><option value="LOW">{t("低")}</option></select></label>
        <label>{t("理由")}<input value={reason} onChange={(event) => setReason(event.target.value)} minLength={3} required placeholder={t("请说明判断依据")} /></label>
        <button>{t("提交反馈")}</button>{message && <p className="toast">{message}</p>}
      </form> : <p className="estate-feedback-login">{t("登录后可提交该屋苑的可信度反馈。")}</p>}
    </div>
  </section>;
}
